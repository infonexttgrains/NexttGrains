import "./VendorDashboard.css";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BACKEND_URL } from "../../config/api";
import {
  ShoppingCart,
  Clock,
  CheckCircle2,
  Boxes,
  AlertTriangle,
  IndianRupee,
  Plus,
  ArrowRight,
} from "lucide-react";

export default function VendorDashboard() {
  const navigate = useNavigate();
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
      .then(([ordRes, prodRes]) => {
        setOrders(ordRes.data?.orders || []);
        setProducts(prodRes.data?.products || []);
      })
      .finally(() => setLoading(false));
  }, [vendorId]);

  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) =>
      ["Pending", "Confirmed", "Processing"].includes(o.orderStatus)
    ).length;
    const completedOrders = orders.filter(
      (o) => o.orderStatus === "Delivered"
    ).length;

    const grossSales = orders
      .filter((o) => o.orderStatus !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.grandTotal || o.subtotal || 0), 0);

    const lowStock = products.filter(
      (p) => Number(p.stock || 0) <= Number(p.minStock || 20)
    );

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts: products.length,
      lowStock,
      grossSales,
      estimatedEarnings: Math.round(grossSales * 0.9),
    };
  }, [orders, products]);

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Vendor Dashboard</h1>
          <p>
            Welcome back, <strong>{vendor?.businessName || vendor?.name || "Partner"}</strong>
          </p>
        </div>
        <div className="vd-header-actions">
          <button
            type="button"
            className="vd-btn-primary"
            onClick={() => navigate("/vendor/products/add")}
          >
            <Plus size={16} />
            Add Product
          </button>
          <button
            type="button"
            className="vd-btn-secondary"
            onClick={() => navigate("/vendor/orders")}
          >
            Manage Orders
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="vd-loading">Loading vendor overview...</div>
      ) : (
        <>
          <div className="vd-stats-grid">
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><ShoppingCart size={20} /></div>
              <div>
                <span>Total Orders</span>
                <h3>{metrics.totalOrders}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><Clock size={20} /></div>
              <div>
                <span>Pending Orders</span>
                <h3>{metrics.pendingOrders}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><CheckCircle2 size={20} /></div>
              <div>
                <span>Completed Orders</span>
                <h3>{metrics.completedOrders}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><Boxes size={20} /></div>
              <div>
                <span>Active Products</span>
                <h3>{metrics.totalProducts}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon warn"><AlertTriangle size={20} /></div>
              <div>
                <span>Low Stock Alerts</span>
                <h3>{metrics.lowStock.length}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><IndianRupee size={20} /></div>
              <div>
                <span>Gross Sales</span>
                <h3>₹{metrics.grossSales.toLocaleString("en-IN")}</h3>
              </div>
            </div>
          </div>

          <div className="vd-panels-grid">
            <div className="vd-panel">
              <div className="vd-panel-head">
                <h2>Recent Orders</h2>
                <button type="button" onClick={() => navigate("/vendor/orders")}>
                  View All
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="vd-empty">No orders assigned yet.</p>
              ) : (
                <div className="vd-table-wrap">
                  <table className="vd-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Status</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o._id}>
                          <td>#{o.orderId || o._id.slice(-6)}</td>
                          <td>
                            <span className="vd-badge">{o.orderStatus}</span>
                          </td>
                          <td>₹{o.grandTotal || o.subtotal || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="vd-panel">
              <div className="vd-panel-head">
                <h2>Low Stock Alerts</h2>
                <button type="button" onClick={() => navigate("/vendor/products")}>
                  View Products
                </button>
              </div>
              {metrics.lowStock.length === 0 ? (
                <p className="vd-empty">All products are well stocked.</p>
              ) : (
                <ul className="vd-alert-list">
                  {metrics.lowStock.slice(0, 6).map((p) => (
                    <li key={p._id}>
                      <span>{p.name}</span>
                      <strong>{p.stock} left</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
