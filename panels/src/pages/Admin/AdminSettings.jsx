import "../Vendor/VendorDashboard.css";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { BACKEND_URL } from "../../config/api";

export default function AdminSettings() {
  const navigate = useNavigate();
  const admin = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  }, []);

  const [finance, setFinance] = useState(null);
  const [commission, setCommission] = useState(12);
  const [settlementDays, setSettlementDays] = useState(7);
  const [savingFinance, setSavingFinance] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    axios
      .get(`${BACKEND_URL}/api/finance`)
      .then((res) => {
        const fin = res.data?.finance || res.data?.data;
        if (fin) {
          setFinance(fin);
          const v = fin.vendor || fin.vendorSettings || {};
          if (v.commission !== undefined) setCommission(Number(v.commission));
          if (v.settlementDays !== undefined) setSettlementDays(Number(v.settlementDays));
        }
      })
      .catch(() => {});
  }, []);

  const handleSavePlatformRules = async (e) => {
    e.preventDefault();
    try {
      setSavingFinance(true);
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `${BACKEND_URL}/api/finance`,
        {
          ...(finance || {}),
          vendor: {
            ...(finance?.vendor || {}),
            commissionType: finance?.vendor?.commissionType || "Percentage",
            commission: Number(commission),
            settlementDays: Number(settlementDays),
          },
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      toast.success("Platform commission & settlement settings saved!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save settings");
    } finally {
      setSavingFinance(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `${BACKEND_URL}/api/auth/change-password`,
        { currentPassword, newPassword },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      toast.success("Admin password updated!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Admin Settings</h1>
          <p>Platform configuration, commission defaults, integrations, and security.</p>
        </div>
        <div className="vd-header-actions">
          <button
            type="button"
            className="vd-btn-secondary"
            onClick={() => navigate("/admin/finance")}
          >
            Full Finance Rules
          </button>
        </div>
      </div>

      <div className="vd-panels-grid">
        <div className="vd-panel">
          <div className="vd-panel-head">
            <h2>Marketplace Commission &amp; Settlement</h2>
          </div>
          <form onSubmit={handleSavePlatformRules} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
                Vendor Commission (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
                Vendor Settlement Cycle (Days)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={settlementDays}
                onChange={(e) => setSettlementDays(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
              />
            </div>
            <button type="submit" className="vd-btn-primary" disabled={savingFinance} style={{ alignSelf: "flex-start" }}>
              {savingFinance ? "Saving..." : "Save Platform Settings"}
            </button>
          </form>

          <hr style={{ margin: "22px 0", border: "none", borderTop: "1px solid #ece7df" }} />

          <div className="vd-panel-head">
            <h2>Integrations &amp; Account</h2>
          </div>
          <ul className="vd-alert-list">
            <li><span>Admin Email</span><strong>{admin?.email || "infonexttgrains@gmail.com"}</strong></li>
            <li><span>Authentication</span><strong>Supabase (Customer &amp; Vendor) + Admin JWT</strong></li>
            <li><span>Shipping</span><strong>NimbusPost API &amp; Webhook Ready</strong></li>
            <li><span>Email Alerts</span><strong>Gmail SMTP + EmailLog Active</strong></li>
          </ul>
        </div>

        <div className="vd-panel">
          <div className="vd-panel-head">
            <h2>Change Admin Password</h2>
          </div>
          <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd6c9" }}
              />
            </div>
            <button type="submit" className="vd-btn-primary" disabled={savingPassword} style={{ alignSelf: "flex-start" }}>
              {savingPassword ? "Updating..." : "Update Admin Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
