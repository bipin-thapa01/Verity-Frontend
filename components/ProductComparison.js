"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { getProductUrl } from "@/lib/product-url";

function getTrustScore(item) {
  if (
    item.trustScore === null ||
    item.trustScore === undefined ||
    item.trustScore === ""
  ) {
    return "Not provided";
  }

  const score = Number(item.trustScore);
  return Number.isFinite(score)
    ? `${Math.round(Math.max(0, Math.min(1, score)) * 100)}%`
    : "Not provided";
}

function getRating(item) {
  if (
    item.ratingScore === null ||
    item.ratingScore === undefined ||
    item.ratingScore === ""
  ) {
    return "Not provided";
  }

  const rating = Number(item.ratingScore);
  return Number.isFinite(rating) ? rating.toFixed(1) : "Not provided";
}

function ComparisonRow({ label, value, highlight = false }) {
  return (
    <div className={`comparison-row${highlight ? " comparison-row-highlight" : ""}`}>
      <dt>{label}</dt>
      <dd>{value || "Not provided"}</dd>
    </div>
  );
}

export default function ProductComparison({
  items,
  onClose,
  returnFocusRef,
}) {
  const closeButtonRef = useRef(null);
  const panelRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const returnFocusElement = returnFocusRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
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
      requestAnimationFrame(() => returnFocusElement?.focus());
    };
  }, [onClose, returnFocusRef]);

  return (
    <div
      className="comparison-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="comparison-dialog"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="comparison-dialog-header">
          <div>
            <p className="comparison-dialog-kicker">YOUR PICKS</p>
            <h2 id={titleId}>Compare products</h2>
            <p>Review the details side by side before you choose.</p>
          </div>
          <button
            ref={closeButtonRef}
            className="comparison-dialog-close"
            type="button"
            onClick={onClose}
            aria-label="Close product comparison"
          >
            ×
          </button>
        </header>

        <div className="comparison-products">
          {items.map((item, index) => {
            const productUrl = getProductUrl(item.itemUrl);

            return (
              <article
                className="comparison-product"
                key={`${item.source}-${item.itemId || item.name || index}`}
              >
                <div className="comparison-product-heading">
                  <span>Option {index + 1}</span>
                  <span>{item.source || "Source not provided"}</span>
                </div>
                <div className="comparison-product-image">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name || "Product"}
                      width={240}
                      height={145}
                      unoptimized
                    />
                  ) : (
                    <span>No image available</span>
                  )}
                </div>
                <h3>{item.name || "Unnamed product"}</h3>
                <dl className="comparison-specs">
                  <ComparisonRow
                    label="Price"
                    value={item.priceShow}
                    highlight
                  />
                  <ComparisonRow label="Trust score" value={getTrustScore(item)} />
                  <ComparisonRow label="Rating" value={getRating(item)} />
                  <ComparisonRow label="Reviews" value={item.review} />
                  <ComparisonRow label="Seller" value={item.sellerName} />
                  <ComparisonRow
                    label="Availability"
                    value={
                      item.inStock === undefined
                        ? "Not provided"
                        : item.inStock
                          ? "In stock"
                          : "Out of stock"
                    }
                  />
                  <ComparisonRow label="Location" value={item.location} />
                </dl>
                {productUrl && (
                  <a
                    className="comparison-store-link"
                    href={productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit this listing <span aria-hidden="true">↗</span>
                  </a>
                )}
              </article>
            );
          })}
        </div>

        <p className="comparison-disclaimer">
          Prices and availability can change. Confirm the latest details with
          the retailer.
        </p>
      </section>
    </div>
  );
}
