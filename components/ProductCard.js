"use client";

import { useCallback, useRef, useState } from "react";
import { StarIcon } from "@/components/icons";
import ProductDetails from "@/components/ProductDetails";
import { getProductUrl } from "@/lib/product-url";

function formatTrust(score) {
  const value = Number(score);
  return Number.isFinite(value) ? `${Math.round(value * 100)}%` : "—";
}

export default function ProductCard({ item, index }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsButtonRef = useRef(null);
  const closeDetails = useCallback(() => {
    setDetailsOpen(false);
    requestAnimationFrame(() => detailsButtonRef.current?.focus());
  }, []);
  const trustWidth = Math.max(
    0,
    Math.min(100, (Number(item.trustScore) || 0) * 100)
  );
  const productUrl = getProductUrl(item.itemUrl);

  return (
    <>
    <article
      className="product-card"
      onClick={(event) => {
        if (event.target.closest("a, button")) return;
        setDetailsOpen(true);
      }}
    >
      <div className="image-wrap">
        {item.image ? (
          <img src={item.image} alt={item.name || "Product"} />
        ) : (
          <div className="image-placeholder">No image</div>
        )}
        {item.discount && <span className="discount">{item.discount}</span>}
        <span className="rank">#{index + 1}</span>
      </div>

      <div className="card-body">
        <div className="card-source">
          <span>{item.source}</span>
          {item.location && <span className="location">{item.location}</span>}
        </div>

        <h3 title={item.name}>{item.name || "Unnamed product"}</h3>

        <div className="rating-row">
          <div className="rating">
            <StarIcon />
            <strong>
              {item.ratingScore ? Number(item.ratingScore).toFixed(1) : "—"}
            </strong>
            {item.review && <span>({item.review})</span>}
          </div>
          {item.itemSoldCntShow && <span>{item.itemSoldCntShow}</span>}
        </div>

        <div className="card-footer">
          <div className="price">
            <strong>{item.priceShow || "Price unavailable"}</strong>
            {item.originalPrice && <span>Rs. {item.originalPrice}</span>}
          </div>
          <div className="trust">
            <div>
              <span>Trust score</span>
              <strong>{formatTrust(item.trustScore)}</strong>
            </div>
            <div className="trust-track">
              <span style={{ width: `${trustWidth}%` }} />
            </div>
          </div>
        </div>

        {item.sellerName && (
          <div className="seller">
            <span>Sold by</span>
            <strong>{item.sellerName}</strong>
            {item.inStock === false && <em>Out of stock</em>}
          </div>
        )}
        <div className="card-actions">
          <button
            ref={detailsButtonRef}
            className="card-hint"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen(true)}
          >
            View product details <span aria-hidden="true">↗</span>
          </button>
          {productUrl && (
            <a
              className="card-store-link"
              href={productUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
            >
              Visit store <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
    {detailsOpen && (
      <ProductDetails item={item} rank={index + 1} onClose={closeDetails} />
    )}
    </>
  );
}
