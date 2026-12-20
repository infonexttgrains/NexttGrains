import "./VendorDashboard.css";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { BACKEND_URL } from "../../config/api";

export default function VendorNotifications() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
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
      axios.get(`${BACKEND_URL}/api/products/vendor/${vendorId}`, { headers }).catch(() => ({ data: {} })),
    ])
      .then(([oRes, pRes]) => {
        setOrders(oRes.data?.orders || []);
        setProducts(pRes.data?.products || []);
      })
      .finally(() => setLoading(false));
  }, [vendorId]);

  const lowStock = products.filter((p) => Number(p.stock || 0) <= Number(p.minStock || 20));

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Vendor Notifications</h1>
          <p>Order updates and low-stock alerts for your store.</p>
        </div>
      </div>

      {loading ? (
        <div className="vd-loading">Loading notifications...</div>
      ) : (
        <div className="vd-panels-grid">
          <div className="vd-panel">
            <div className="vd-panel-head"><h2>Recent Order Alerts</h2></div>
            {orders.length === 0 ? (
              <p className="vd-empty">No recent order notifications.</p>
            ) : (
              <ul className="vd-alert-list">
                {orders.slice(0, 8).map((o) => (
                  <li key={o._id}>
                    <span>Order #{o.orderId || o._id.slice(-6)} — {o.orderStatus}</span>
                    <strong>₹{o.grandTotal || o.subtotal || 0}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="vd-panel">
            <div className="vd-panel-head"><h2>Low Stock Alerts</h2></div>
            {lowStock.length === 0 ? (
              <p className="vd-empty">No low stock alerts.</p>
            ) : (
              <ul className="vd-alert-list">
                {lowStock.map((p) => (
                  <li key={p._id}>
                    <span>{p.name}</span>
                    <strong>{p.stock} left</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
