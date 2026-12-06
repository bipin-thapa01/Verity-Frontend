import { EmptyState } from "@/components/StatusMessage";
import ProductCard from "@/components/ProductCard";
import SourceTabs from "@/components/SourceTabs";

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
}) {
  const pageCount = Math.ceil(rankedItems.length / ITEMS_PER_PAGE);
  const firstItemIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = rankedItems.slice(
    firstItemIndex,
    firstItemIndex + ITEMS_PER_PAGE
  );

  return (
    <section className="results-section" aria-live="polite">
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
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
