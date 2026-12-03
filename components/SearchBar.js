import { ArrowIcon, SearchIcon } from "@/components/icons";

export default function SearchBar({
  query,
  onQueryChange,
  onSubmit,
  isLoading,
  compact,
}) {
  return (
    <>
      <section className={`hero ${compact ? "hero-compact" : ""}`}>
        {!compact && (
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">
              Independent product comparison
            </span>
            <h1 className="hero-title">
              Find the right buy,
              <br />
              <span>without the guesswork.</span>
            </h1>
          </div>
        )}

        <form className="search-form" onSubmit={onSubmit}>
          <label className="search-box" htmlFor="product-search">
            <SearchIcon />
            <input
              id="product-search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search for a product..."
              autoComplete="off"
            />
            <button type="submit" disabled={isLoading || !query.trim()}>
              {isLoading ? "Searching" : "Search"}
              {!isLoading && <ArrowIcon />}
            </button>
          </label>
        </form>
      </section>
    </>
  );
}
