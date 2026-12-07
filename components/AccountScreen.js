"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import ShoppingBackground from "@/components/ShoppingBackground";
import { useAuth } from "@/components/AuthProvider";
import {
  fetchCurrentAccount,
  fetchSearchHistory,
  updateAccountName as saveAccountName,
  updateAccountPassword as saveAccountPassword,
} from "@/lib/account-api";

function getDisplayName(user) {
  const name = user?.user_metadata?.name;
  return typeof name === "string" ? name : "";
}

function getRequestError(error) {
  if (error?.name === "TypeError") {
    return "Could not connect to the account service. Check your connection and try again.";
  }
  return error instanceof Error ? error.message : "The request could not be completed.";
}

function formatHistoryTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function AccountScreen({ section = "settings" }) {
  const router = useRouter();
  const { updateUser, clearUser } = useAuth();
  const isHistorySection = section === "history";
  const sectionPath = isHistorySection ? "/history" : "/settings";
  const redirectingRef = useRef(false);
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileLoadError, setProfileLoadError] = useState("");
  const [nameError, setNameError] = useState("");
  const [nameSuccess, setNameSuccess] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyPagination, setHistoryPagination] = useState(null);
  const [historyStatus, setHistoryStatus] = useState("loading");
  const [historyError, setHistoryError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const redirectToSignIn = useCallback(() => {
    if (redirectingRef.current) return;
    redirectingRef.current = true;
    clearUser();
    router.replace(`/login?redirectTo=${encodeURIComponent(sectionPath)}`);
  }, [clearUser, router, sectionPath]);

  const handleUnauthorized = useCallback(
    (error) => {
      if (error?.status !== 401) return false;
      redirectToSignIn();
      return true;
    },
    [redirectToSignIn]
  );

  const loadProfile = useCallback(
    async (signal) => {
      setProfileLoading(true);
      setProfileLoadError("");
      try {
        const user = await fetchCurrentAccount({ signal });
        if (signal?.aborted) return;
        setProfile(user);
        setName(getDisplayName(user));
        updateUser(user);
      } catch (error) {
        if (signal?.aborted) return;
        if (!handleUnauthorized(error)) {
          setProfileLoadError(getRequestError(error));
        }
      } finally {
        if (!signal?.aborted) setProfileLoading(false);
      }
    },
    [handleUnauthorized, updateUser]
  );

  const loadHistoryPage = useCallback(
    async ({ limit = 20, offset = 0, append = false, signal } = {}) => {
      if (append) {
        setIsLoadingMore(true);
        setLoadMoreError("");
      } else {
        setHistoryStatus("loading");
        setHistoryError("");
      }

      try {
        const result = await fetchSearchHistory({ limit, offset, signal });
        if (signal?.aborted) return;
        setHistory((current) =>
          append ? [...current, ...result.history] : result.history
        );
        setHistoryPagination(result.pagination);
        setHistoryStatus("ready");
      } catch (error) {
        if (signal?.aborted) return;
        if (handleUnauthorized(error)) return;
        if (append) {
          setLoadMoreError(getRequestError(error));
        } else {
          setHistoryStatus("error");
          setHistoryError(getRequestError(error));
        }
      } finally {
        if (append && !signal?.aborted) setIsLoadingMore(false);
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return;
      if (isHistorySection) {
        loadHistoryPage({ signal: controller.signal });
      } else {
        loadProfile(controller.signal);
      }
    });
    return () => controller.abort();
  }, [isHistorySection, loadHistoryPage, loadProfile]);

  function applyUpdatedUser(user) {
    setProfile(user);
    setName(getDisplayName(user));
    updateUser(user);
  }

  async function handleNameSubmit(event) {
    event.preventDefault();
    setNameError("");
    setNameSuccess("");
    const updatedName = name.trim();
    if (!updatedName) {
      setNameError("Enter a display name.");
      return;
    }

    setIsSavingName(true);
    try {
      const result = await saveAccountName(updatedName);
      applyUpdatedUser(result.user);
      setNameSuccess(result.message || "Display name updated successfully.");
    } catch (error) {
      if (!handleUnauthorized(error)) setNameError(getRequestError(error));
    } finally {
      setIsSavingName(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    if (newPassword !== confirmPassword) {
      setPasswordError("The passwords do not match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      const result = await saveAccountPassword(newPassword);
      applyUpdatedUser(result.user);
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(result.message || "Password updated successfully.");
    } catch (error) {
      if (!handleUnauthorized(error)) setPasswordError(getRequestError(error));
    } finally {
      setIsSavingPassword(false);
    }
  }

  function loadMoreHistory() {
    if (!historyPagination?.hasMore || isLoadingMore) return;
    void loadHistoryPage({
      limit: historyPagination.limit,
      offset: historyPagination.offset + historyPagination.limit,
      append: true,
    });
  }

  return (
    <main className="page-shell account-page">
      <ShoppingBackground />
      <Header />
      <section className="account-layout">
        <header className="account-page-heading">
          <div>
            <p className="account-kicker">
              {isHistorySection ? "Your activity" : "Your profile"}
            </p>
            <h1>{isHistorySection ? "Search history" : "Settings"}</h1>
            <p>
              {isHistorySection
                ? "Review the products you have searched for."
                : "Update your display name or change your password."}
            </p>
          </div>
        </header>

        <div className="account-grid account-grid-single">
          {!isHistorySection && (
            <section className="account-card" aria-labelledby="profile-heading">
              <div className="account-card-heading">
                <div>
                  <p>Personal details</p>
                  <h2 id="profile-heading">Profile</h2>
                </div>
              </div>

              {profileLoading ? (
                <p className="account-state" role="status">
                  Loading your profile...
                </p>
              ) : profileLoadError ? (
                <div className="account-state account-state-error" role="alert">
                  <p>{profileLoadError}</p>
                  <button
                    className="account-secondary-button"
                    type="button"
                    onClick={() => loadProfile()}
                  >
                    Retry
                  </button>
                </div>
              ) : profile ? (
                <>
                  <form className="account-form" onSubmit={handleNameSubmit}>
                    <label>
                      <span>Email address</span>
                      <input
                        type="email"
                        value={profile.email || ""}
                        readOnly
                        aria-readonly="true"
                        placeholder="Email unavailable"
                      />
                    </label>
                    <label>
                      <span>Display name</span>
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          setNameError("");
                          setNameSuccess("");
                        }}
                        aria-invalid={Boolean(nameError)}
                        aria-describedby={
                          nameError ? "account-name-error" : undefined
                        }
                        required
                      />
                    </label>
                    {nameError && (
                      <p
                        className="account-form-error"
                        id="account-name-error"
                        role="alert"
                      >
                        {nameError}
                      </p>
                    )}
                    {nameSuccess && (
                      <p className="account-form-success" role="status">
                        {nameSuccess}
                      </p>
                    )}
                    <button
                      className="account-primary-button"
                      type="submit"
                      disabled={isSavingName}
                    >
                      {isSavingName ? "Saving..." : "Save name"}
                    </button>
                  </form>

                  <div className="account-divider" />

                  <form
                    className="account-form"
                    onSubmit={handlePasswordSubmit}
                  >
                    <div className="account-card-subheading">
                      <h3>Change password</h3>
                      <p>Choose a new password for your account.</p>
                    </div>
                    <label>
                      <span>New password</span>
                      <input
                        type="password"
                        name="new-password"
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(event) => {
                          setNewPassword(event.target.value);
                          setPasswordError("");
                          setPasswordSuccess("");
                        }}
                        required
                      />
                    </label>
                    <label>
                      <span>Confirm new password</span>
                      <input
                        type="password"
                        name="confirm-password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          setPasswordError("");
                          setPasswordSuccess("");
                        }}
                        required
                      />
                    </label>
                    {passwordError && (
                      <p className="account-form-error" role="alert">
                        {passwordError}
                      </p>
                    )}
                    {passwordSuccess && (
                      <p className="account-form-success" role="status">
                        {passwordSuccess}
                      </p>
                    )}
                    <button
                      className="account-primary-button"
                      type="submit"
                      disabled={isSavingPassword}
                    >
                      {isSavingPassword ? "Updating..." : "Update password"}
                    </button>
                  </form>
                </>
              ) : null}
            </section>
          )}

          {isHistorySection && (
            <section className="account-card" aria-labelledby="history-heading">
              <div className="account-card-heading">
                <div>
                  <p>Your activity</p>
                  <h2 id="history-heading">Search history</h2>
                </div>
                {history.length > 0 && (
                  <span className="account-history-count">
                    {history.length}{" "}
                    {history.length === 1 ? "search" : "searches"}
                  </span>
                )}
              </div>

              {historyStatus === "loading" ? (
                <p className="account-state" role="status">
                  Loading search history...
                </p>
              ) : historyStatus === "error" ? (
                <div className="account-state account-state-error" role="alert">
                  <p>{historyError}</p>
                  <button
                    className="account-secondary-button"
                    type="button"
                    onClick={() => loadHistoryPage()}
                  >
                    Retry
                  </button>
                </div>
              ) : history.length === 0 ? (
                <div className="history-empty-state" role="status">
                  <span className="history-empty-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <circle cx="10.8" cy="10.8" r="6.8" />
                      <path d="m16 16 4.5 4.5" />
                    </svg>
                  </span>
                  <h3>No searches yet</h3>
                  <p>Your recent product searches will show up here.</p>
                  <Link className="history-empty-link" href="/">
                    Start searching <span aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="search-history-list">
                    {history.map((record, index) => (
                      <li
                        key={
                          record.id ??
                          `${record.created_at}-${record.key}-${index}`
                        }
                      >
                        <Link
                          className="search-history-link"
                          href={`/?search=${encodeURIComponent(record.key)}`}
                          aria-label={`Search again for ${record.key}`}
                        >
                          <span
                            className="search-history-icon"
                            aria-hidden="true"
                          >
                            <svg viewBox="0 0 24 24">
                              <circle cx="10.8" cy="10.8" r="6.8" />
                              <path d="m16 16 4.5 4.5" />
                            </svg>
                          </span>
                          <span className="search-history-copy">
                            <span className="search-history-label">
                              Recent search
                            </span>
                            <strong>{record.key}</strong>
                            <time dateTime={record.created_at}>
                              {formatHistoryTimestamp(record.created_at)}
                            </time>
                          </span>
                          <span className="search-history-action">
                            Search again <span aria-hidden="true">→</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {loadMoreError && (
                    <p className="account-form-error" role="alert">
                      {loadMoreError}
                    </p>
                  )}
                  {historyPagination?.hasMore && (
                    <button
                      className="account-secondary-button account-load-more"
                      type="button"
                      onClick={loadMoreHistory}
                      disabled={isLoadingMore}
                    >
                      {isLoadingMore
                        ? "Loading more..."
                        : loadMoreError
                          ? "Retry loading more"
                          : "Load more"}
                    </button>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
