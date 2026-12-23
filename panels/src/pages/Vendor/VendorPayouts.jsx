import "./VendorDashboard.css";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { BACKEND_URL } from "../../config/api";

export default function VendorPayouts() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const vendor = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("vendor") || "{}");
    } catch {
      return {};
    }
  }, []);

  const vendorId = vendor?._id || vendor?.id;

  useEffect(() => {
    if (!vendorId) {
      setLoading(false);
      return;
    }
    const token = localStorage.getItem("vendorToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    axios
      .get(`${BACKEND_URL}/api/orders/vendor/${vendorId}`, { headers })
      .then((ordRes) => {
        setOrders(ordRes.data?.orders || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [vendorId]);

  const getVendorSellingPrice = (order) => {
    if (Array.isArray(order.items) && order.items.length > 0 && vendorId) {
      const matchingItems = order.items.filter(
        (i) => String(i.vendor?._id || i.vendor || "") === String(vendorId)
      );
      if (matchingItems.length > 0) {
        return matchingItems.reduce(
          (sum, item) => sum + Number(item.total ?? Number(item.price || 0) * Number(item.quantity || 1)),
          0
        );
      }
    }
    return Number(order.subtotal || 0);
  };

  const getAdminCharges = (order) => {
    return (
      Number(order.tax || 0) +
      Number(order.deliveryCharge || 0) +
      Number(order.handlingCharge || 0) +
      Number(order.platformFee || 0) +
      Number(order.packingCharge || 0)
    );
  };

  const summary = useMemo(() => {
    const valid = orders.filter((o) => o.orderStatus !== "Cancelled");
    const vendorProductTotal = valid.reduce((s, o) => s + getVendorSellingPrice(o), 0);
    const adminChargesTotal = valid.reduce((s, o) => s + getAdminCharges(o), 0);
    const settled = valid
      .filter((o) => o.orderStatus === "Delivered")
      .reduce((s, o) => s + getVendorSellingPrice(o), 0);

    return {
      vendorProductTotal,
      adminChargesTotal,
      settled,
      pending: Math.max(0, vendorProductTotal - settled),
      valid,
    };
  }, [orders, vendorId]);

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Earnings &amp; Payouts</h1>
          <p>
            100% of Product Selling Price goes to Vendor; GST, delivery, handling &amp; platform charges go to Admin.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="vd-loading">Loading earnings...</div>
      ) : (
        <>
          <div className="vd-stats-grid">
            <div className="vd-stat-card">
              <div>
                <span>Product Selling Price (Vendor)</span>
                <h3>₹{summary.vendorProductTotal.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div>
                <span>GST, Delivery &amp; Handling (Admin)</span>
                <h3>₹{summary.adminChargesTotal.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div>
                <span>Settled Payout (Delivered)</span>
                <h3>₹{summary.settled.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div>
                <span>Pending Vendor Payout</span>
                <h3>₹{summary.pending.toLocaleString("en-IN")}</h3>
              </div>
            </div>
          </div>

          <div className="vd-panel">
            <div className="vd-panel-head">
              <h2>Order-wise Payout Breakdown</h2>
            </div>
            {summary.valid.length === 0 ? (
              <p className="vd-empty">No completed or active orders yet.</p>
            ) : (
              <div className="vd-table-wrap">
                <table className="vd-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Status</th>
                      <th>Selling Price (Vendor)</th>
                      <th>GST + Delivery + Handling (Admin)</th>
                      <th>Customer Paid</th>
                      <th>Vendor Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.valid.map((o) => {
                      const sellingPrice = getVendorSellingPrice(o);
                      const adminFees = getAdminCharges(o);
                      const customerPaid = Number(o.grandTotal || sellingPrice + adminFees);
                      return (
                        <tr key={o._id}>
                          <td>#{o.orderId || o._id.slice(-6)}</td>
                          <td><span className="vd-badge">{o.orderStatus}</span></td>
                          <td>₹{sellingPrice}</td>
                          <td>₹{adminFees}</td>
                          <td>₹{customerPaid}</td>
                          <td><strong>₹{sellingPrice}</strong></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
