import "./Categories.css";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight, PackageCheck } from "lucide-react";
import { BACKEND_URL } from "../../config/api";
import SEO from "../../components/SEO/SEO";

import flourImg from "../../assets/pp1.jpg";
import grainImg from "../../assets/pp2.jpg";
import oilImg from "../../assets/pi10.jpg";
import wheatImg from "../../assets/ppp.jpg";

const DEFAULT_CATEGORY_IMAGES = {
  flour: flourImg,
  flours: flourImg,
  "premium flour": flourImg,
  grains: grainImg,
  "whole grains": grainImg,
  rice: grainImg,
  pulses: grainImg,
  dal: grainImg,
  oils: oilImg,
  "dairy & oils": oilImg,
  "black wheat": wheatImg,
  millets: wheatImg,
};

function getCategoryImage(name, fallbackProductImage) {
  if (fallbackProductImage) return fallbackProductImage;
  const key = (name || "").toLowerCase();
  for (const [pattern, img] of Object.entries(DEFAULT_CATEGORY_IMAGES)) {
    if (key.includes(pattern)) return img;
  }
  return grainImg;
}

export default function Categories() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axios
      .get(`${BACKEND_URL}/api/products/all`)
      .then((res) => {
        if (active) {
          setProducts(res.data?.products || []);
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      const catName = (product.category || "Organic Staples").trim();
      if (!map.has(catName)) {
        map.set(catName, {
          name: catName,
          count: 0,
          image: product.thumbnail || product.images?.[0] || "",
          sampleProduct: product.name,
        });
      }
      const entry = map.get(catName);
      entry.count += 1;
      if (!entry.image && (product.thumbnail || product.images?.[0])) {
        entry.image = product.thumbnail || product.images[0];
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [products]);

  return (
    <section className="ng-categories-page">
      <SEO
        title="Shop by Category"
        description="Browse organic grains, stone-ground flours, pulses, rice, cold-pressed oils, and heirloom staples by category at NexttGrains."
        path="/categories"
      />

      <div className="ng-categories-hero">
        <span className="ng-categories-tag">CURATED PANTRY</span>
        <h1>Explore Our Categories</h1>
        <p>
          Discover farm-direct organic grains, stone-ground flours, pulses, and
          cold-pressed essentials crafted for everyday nutrition.
        </p>
        <div className="ng-categories-hero-actions">
          <Link to="/shop" className="ng-categories-all-btn">
            Browse All Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="ng-categories-state">Loading categories...</div>
      ) : categories.length === 0 ? (
        <div className="ng-categories-state">
          <p>No categories available right now.</p>
          <Link to="/shop" className="ng-categories-all-btn">
            Go to Shop
          </Link>
        </div>
      ) : (
        <div className="ng-categories-grid">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className="ng-categories-card"
              onClick={() =>
                navigate(`/shop?category=${encodeURIComponent(cat.name)}`)
              }
            >
              <div className="ng-categories-img-wrap">
                <img
                  src={getCategoryImage(cat.name, cat.image)}
                  alt={cat.name}
                  loading="lazy"
                />
                <span className="ng-categories-badge">
                  <PackageCheck size={14} />
                  {cat.count} {cat.count === 1 ? "Product" : "Products"}
                </span>
              </div>
              <div className="ng-categories-body">
                <div className="ng-categories-info">
                  <h2>{cat.name}</h2>
                  {cat.sampleProduct && (
                    <p>Featuring {cat.sampleProduct}</p>
                  )}
                </div>
                <span className="ng-categories-arrow">
                  <ArrowRight size={18} />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
