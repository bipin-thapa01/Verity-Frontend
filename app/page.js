"use client";

import { useState } from "react";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import SearchSuggestions from "@/components/SearchSuggestions";
import ResultsSection from "@/components/ResultsSection";
import { ErrorState, LoadingState } from "@/components/StatusMessage";
import { getSources, rankProducts, searchProducts } from "@/lib/search";

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({});
  const [status, setStatus] = useState("idle");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [activeSource, setActiveSource] = useState("all");

  async function handleSearch(event) {
    event.preventDefault();
    const searchTerm = query.trim();
    if (!searchTerm) return;

    setStatus("loading");
    setSearchedQuery(searchTerm);
    setActiveSource("all");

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

  const sources = getSources(results);
  const rankedItems = rankProducts(results, activeSource);

  return (
    <main className="page-shell">
      <Header />
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        onSubmit={handleSearch}
        isLoading={status === "loading"}
        compact={status !== "idle"}
      />

      {status === "idle" && (
        <SearchSuggestions onSelect={(suggestion) => setQuery(suggestion)} />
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
        />
      )}
    </main>
  );
}
