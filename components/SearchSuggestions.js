const SUGGESTIONS = ["Wireless headphones", "Mechanical keyboard", "Smart watch"];

export default function SearchSuggestions({ onSelect }) {
  return (
    <section className="idle-state" aria-label="Search suggestions">
      <p>Popular searches</p>
      <div className="suggestions">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelect(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </section>
  );
}
