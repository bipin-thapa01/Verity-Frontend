export default function SourceTabs({ sources, activeSource, itemCount, onChange }) {
  return (
    <div className="source-tabs" role="tablist" aria-label="Product sources">
      <button
        type="button"
        role="tab"
        aria-selected={activeSource === "all"}
        className={activeSource === "all" ? "active" : ""}
        onClick={() => onChange("all")}
      >
        All sources <span>{itemCount}</span>
      </button>
      {sources.map((source) => (
        <button
          key={source.name}
          type="button"
          role="tab"
          aria-selected={activeSource === source.name}
          className={activeSource === source.name ? "active" : ""}
          onClick={() => onChange(source.name)}
        >
          {source.name} <span>{source.count}</span>
        </button>
      ))}
    </div>
  );
}
