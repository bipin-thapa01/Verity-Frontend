"use client";

import { useEffect, useId, useRef } from "react";
import { StarIcon } from "@/components/icons";
import { getProductUrl } from "@/lib/product-url";

function DetailRow({ label, value }) {
  if (value === undefined || value === null || value === "") return null;

  return (
    <div className="detail-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function ProductDetails({ item, rank, onClose }) {
  const closeButtonRef = useRef(null);
  const titleId = useId();
  const trustScore = Number(item.trustScore);
  const trustPercent = Number.isFinite(trustScore)
    ? Math.max(0, Math.min(100, Math.round(trustScore * 100)))
    : null;
  const ratingScore = Number(item.ratingScore);
  const productUrl = getProductUrl(item.itemUrl);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="product-details-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="product-details-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="details-header">
          <div className="details-source">
            <span>{item.source}</span>
            <span>Ranked #{rank}</span>
          </div>
          <button
            ref={closeButtonRef}
            className="details-close"
            type="button"
            onClick={onClose}
            aria-label="Close product details"
          >
            ×
          </button>
        </header>

        <div className="details-content">
          <div className="details-image">
            {item.image ? (
              <img src={item.image} alt={item.name || "Product"} />
            ) : (
              <span>No image available</span>
            )}
          </div>

          <h2 id={titleId}>{item.name || "Unnamed product"}</h2>
          {item.discount && <span className="details-discount">{item.discount}</span>}

          <div className="details-price-row">
            <strong>{item.priceShow || "Price unavailable"}</strong>
            {item.originalPrice && <del>Rs. {item.originalPrice}</del>}
          </div>

          {productUrl && (
            <a
              className="details-product-link"
              href={productUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open original product page
              <span aria-hidden="true">↗</span>
            </a>
          )}

          <section className="details-trust" aria-label="Trust score">
            <div className="details-trust-heading">
              <span>Trust score</span>
              <strong>{trustPercent === null ? "—" : `${trustPercent}%`}</strong>
            </div>
            <div className="trust-track">
              <span style={{ width: `${trustPercent ?? 0}%` }} />
            </div>
          </section>

          <dl className="details-list">
            <DetailRow
              label="Rating"
              value={
                Number.isFinite(ratingScore) ? (
                  <span className="details-rating">
                    <StarIcon />
                    {ratingScore.toFixed(1)}
                  </span>
                ) : null
              }
            />
            <DetailRow label="Reviews" value={item.review} />
            <DetailRow label="Items sold" value={item.itemSoldCntShow} />
            <DetailRow label="Seller" value={item.sellerName} />
            <DetailRow label="Location" value={item.location} />
            <DetailRow
              label="Availability"
              value={
                item.inStock === undefined
                  ? "Not provided"
                  : item.inStock
                    ? "In stock"
                    : "Out of stock"
              }
            />
            <DetailRow label="Item ID" value={item.itemId} />
          </dl>
        </div>
      </section>
    </div>
  );
}
