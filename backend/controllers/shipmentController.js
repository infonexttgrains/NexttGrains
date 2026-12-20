import Order from "../models/Order.js";
import {
    createNimbusShipment,
    trackShipment,
    cancelShipment,
    generateShippingLabel,
    generateManifest,
    checkNimbusServiceability
} from "../services/nimbusService.js";
import User from "../models/User.js";
import { notifyOrderStatusUpdate } from "../services/emailService.js";


/* ==========================================================
   CREATE SHIPMENT
========================================================== */

export const createShipment = async (req, res) => {

    try {

        const order = await Order
            .findById(req.params.orderId)
            .populate("address")
            .populate("items.product");

        if (!order) {

            return res.status(404).json({

                success:false,
                message:"Order not found."

            });

        }

        /* ------------------------------------------
           Prepare Shipment Payload
        ------------------------------------------ */

        const shipmentPayload = {

            order

        };

        /* ------------------------------------------
           Nimbus API
        ------------------------------------------ */

        const response =
            await createNimbusShipment(
                shipmentPayload
            );

        return res.json({

            success:true,

            response

        });

    }

    catch(error){

        console.log(error);

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

};

/* ==========================================================
   TRACK SHIPMENT
========================================================== */

export const getShipmentTracking = async (req,res)=>{

    try{

        const {

            awb

        }=req.params;

        const tracking=

            await trackShipment(awb);

        return res.json({

            success:true,

            tracking

        });

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

};

/* ==========================================================
   CANCEL SHIPMENT
========================================================== */

export const cancelShipmentController=async(req,res)=>{

    try{

        const{

            shipmentId

        }=req.params;

        const response=

            await cancelShipment(

                shipmentId

            );

        return res.json({

            success:true,

            response

        });

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

};

/* ==========================================================
   LABEL
========================================================== */

export const downloadLabel=async(req,res)=>{

    try{

        const{

            shipmentId

        }=req.params;

        const label=

            await generateShippingLabel(

                shipmentId

            );

        return res.json({

            success:true,

            label

        });

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

};

/* ==========================================================
   MANIFEST
========================================================== */

export const downloadManifestController=async(req,res)=>{

    try{

        const{

            shipmentId

        }=req.params;

        const manifest=

            await generateManifest(

                shipmentId

            );

        return res.json({

            success:true,

            manifest

        });

    }

    catch(error){

        return res.status(500).json({

            success:false,

            message:error.message

        });

    }

};


/* ==========================================================
   CHECK PIN CODE SERVICEABILITY
========================================================== */

export const checkServiceabilityController = async (req, res) => {
  try {
    const {
      origin = "411001",
      destination,
      payment_type = "prepaid",
      order_amount = 500,
      weight = Number(process.env.NIMBUS_DEFAULT_WEIGHT || 500),
    } = req.body;

    if (!destination || !/^\d{6}$/.test(String(destination))) {
      return res.status(400).json({
        success: false,
        message: "Valid 6-digit destination PIN code is required",
      });
    }

    const result = await checkNimbusServiceability({
      origin,
      destination,
      payment_type,
      order_amount,
      weight,
    });

    return res.json({
      success: true,
      serviceable: Boolean(result?.data?.length || result?.status),
      couriers: result?.data || [],
      raw: result,
    });
  } catch (error) {
    return res.status(502).json({
      success: false,
      message: error.response?.data?.message || error.message || "Serviceability check failed",
    });
  }
};

/* ==========================================================
   NIMBUSPOST TRACKING WEBHOOK
========================================================== */

const STATUS_MAP = {
  "booked": "Confirmed",
  "in transit": "Shipped",
  "out for delivery": "Out for Delivery",
  "delivered": "Delivered",
  "cancelled": "Cancelled",
  "rto": "Returned",
  "rto delivered": "Returned",
};

export const nimbusWebhookController = async (req, res) => {
  try {
    const payload = req.body || {};
    const awb = payload.awb_number || payload.awb || payload.tracking_number;
    const rawStatus = String(payload.status || payload.current_status || "").trim();

    if (!awb || !rawStatus) {
      return res.status(400).json({ success: false, message: "Missing AWB or status" });
    }

    const order = await Order.findOne({ trackingId: awb });
    if (!order) {
      return res.status(200).json({ success: true, message: "No matching order for AWB" });
    }

    const mappedStatus = STATUS_MAP[rawStatus.toLowerCase()] || rawStatus;
    const alreadyRecorded = (order.statusHistory || []).some(
      (h) => h.status === mappedStatus && h.note === `NimbusPost: ${rawStatus}`
    );

    if (!alreadyRecorded) {
      order.orderStatus = mappedStatus;
      if (mappedStatus === "Delivered") {
        order.deliveredAt = new Date();
      }
      order.statusHistory.push({
        status: mappedStatus,
        updatedBy: "NimbusPost Webhook",
        note: `NimbusPost: ${rawStatus}`,
      });
      await order.save();

      const customer = await User.findById(order.user).select("name email");
      notifyOrderStatusUpdate({ order, customer, status: mappedStatus }).catch(() => {});
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("NIMBUS WEBHOOK ERROR:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};
