import "./VendorDashboard.css";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { BACKEND_URL } from "../../config/api";

export default function VendorPayouts() {
  const [orders, setOrders] = useState([]);
  const [commissionRule, setCommissionRule] = useState({
    commissionType: "Percentage",
    commission: 12,
    settlementDays: 7,
  });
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

    Promise.all([
      axios.get(`${BACKEND_URL}/api/orders/vendor/${vendorId}`, { headers }).catch(() => ({ data: {} })),
      axios.get(`${BACKEND_URL}/api/finance`, { headers }).catch(() => ({ data: {} })),
    ])
      .then(([ordRes, finRes]) => {
        setOrders(ordRes.data?.orders || []);
        const fin = finRes.data?.finance || finRes.data?.data || {};
        const vendorCfg = fin.vendor || fin.vendorSettings || {};
        if (vendorCfg.commission !== undefined) {
          setCommissionRule({
            commissionType: vendorCfg.commissionType || "Percentage",
            commission: Number(vendorCfg.commission),
            settlementDays: Number(vendorCfg.settlementDays || 7),
          });
        }
      })
      .finally(() => setLoading(false));
  }, [vendorId]);

  const calcCommission = (amount) => {
    if (commissionRule.commissionType === "Flat") {
      return Math.min(amount, commissionRule.commission);
    }
    return Math.round((amount * commissionRule.commission) / 100);
  };

  const summary = useMemo(() => {
    const valid = orders.filter((o) => o.orderStatus !== "Cancelled");
    const gross = valid.reduce((s, o) => s + Number(o.grandTotal || o.subtotal || 0), 0);
    const commission = valid.reduce(
      (s, o) => s + calcCommission(Number(o.grandTotal || o.subtotal || 0)),
      0
    );
    const net = gross - commission;
    const settled = valid
      .filter((o) => o.orderStatus === "Delivered")
      .reduce((s, o) => {
        const amt = Number(o.grandTotal || o.subtotal || 0);
        return s + (amt - calcCommission(amt));
      }, 0);
    return { gross, commission, net, settled, pending: Math.max(0, net - settled), valid };
  }, [orders, commissionRule]);

  const ruleLabel =
    commissionRule.commissionType === "Flat"
      ? `₹${commissionRule.commission} flat/order`
      : `${commissionRule.commission}%`;

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Earnings &amp; Payouts</h1>
          <p>
            Order-wise earnings, platform commission ({ruleLabel}), and{" "}
            {commissionRule.settlementDays}-day settlement cycle.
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
                <span>Gross Order Value</span>
                <h3>₹{summary.gross.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div>
                <span>Platform Commission ({ruleLabel})</span>
                <h3>₹{summary.commission.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div>
                <span>Settled Earnings</span>
                <h3>₹{summary.settled.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div>
                <span>Pending Payout</span>
                <h3>₹{summary.pending.toLocaleString("en-IN")}</h3>
              </div>
            </div>
          </div>

          <div className="vd-panel">
            <div className="vd-panel-head">
              <h2>Order-wise Breakdown</h2>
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
                      <th>Gross</th>
                      <th>Commission ({ruleLabel})</th>
                      <th>Net Earning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.valid.map((o) => {
                      const amt = Number(o.grandTotal || o.subtotal || 0);
                      const comm = calcCommission(amt);
                      return (
                        <tr key={o._id}>
                          <td>#{o.orderId || o._id.slice(-6)}</td>
                          <td><span className="vd-badge">{o.orderStatus}</span></td>
                          <td>₹{amt}</td>
                          <td>₹{comm}</td>
                          <td><strong>₹{amt - comm}</strong></td>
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
