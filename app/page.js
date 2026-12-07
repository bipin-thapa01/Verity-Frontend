"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import SearchSuggestions from "@/components/SearchSuggestions";
import ShoppingBackground from "@/components/ShoppingBackground";
import ResultsSection from "@/components/ResultsSection";
import { ErrorState, LoadingState } from "@/components/StatusMessage";
import { getProductComparisonKey } from "@/lib/product-comparison";
import {
  getSources,
  rankProducts,
  searchProductsWithRetry,
} from "@/lib/search";

export default function Home() {
  const [isBackendWaking, setIsBackendWaking] = useState(false);
  const [backendRecovered, setBackendRecovered] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({});
  const [status, setStatus] = useState("idle");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [activeSource, setActiveSource] = useState("all");
  const [comparisonItems, setComparisonItems] = useState([]);
  const searchControllerRef = useRef(null);
  const wakeNoticeTimerRef = useRef(null);
  const recoveredNoticeTimerRef = useRef(null);

  function handleReturnHome() {
    searchControllerRef.current?.abort();
    searchControllerRef.current = null;
    clearTimeout(wakeNoticeTimerRef.current);
    clearTimeout(recoveredNoticeTimerRef.current);
    setIsBackendWaking(false);
    setBackendRecovered(false);
    setQuery("");
    setResults({});
    setStatus("idle");
    setSearchedQuery("");
    setActiveSource("all");
    setComparisonItems([]);
  }

  useEffect(
    () => () => {
      searchControllerRef.current?.abort();
      searchControllerRef.current = null;
      clearTimeout(wakeNoticeTimerRef.current);
      clearTimeout(recoveredNoticeTimerRef.current);
    },
    []
  );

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

  const runSearch = useCallback(async (term) => {
    const searchTerm = term.trim();
    if (!searchTerm || searchControllerRef.current) return;

    const controller = new AbortController();
    let showedWakeNotice = false;
    searchControllerRef.current = controller;
    clearTimeout(wakeNoticeTimerRef.current);
    clearTimeout(recoveredNoticeTimerRef.current);
    setIsBackendWaking(false);
    setBackendRecovered(false);
    setQuery(searchTerm);
    setStatus("loading");
    setSearchedQuery(searchTerm);
    setActiveSource("all");
    setComparisonItems([]);

    wakeNoticeTimerRef.current = setTimeout(() => {
      if (searchControllerRef.current === controller) {
        showedWakeNotice = true;
        setIsBackendWaking(true);
      }
    }, 3500);

    try {
      const data = await searchProductsWithRetry(searchTerm, {
        signal: controller.signal,
        onWaking: () => {
          showedWakeNotice = true;
          setIsBackendWaking(true);
        },
      });
      if (controller.signal.aborted) return;
      setResults(data);
      setStatus("success");
      if (showedWakeNotice) {
        setBackendRecovered(true);
        recoveredNoticeTimerRef.current = setTimeout(
          () => setBackendRecovered(false),
          6000
        );
      }
    } catch (error) {
      if (controller.signal.aborted || error?.name === "AbortError") return;
      console.error(error);
      setResults({});
      setStatus("error");
    } finally {
      if (searchControllerRef.current === controller) {
        searchControllerRef.current = null;
        clearTimeout(wakeNoticeTimerRef.current);
        setIsBackendWaking(false);
      }
    }
  }, []);

  useEffect(() => {
    const historyQuery = new URLSearchParams(window.location.search).get(
      "search"
    );
    if (historyQuery?.trim()) {
      void runSearch(historyQuery);
    }
  }, [runSearch]);

  function handleSearch(event) {
    event.preventDefault();
    runSearch(query);
  }

  const sources = getSources(results);
  const rankedItems = rankProducts(results, activeSource);

  return (
    <main className="page-shell">
      <ShoppingBackground />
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
      {status === "loading" && (
        <LoadingState isBackendWaking={isBackendWaking} />
      )}
      {status === "error" && <ErrorState />}
      {status === "success" && backendRecovered && (
        <p className="backend-ready-notice" role="status">
          Search service is ready. Your results are below.
        </p>
      )}
      {status === "success" && (
        <ResultsSection
          searchedQuery={searchedQuery}
          rankedItems={rankedItems}
          sources={sources}
          activeSource={activeSource}
          onSourceChange={setActiveSource}
          onReturnHome={handleReturnHome}
          comparisonItems={comparisonItems}
          onToggleComparison={handleToggleComparison}
          onClearComparison={() => setComparisonItems([])}
        />
      )}
    </main>
  );
}
