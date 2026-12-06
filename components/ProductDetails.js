"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { StarIcon } from "@/components/icons";
import ImageLightbox from "@/components/ImageLightbox";
import ProductReviewAnalysis from "@/components/ProductReviewAnalysis";
import {
  getProductUrl,
  isDarazNepalProductUrl,
} from "@/lib/product-url";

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
  const panelRef = useRef(null);
  const titleId = useId();
  const portalRoot = typeof document === "undefined" ? null : document.body;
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
      if (event.key === "Escape") {
        if (
          !document.querySelector(
            ".review-analysis-backdrop, .image-lightbox-backdrop"
          )
        ) {
          onClose();
        }
        return;
      }

      if (event.key !== "Tab") return;
      const focusableElements = panelRef.current?.querySelectorAll(
        'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return portalRoot
    ? createPortal(
        <div
          className="product-details-backdrop"
          role="presentation"
          onClick={(event) => {
            event.stopPropagation();
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <section
            ref={panelRef}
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
                  <ImageLightbox
                    className="details-image-button"
                    src={item.image}
                    alt={item.name || "Product"}
                  >
                    <img src={item.image} alt="" />
                  </ImageLightbox>
                ) : (
                  <span>No image available</span>
                )}
              </div>

              <h2 id={titleId}>{item.name || "Unnamed product"}</h2>
              {item.discount && (
                <span className="details-discount">{item.discount}</span>
              )}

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

              {isDarazNepalProductUrl(item.itemUrl) && (
                <ProductReviewAnalysis item={item} />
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
        </div>,
        portalRoot
      )
    : null;
}
