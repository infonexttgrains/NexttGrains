import "./Footer.css";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { IoLogoInstagram } from "react-icons/io5";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="ng-footer">
      <div className="ng-footer-container">
        <div className="ng-footer-grid">
          {/* Brand */}
          <div className="ng-footer-brand">
            <Link to="/" className="ng-footer-logo">
              Nextt<span>Grains</span>
            </Link>
            <p className="ng-footer-desc">
              Farm-direct organic grains, stone-ground flours, cold-pressed oils,
              and heirloom staples crafted for mindful Indian kitchens.
            </p>
            <div className="ng-footer-socials">
              <a
                href="https://www.instagram.com/nexttgrains_official/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NexttGrains on Instagram"
                className="ng-footer-social-link"
              >
                <IoLogoInstagram size={18} />
                <span>@nexttgrains_official</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="ng-footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/shop">All Products</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/offers">Offers &amp; Bundles</Link></li>
              <li><Link to="/shop?category=Flours">Stone-Ground Flours</Link></li>
              <li><Link to="/shop?category=Grains">Whole Grains</Link></li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="ng-footer-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/our-story">Our Story</Link></li>
              <li><Link to="/journal">Journal</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/account">My Account</Link></li>
              <li><Link to="/orders">Track Orders</Link></li>
              <li><Link to="/login?role=vendor">Sell on NexttGrains</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="ng-footer-col">
            <h4>Get in Touch</h4>
            <ul className="ng-footer-contact">
              <li>
                <Mail size={16} />
                <a href="mailto:info@nexttgrains.com">info@nexttgrains.com</a>
              </li>
              <li>
                <Phone size={16} />
                <Link to="/contact">Customer Support</Link>
              </li>
              <li>
                <MapPin size={16} />
                <span>Pune, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="ng-footer-bottom">
          <p>&copy; {year} NexttGrains. All rights reserved.</p>
          <div className="ng-footer-bottom-links">
            <span>100% Organic &amp; Stone-Ground</span>
            <span>&bull;</span>
            <span>Farm to Kitchen</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
