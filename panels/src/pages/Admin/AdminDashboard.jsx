import "../Vendor/VendorDashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BACKEND_URL } from "../../config/api";
import {
  IndianRupee,
  ShoppingCart,
  Users,
  Store,
  Boxes,
  Clock,
  ArrowRight,
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [orderStats, setOrderStats] = useState({});
  const [productStats, setProductStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [vendorCount, setVendorCount] = useState(0);
  const [pendingVendors, setPendingVendors] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    Promise.all([
      axios.get(`${BACKEND_URL}/api/orders/admin/stats`, { headers }).catch(() => ({ data: {} })),
      axios.get(`${BACKEND_URL}/api/products/admin/stats`, { headers }).catch(() => ({ data: {} })),
      axios.get(`${BACKEND_URL}/api/orders`, { headers }).catch(() => ({ data: {} })),
      axios.get(`${BACKEND_URL}/api/admin/vendors`, { headers }).catch(() => ({ data: {} })),
    ])
      .then(([oStats, pStats, ordersRes, vendorsRes]) => {
        setOrderStats(oStats.data?.stats || oStats.data || {});
        setProductStats(pStats.data?.stats || pStats.data || {});
        setRecentOrders(ordersRes.data?.orders || []);
        const vendors = vendorsRes.data?.vendors || [];
        setVendorCount(vendors.length);
        setPendingVendors(
          vendors.filter(
            (v) => v.vendorProfile?.vendorApprovalStatus === "Pending"
          ).length
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const totalSales = Number(
    orderStats.totalRevenue ?? orderStats.grossSales ?? 0
  );
  const totalOrders = Number(
    orderStats.totalOrders ?? recentOrders.length ?? 0
  );
  const totalProducts = Number(productStats.totalProducts ?? 0);
  const pendingOrders = Number(
    orderStats.pendingOrders ??
      recentOrders.filter((o) =>
        ["Pending", "Confirmed", "Processing"].includes(o.orderStatus)
      ).length
  );

  return (
    <div className="vd-page">
      <div className="vd-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Live overview of NexttGrains sales, orders, vendors, and inventory.</p>
        </div>
        <div className="vd-header-actions">
          <button
            type="button"
            className="vd-btn-primary"
            onClick={() => navigate("/admin/orders")}
          >
            Manage Orders
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            className="vd-btn-secondary"
            onClick={() => navigate("/admin/vendors")}
          >
            Review Vendors
          </button>
        </div>
      </div>

      {loading ? (
        <div className="vd-loading">Loading admin metrics...</div>
      ) : (
        <>
          <div className="vd-stats-grid">
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><IndianRupee size={20} /></div>
              <div>
                <span>Gross Sales</span>
                <h3>₹{totalSales.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><ShoppingCart size={20} /></div>
              <div>
                <span>Total Orders</span>
                <h3>{totalOrders}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon warn"><Clock size={20} /></div>
              <div>
                <span>Pending Orders</span>
                <h3>{pendingOrders}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><Boxes size={20} /></div>
              <div>
                <span>Total Products</span>
                <h3>{totalProducts}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon"><Store size={20} /></div>
              <div>
                <span>Vendors</span>
                <h3>{vendorCount}</h3>
              </div>
            </div>
            <div className="vd-stat-card">
              <div className="vd-stat-icon warn"><Users size={20} /></div>
              <div>
                <span>Pending Approvals</span>
                <h3>{pendingVendors}</h3>
              </div>
            </div>
          </div>

          <div className="vd-panel">
            <div className="vd-panel-head">
              <h2>Recent Platform Orders</h2>
              <button type="button" onClick={() => navigate("/admin/orders")}>
                View All Orders
              </button>
            </div>
            {recentOrders.length === 0 ? (
              <p className="vd-empty">No orders found.</p>
            ) : (
              <div className="vd-table-wrap">
                <table className="vd-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.slice(0, 8).map((o) => (
                      <tr key={o._id}>
                        <td>#{o.orderId || o._id.slice(-6)}</td>
                        <td>{o.user?.name || o.shippingAddress?.name || "Customer"}</td>
                        <td><span className="vd-badge">{o.orderStatus}</span></td>
                        <td>{o.paymentStatus || "Pending"}</td>
                        <td>₹{o.grandTotal || o.totalAmount || 0}</td>
                      </tr>
                    ))}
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
