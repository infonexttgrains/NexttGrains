import "./HomePortals.css";
import { UserCheck, Store, ArrowRight } from "lucide-react";
import { openAuthModal } from "../../utils/authModalEvents";

export default function HomePortals() {
  return (
    <section className="ng-portals-section">
      <div className="ng-portals-container">
        <div className="ng-portals-header">
          <span className="ng-portals-tag">SHOP OR SELL</span>
          <h2>Choose Your NexttGrains Portal</h2>
          <p>
            Sign in as a customer to shop organic staples, or join as a vendor
            to sell your farm-direct grains on NexttGrains.
          </p>
        </div>

        <div className="ng-portals-grid">
          <div className="ng-portal-card">
            <div className="ng-portal-icon">
              <UserCheck size={22} />
            </div>
            <h3>Customer Account</h3>
            <p>
              Sign in with Email or Google to track orders, manage saved
              addresses, and reorder your monthly staples.
            </p>
            <div className="ng-portal-actions">
              <button
                type="button"
                className="ng-portal-btn-primary"
                style={{ border: "none", cursor: "pointer" }}
                onClick={() => openAuthModal({ mode: "login", role: "customer" })}
              >
                Login as Customer
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="ng-portal-btn-link"
                style={{ background: "none", border: "none", cursor: "pointer" }}
                onClick={() => openAuthModal({ mode: "register", role: "customer" })}
              >
                Sign Up as Customer
              </button>
            </div>
          </div>

          <div className="ng-portal-card">
            <div className="ng-portal-icon">
              <Store size={22} />
            </div>
            <h3>Sell on NexttGrains</h3>
            <p>
              Sign in or register as a vendor using Google or Email, complete
              your store details, and manage products, orders, and payouts.
            </p>
            <div className="ng-portal-actions">
              <button
                type="button"
                className="ng-portal-btn-primary"
                style={{ border: "none", cursor: "pointer" }}
                onClick={() => openAuthModal({ mode: "login", role: "vendor" })}
              >
                Login as Vendor
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="ng-portal-btn-link"
                style={{ background: "none", border: "none", cursor: "pointer" }}
                onClick={() => openAuthModal({ mode: "register", role: "vendor" })}
              >
                Sign Up as Vendor
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
