import nodemailer from "nodemailer";
import EmailLog from "../models/EmailLog.js";

function createTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function buildBrandedHtml({ heading, bodyHtml, ctaLabel, ctaUrl }) {
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `<p style="margin:24px 0 8px;"><a href="${ctaUrl}" style="display:inline-block;background:#355E3B;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600;font-size:14px;">${ctaLabel}</a></p>`
      : "";

  return `
  <div style="background:#F6F4EE;padding:28px 16px;font-family:Inter,Arial,sans-serif;color:#222222;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #ECE7DF;border-radius:14px;overflow:hidden;">
      <div style="background:#1C3A18;color:#F6F4EE;padding:20px 24px;">
        <h1 style="margin:0;font-size:20px;letter-spacing:-0.01em;">Nextt<span style="color:#B7D7A8;">Grains</span></h1>
      </div>
      <div style="padding:26px 24px;line-height:1.6;font-size:14px;color:#333333;">
        <h2 style="margin:0 0 12px;font-size:18px;color:#1C3A18;">${heading}</h2>
        ${bodyHtml}
        ${ctaBlock}
      </div>
      <div style="background:#FAF8F2;border-top:1px solid #ECE7DF;padding:14px 24px;font-size:12px;color:#666666;">
        NexttGrains &bull; 100% Organic &amp; Stone-Ground Staples
      </div>
    </div>
  </div>`;
}

export async function sendEmail({
  to,
  subject,
  heading,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  role = "customer",
  event = "general",
  metadata = {},
}) {
  if (!to) return { success: false, error: "Recipient email missing" };

  const transporter = createTransporter();
  if (!transporter) {
    await EmailLog.create({
      to,
      subject,
      role,
      event,
      status: "failed",
      error: "EMAIL_USER or EMAIL_APP_PASSWORD not configured",
      metadata,
    }).catch(() => {});
    return { success: false, error: "Email credentials not configured" };
  }

  try {
    await transporter.sendMail({
      from: `"NexttGrains" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: buildBrandedHtml({ heading, bodyHtml, ctaLabel, ctaUrl }),
    });

    await EmailLog.create({
      to,
      subject,
      role,
      event,
      status: "sent",
      metadata,
    }).catch(() => {});

    return { success: true };
  } catch (err) {
    console.error(`EMAIL ERROR [${event}] to ${to}:`, err.message);
    await EmailLog.create({
      to,
      subject,
      role,
      event,
      status: "failed",
      error: err.message,
      metadata,
    }).catch(() => {});
    return { success: false, error: err.message };
  }
}

export async function notifyCustomerWelcome(user) {
  if (!user?.email) return;
  return sendEmail({
    to: user.email,
    subject: "Welcome to NexttGrains!",
    heading: `Welcome, ${user.name || "Friend"}!`,
    bodyHtml: `<p>Thank you for joining <strong>NexttGrains</strong>. Your account is ready—explore organic grains, stone-ground flours, pulses, and cold-pressed oils delivered farm-direct.</p>`,
    role: "customer",
    event: "customer_welcome",
    metadata: { userId: user._id },
  });
}

export async function notifyOrderPlaced({ order, customer, vendorEmails = [] }) {
  const orderId = order?.orderId || order?._id;
  const total = order?.grandTotal ?? order?.totalAmount ?? 0;

  if (customer?.email) {
    await sendEmail({
      to: customer.email,
      subject: `Order Confirmed — ${orderId} | NexttGrains`,
      heading: "Your NexttGrains Order is Confirmed",
      bodyHtml: `<p>Hi ${customer.name || "Customer"},</p>
        <p>We have received your payment and confirmed order <strong>#${orderId}</strong> for <strong>₹${total}</strong>.</p>
        <p>We will notify you once your order is packed and shipped.</p>`,
      role: "customer",
      event: "order_confirmed",
      metadata: { orderId },
    });
  }

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (adminEmail) {
    await sendEmail({
      to: adminEmail,
      subject: `New Paid Order #${orderId} (₹${total})`,
      heading: "New Customer Order Received",
      bodyHtml: `<p>Order <strong>#${orderId}</strong> was placed by ${customer?.name || "Customer"} (${customer?.email || "N/A"}) for <strong>₹${total}</strong>.</p>`,
      role: "admin",
      event: "admin_new_order",
      metadata: { orderId },
    });
  }

  const uniqueVendors = [...new Set(vendorEmails.filter(Boolean))];
  for (const vEmail of uniqueVendors) {
    await sendEmail({
      to: vEmail,
      subject: `New Order Assigned #${orderId} | NexttGrains Vendor`,
      heading: "New Order Ready to Fulfil",
      bodyHtml: `<p>You have a new order <strong>#${orderId}</strong>. Please review and process it from your Vendor Panel.</p>`,
      role: "vendor",
      event: "vendor_new_order",
      metadata: { orderId },
    });
  }
}

export async function notifyOrderStatusUpdate({ order, customer, status }) {
  if (!customer?.email) return;
  const orderId = order?.orderId || order?._id;
  return sendEmail({
    to: customer.email,
    subject: `Order #${orderId} Update: ${status} | NexttGrains`,
    heading: `Order Status: ${status}`,
    bodyHtml: `<p>Hi ${customer.name || "Customer"},</p>
      <p>Your order <strong>#${orderId}</strong> is now <strong>${status}</strong>.</p>`,
    role: "customer",
    event: "order_status_update",
    metadata: { orderId, status },
  });
}

export async function notifyVendorRegistration({ vendor }) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (adminEmail) {
    await sendEmail({
      to: adminEmail,
      subject: `New Vendor Registration: ${vendor?.name || vendor?.email}`,
      heading: "New Vendor Application",
      bodyHtml: `<p><strong>${vendor?.name || "Vendor"}</strong> (${vendor?.email}) registered as a vendor and is awaiting review in the Admin Panel.</p>`,
      role: "admin",
      event: "admin_vendor_registration",
      metadata: { vendorId: vendor?._id },
    });
  }

  if (vendor?.email) {
    await sendEmail({
      to: vendor.email,
      subject: "Vendor Application Received | NexttGrains",
      heading: "Application Received",
      bodyHtml: `<p>Hi ${vendor.name || "Partner"},</p>
        <p>Thank you for registering as a vendor on NexttGrains. Our team will review your store details and notify you shortly.</p>`,
      role: "vendor",
      event: "vendor_registration_received",
      metadata: { vendorId: vendor?._id },
    });
  }
}

export async function notifyVendorStatusChange({ vendor, status, reason = "" }) {
  if (!vendor?.email) return;
  return sendEmail({
    to: vendor.email,
    subject: `Vendor Account ${status} | NexttGrains`,
    heading: `Your Vendor Account is ${status}`,
    bodyHtml: `<p>Hi ${vendor.name || "Partner"},</p>
      <p>Your NexttGrains vendor account status has been updated to <strong>${status}</strong>.</p>
      ${reason ? `<p><strong>Note:</strong> ${reason}</p>` : ""}`,
    role: "vendor",
    event: "vendor_status_change",
    metadata: { vendorId: vendor._id, status },
  });
}
