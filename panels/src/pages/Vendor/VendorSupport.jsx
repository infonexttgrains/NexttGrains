import "./VendorDashboard.css";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { BACKEND_URL } from "../../config/api";

export default function VendorSupport() {
  const vendor = (() => {
    try {
      return JSON.parse(localStorage.getItem("vendor") || "{}");
    } catch {
      return {};
    }
  })();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Please enter both subject and message.");
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(`${BACKEND_URL}/api/contact`, {
        name: vendor?.businessName || vendor?.name || "Vendor Partner",
        email: vendor?.email || "vendor@nexttgrains.com",
        phone: vendor?.phone || "",
        subject: `[Vendor Support] ${subject.trim()}`,
        message: message.trim(),
      });
      toast.success("Support query submitted!");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to submit query");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Vendor Support &amp; Help</h1>
          <p>Raise a query or complaint to the NexttGrains admin team.</p>
        </div>
      </div>

      <div className="vd-panel" style={{ maxWidth: 640 }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Subject</label>
            <input
              type="text"
              placeholder="Order, payout, or product issue..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Message</label>
            <textarea
              rows={5}
              placeholder="Describe your issue in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
            />
          </div>
          <button type="submit" className="vd-btn-primary" disabled={submitting} style={{ alignSelf: "flex-start" }}>
            {submitting ? "Submitting..." : "Submit Ticket"}
          </button>
        </form>
      </div>
    </div>
  );
}
