"use client";

import { useEffect, useState } from "react";
import { fetchPopularSearches } from "@/lib/search";

export default function SearchSuggestions({ onSelect }) {
  const [popularSearches, setPopularSearches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPopularSearches() {
      try {
        const searches = await fetchPopularSearches({
          signal: controller.signal,
        });
        setPopularSearches(searches);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadPopularSearches();
    return () => controller.abort();
  }, []);

  if (!isLoading && popularSearches.length === 0) {
    return null;
  }

  return (
    <section
      className="idle-state"
      aria-label="Search suggestions"
      aria-busy={isLoading}
    >
      <p>Popular searches</p>
      {isLoading ? (
        <p className="popular-searches-loading" role="status">
          Loading popular searches...
        </p>
      ) : (
        <div className="suggestions">
          {popularSearches.map(({ key, searchCount }) => (
            <button
              key={key}
              type="button"
              aria-label={`Search for ${key}, ${searchCount} searches`}
              onClick={() => onSelect(key)}
            >
              <span>{key}</span>
              <span className="suggestion-count">{searchCount}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
