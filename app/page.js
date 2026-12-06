"use client";

import { useState } from "react";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import SearchSuggestions from "@/components/SearchSuggestions";
import ResultsSection from "@/components/ResultsSection";
import { ErrorState, LoadingState } from "@/components/StatusMessage";
import { getProductComparisonKey } from "@/lib/product-comparison";
import { getSources, rankProducts, searchProducts } from "@/lib/search";

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({});
  const [status, setStatus] = useState("idle");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [activeSource, setActiveSource] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [comparisonItems, setComparisonItems] = useState([]);

  function handleReturnHome() {
    setQuery("");
    setResults({});
    setStatus("idle");
    setSearchedQuery("");
    setActiveSource("all");
    setCurrentPage(1);
    setComparisonItems([]);
  }

  function handleToggleComparison(item) {
    const itemKey = getProductComparisonKey(item);
    setComparisonItems((currentItems) => {
      const alreadySelected = currentItems.some(
        (currentItem) => getProductComparisonKey(currentItem) === itemKey
      );
      if (alreadySelected) {
        return currentItems.filter(
          (currentItem) => getProductComparisonKey(currentItem) !== itemKey
        );
      }

      return currentItems.length < 2 ? [...currentItems, item] : currentItems;
    });
  }

  async function runSearch(term) {
    const searchTerm = term.trim();
    if (!searchTerm) return;

    setQuery(searchTerm);
    setStatus("loading");
    setSearchedQuery(searchTerm);
    setActiveSource("all");
    setCurrentPage(1);
    setComparisonItems([]);

    try {
      const data = await searchProducts(searchTerm);
      setResults(data);
      setStatus("success");
    } catch (error) {
      console.error(error);
      setResults({});
      setStatus("error");
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    runSearch(query);
  }

  const sources = getSources(results);
  const rankedItems = rankProducts(results, activeSource);

  return (
    <main className="page-shell">
      <Header onHomeClick={handleReturnHome} />
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        onSubmit={handleSearch}
        isLoading={status === "loading"}
        compact={status !== "idle"}
      />

      {status === "idle" && (
        <SearchSuggestions onSelect={runSearch} />
      )}
      {status === "loading" && <LoadingState />}
      {status === "error" && <ErrorState />}
      {status === "success" && (
        <ResultsSection
          searchedQuery={searchedQuery}
          rankedItems={rankedItems}
          sources={sources}
          activeSource={activeSource}
          onSourceChange={setActiveSource}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onReturnHome={handleReturnHome}
          comparisonItems={comparisonItems}
          onToggleComparison={handleToggleComparison}
          onClearComparison={() => setComparisonItems([])}
        />
      )}
    </main>
  );
}
