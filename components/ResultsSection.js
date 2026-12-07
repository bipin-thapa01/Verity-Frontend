import { useCallback, useRef, useState } from "react";
import { EmptyState } from "@/components/StatusMessage";
import ProductComparison from "@/components/ProductComparison";
import SourceProductCarousel from "@/components/SourceProductCarousel";
import SourceTabs from "@/components/SourceTabs";
import { getProductComparisonKey } from "@/lib/product-comparison";

export default function ResultsSection({
  searchedQuery,
  rankedItems,
  sources,
  activeSource,
  onSourceChange,
  onReturnHome,
  comparisonItems,
  onToggleComparison,
  onClearComparison,
}) {
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const comparisonButtonRef = useRef(null);
  const comparisonKeys = new Set(
    comparisonItems.map(getProductComparisonKey)
  );
  const closeComparison = useCallback(() => setComparisonOpen(false), []);
  const itemsBySource = new Map(sources.map(({ name }) => [name, []]));
  rankedItems.forEach((item, rank) => {
    const sourceItems = itemsBySource.get(item.source);
    if (sourceItems) sourceItems.push({ item, rank });
  });
  const sourceRows = Array.from(itemsBySource.entries())
    .filter(
      ([source, items]) =>
        items.length > 0 && (activeSource === "all" || source === activeSource)
    )
    .map(([source, items]) => ({ source, items }));

  return (
    <section
      className={`results-section${comparisonItems.length ? " has-comparison-selection" : ""}`}
      aria-live="polite"
    >
      <header className="results-header">
        <div>
          <p className="results-kicker">Results for</p>
          <h2>{searchedQuery}</h2>
        </div>
        <div className="results-header-actions">
          <p className="result-count">
            {rankedItems.length} {rankedItems.length === 1 ? "item" : "items"}
          </p>
          <button
            className="back-home-button"
            type="button"
            onClick={onReturnHome}
          >
            Back to home
          </button>
        </div>
      </header>

      {sources.length > 0 && (
        <SourceTabs
          sources={sources}
          activeSource={activeSource}
          itemCount={rankedItems.length}
          onChange={onSourceChange}
        />
      )}

      {rankedItems.length > 0 && (
        <div className="comparison-tip">
          <span aria-hidden="true">⇄</span>
          <p>
            <strong>Compare any two products.</strong> Add two from the results,
            including products from different sources, to review them side by
            side.
          </p>
        </div>
      )}

      {rankedItems.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="source-rows">
          {sourceRows.map(({ source, items }) => (
            <SourceProductCarousel
              key={source}
              source={source}
              items={items}
              resetKey={searchedQuery}
              comparisonKeys={comparisonKeys}
              comparisonLimitReached={comparisonItems.length === 2}
              onToggleComparison={onToggleComparison}
            />
          ))}
        </div>
      )}

      {comparisonItems.length > 0 && (
        <aside
          className="comparison-tray"
          aria-label="Product comparison"
          aria-live="polite"
        >
          <div className="comparison-tray-heading">
            <strong>{comparisonItems.length} of 2 selected</strong>
            <span>
              {comparisonItems.length === 1
                ? "Choose one more product."
                : "Your comparison is ready."}
            </span>
          </div>
          <div className="comparison-tray-slots">
            {comparisonItems.map((item, index) => (
              <div
                className="comparison-tray-item"
                key={getProductComparisonKey(item)}
              >
                <span className="comparison-slot-label">Option {index + 1}</span>
                <span className="comparison-tray-name">
                  {item.name || "Unnamed product"}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${item.name || "product"} from comparison`}
                  onClick={() => onToggleComparison(item)}
                >
                  ×
                </button>
              </div>
            ))}
            {comparisonItems.length < 2 && (
              <div className="comparison-slot-empty">
                <span aria-hidden="true">+</span>
                <span>Select one more product</span>
              </div>
            )}
          </div>
          <div className="comparison-tray-actions">
            <button
              className="comparison-clear-button"
              type="button"
              onClick={onClearComparison}
            >
              Clear
            </button>
            <button
              className="comparison-open-button"
              type="button"
              ref={comparisonButtonRef}
              disabled={comparisonItems.length !== 2}
              onClick={() => setComparisonOpen(true)}
            >
              Compare side by side
            </button>
          </div>
        </aside>
      )}

      {comparisonOpen && comparisonItems.length === 2 && (
        <ProductComparison
          items={comparisonItems}
          onClose={closeComparison}
          returnFocusRef={comparisonButtonRef}
        />
      )}
    </section>
  );
}
