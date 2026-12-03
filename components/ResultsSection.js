import { EmptyState } from "@/components/StatusMessage";
import ProductCard from "@/components/ProductCard";
import SourceTabs from "@/components/SourceTabs";

export default function ResultsSection({
  searchedQuery,
  rankedItems,
  sources,
  activeSource,
  onSourceChange,
}) {
  return (
    <section className="results-section" aria-live="polite">
      <header className="results-header">
        <div>
          <p className="results-kicker">Results for</p>
          <h2>{searchedQuery}</h2>
        </div>
        <p className="result-count">
          {rankedItems.length} {rankedItems.length === 1 ? "item" : "items"}
        </p>
      </header>

      {sources.length > 0 && (
        <SourceTabs
          sources={sources}
          activeSource={activeSource}
          itemCount={rankedItems.length}
          onChange={onSourceChange}
        />
      )}

      {rankedItems.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="product-grid">
          {rankedItems.map((item, index) => (
            <ProductCard
              key={`${item.source}-${item.itemId || index}`}
              item={item}
              index={index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
