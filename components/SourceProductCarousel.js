"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { getProductComparisonKey } from "@/lib/product-comparison";

function getSourceLabel(source) {
  if (source.toLowerCase() === "daraz") return "Daraz";
  if (source.toLowerCase() === "hamrobazaar") return "Hamrobazaar";

  return source.replace(/[-_]/g, " ");
}

export default function SourceProductCarousel({
  source,
  items,
  resetKey,
  comparisonKeys,
  comparisonLimitReached,
  onToggleComparison,
}) {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const sourceLabel = getSourceLabel(source);
  const headingId = `source-row-${source.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const itemSignature = JSON.stringify(
    items.map(({ item, rank }) => [item.itemId, rank])
  );

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScrollLeft = track.scrollWidth - track.clientWidth;
    setCanScrollLeft(track.scrollLeft > 1);
    setCanScrollRight(track.scrollLeft < maxScrollLeft - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.scrollLeft = 0;
    track.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateScrollState);
    resizeObserver?.observe(track);
    updateScrollState();

    return () => {
      track.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [itemSignature, resetKey, updateScrollState]);

  function scroll(direction) {
    const track = trackRef.current;
    if (!track) return;

    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.8, 220),
      behavior: "smooth",
    });
  }

  return (
    <section className="source-row" aria-labelledby={headingId}>
      <header className="source-row-header">
        <div className="source-row-heading">
          <p>Shop by source</p>
          <h3 id={headingId}>
            {sourceLabel}
            <span>
              {items.length} {items.length === 1 ? "product" : "products"}
            </span>
          </h3>
        </div>
        <div className="source-row-actions">
          <span className="carousel-hint">Scroll or swipe to browse</span>
          <div className="carousel-controls">
            <button
              type="button"
              aria-label={`Scroll ${sourceLabel} products left`}
              onClick={() => scroll(-1)}
              disabled={!canScrollLeft}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label={`Scroll ${sourceLabel} products right`}
              onClick={() => scroll(1)}
              disabled={!canScrollRight}
            >
              ›
            </button>
          </div>
        </div>
      </header>
      <div
        className="product-carousel-track"
        ref={trackRef}
        role="region"
        aria-label={`${sourceLabel} product listings`}
        tabIndex={0}
      >
        {items.map(({ item, rank }) => (
          <ProductCard
            key={`${item.source}-${item.itemId || rank}`}
            item={item}
            index={rank}
            isCompared={comparisonKeys.has(getProductComparisonKey(item))}
            comparisonLimitReached={comparisonLimitReached}
            onToggleComparison={onToggleComparison}
          />
        ))}
      </div>
    </section>
  );
}
