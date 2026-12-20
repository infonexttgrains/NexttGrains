import "./CategorySection.css";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import flourImg from "../../assets/pp1.jpg";
import grainImg from "../../assets/pp2.jpg";
import sellerImg from "../../assets/pi10.jpg";
import wheatImg from "../../assets/ppp.jpg";

function CategorySection() {
  const navigate = useNavigate();

  const goToCategory = (categoryName) => {
    navigate(`/shop?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <section className="category-section">
      <div className="category-header">
        <div>
          <span className="category-tag">CURATED</span>
          <h2>Shop by Category</h2>
          <p>Explore our heritage grain selection</p>
        </div>

        <button
          type="button"
          className="category-view-btn"
          onClick={() => navigate("/categories")}
        >
          View All
          <ArrowRight size={18} />
        </button>
      </div>

      <div className="category-grid">
        {/* LEFT */}
        <div
          className="category-card tall-card"
          role="button"
          tabIndex={0}
          onClick={() => goToCategory("Flour")}
          onKeyDown={(e) => e.key === "Enter" && goToCategory("Flour")}
        >
          <img src={flourImg} alt="Premium Flour" />
          <div className="category-overlay">
            <h3>Premium Flour</h3>
            <p>Stone-ground excellence</p>
          </div>
        </div>

        {/* CENTER TOP */}
        <div
          className="category-card wide-card"
          role="button"
          tabIndex={0}
          onClick={() => goToCategory("Grains")}
          onKeyDown={(e) => e.key === "Enter" && goToCategory("Grains")}
        >
          <img src={grainImg} alt="Whole Grains" />
          <div className="category-overlay">
            <h3>Whole Grains</h3>
            <p>100% organic</p>
          </div>
        </div>

        {/* CENTER BOTTOM */}
        <div
          className="category-card medium-card"
          role="button"
          tabIndex={0}
          onClick={() => goToCategory("Oils")}
          onKeyDown={(e) => e.key === "Enter" && goToCategory("Oils")}
        >
          <img src={sellerImg} alt="Dairy & Oils" />
          <div className="category-overlay">
            <h3>Dairy &amp; Oils</h3>
            <p>Our top picks</p>
          </div>
        </div>

        {/* RIGHT */}
        <div
          className="category-card tall-card right-card"
          role="button"
          tabIndex={0}
          onClick={() => goToCategory("Wheat")}
          onKeyDown={(e) => e.key === "Enter" && goToCategory("Wheat")}
        >
          <img src={wheatImg} alt="Black Wheat" />
          <div className="category-overlay">
            <h3>Black Wheat</h3>
            <p>Heirloom variety</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
