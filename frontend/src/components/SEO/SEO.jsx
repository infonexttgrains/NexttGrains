import { useEffect } from "react";

const SITE_URL = "https://www.nexttgrains.com";

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/**
 * Updates document title, meta description, canonical URL, and social tags per route.
 */
export default function SEO({
  title,
  description,
  path = "/",
  image = `${SITE_URL}/og-image.jpg`,
  noIndex = false,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | NexttGrains`
      : "NexttGrains | Buy Organic Grains, Rice, Pulses & Healthy Foods Online";
    const metaDesc =
      description ||
      "Buy premium organic grains, pulses, rice, stone-ground flour and healthy foods online from NexttGrains.";
    const canonicalUrl = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

    document.title = fullTitle;
    setMetaTag('meta[name="description"]', "name", "description", metaDesc);
    setMetaTag(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow"
    );
    setMetaTag('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMetaTag(
      'meta[property="og:description"]',
      "property",
      "og:description",
      metaDesc
    );
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:image"]', "property", "og:image", image);
    setMetaTag(
      'meta[name="twitter:title"]',
      "name",
      "twitter:title",
      fullTitle
    );
    setMetaTag(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      metaDesc
    );

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);
  }, [title, description, path, image, noIndex]);

  return null;
}
