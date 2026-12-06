import { useCallback, useRef, useState } from "react";
import { EmptyState } from "@/components/StatusMessage";
import ProductComparison from "@/components/ProductComparison";
import ProductCard from "@/components/ProductCard";
import SourceTabs from "@/components/SourceTabs";
import { getProductComparisonKey } from "@/lib/product-comparison";

const ITEMS_PER_PAGE = 10;

export default function ResultsSection({
  searchedQuery,
  rankedItems,
  sources,
  activeSource,
  onSourceChange,
  currentPage,
  onPageChange,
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
  const pageCount = Math.ceil(rankedItems.length / ITEMS_PER_PAGE);
  const firstItemIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = rankedItems.slice(
    firstItemIndex,
    firstItemIndex + ITEMS_PER_PAGE
  );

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
          onChange={(source) => {
            onSourceChange(source);
            onPageChange(1);
          }}
        />
      )}

      {rankedItems.length > 0 && (
        <div className="comparison-tip">
          <span aria-hidden="true">⇄</span>
          <p>
            <strong>Compare any two products.</strong> Add two from the results,
            even across different pages, to review them side by side.
          </p>
        </div>
      )}

      {rankedItems.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {pageCount > 1 && (
            <nav className="pagination" aria-label="Product result pages">
              <span className="pagination-summary">
                Showing {firstItemIndex + 1}-
                {Math.min(firstItemIndex + ITEMS_PER_PAGE, rankedItems.length)}{" "}
                of {rankedItems.length}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                {Array.from({ length: pageCount }, (_, index) => {
                  const page = index + 1;
                  return (
                    <button
                      key={page}
                      type="button"
                      aria-label={`Page ${page}`}
                      aria-current={currentPage === page ? "page" : undefined}
                      onClick={() => onPageChange(page)}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage === pageCount}
                >
                  Next
                </button>
              </div>
            </nav>
          )}
          <div className="product-grid">
            {pageItems.map((item, index) => (
              <ProductCard
                key={`${item.source}-${item.itemId || firstItemIndex + index}`}
                item={item}
                index={firstItemIndex + index}
                isCompared={comparisonKeys.has(
                  getProductComparisonKey(item)
                )}
                comparisonLimitReached={comparisonItems.length === 2}
                onToggleComparison={onToggleComparison}
              />
            ))}
          </div>
        </>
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
