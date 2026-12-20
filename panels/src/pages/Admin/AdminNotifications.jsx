import "../Vendor/VendorDashboard.css";
import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_URL } from "../../config/api";

export default function AdminNotifications() {
  const [messages, setMessages] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    Promise.all([
      axios.get(`${BACKEND_URL}/api/contact/admin`, { headers }).catch(() => ({ data: {} })),
      axios.get(`${BACKEND_URL}/api/contact/email-logs`, { headers }).catch(() => ({ data: {} })),
    ])
      .then(([cRes, lRes]) => {
        setMessages(cRes.data?.contacts || cRes.data?.messages || cRes.data?.data || []);
        setEmailLogs(lRes.data?.logs || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Admin Notifications, Support &amp; Email Logs</h1>
          <p>Customer/vendor support tickets and automated platform email delivery logs.</p>
        </div>
      </div>

      {loading ? (
        <div className="vd-loading">Loading notifications...</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="vd-panel">
            <div className="vd-panel-head">
              <h2>Support &amp; Contact Inbox</h2>
            </div>
            {messages.length === 0 ? (
              <p className="vd-empty">No support messages or alerts found.</p>
            ) : (
              <div className="vd-table-wrap">
                <table className="vd-table">
                  <thead>
                    <tr>
                      <th>From</th>
                      <th>Subject</th>
                      <th>Message</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.map((m) => (
                      <tr key={m._id}>
                        <td>{m.name} ({m.email})</td>
                        <td>{m.subject || "Support"}</td>
                        <td>{m.message}</td>
                        <td><span className="vd-badge">{m.status || "New"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="vd-panel">
            <div className="vd-panel-head">
              <h2>Email Notification Delivery Logs</h2>
            </div>
            {emailLogs.length === 0 ? (
              <p className="vd-empty">No email notifications logged yet.</p>
            ) : (
              <div className="vd-table-wrap">
                <table className="vd-table">
                  <thead>
                    <tr>
                      <th>Recipient</th>
                      <th>Role</th>
                      <th>Event</th>
                      <th>Subject</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emailLogs.map((log) => (
                      <tr key={log._id}>
                        <td>{log.to}</td>
                        <td>{log.role}</td>
                        <td>{log.event}</td>
                        <td>{log.subject}</td>
                        <td>
                          <span
                            className="vd-badge"
                            style={
                              log.status === "failed"
                                ? { background: "#fee2e2", color: "#991b1b" }
                                : undefined
                            }
                          >
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
