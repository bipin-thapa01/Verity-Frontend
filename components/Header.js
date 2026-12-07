"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import AuthToast from "@/components/AuthToast";

function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Header({ onHomeClick }) {
  const { user, ready, authNotice, clearAuthNotice, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Could not sign out."
      );
    }
  }

  return (
    <>
      <nav className="topbar" aria-label="Main navigation">
        <Link
          className="brand"
          href="/"
          aria-label="Verisk home"
          onClick={onHomeClick}
        >
          <LogoMark />
          <span>verisk</span>
        </Link>
        <div className="nav-actions">
          {!ready ? (
            <span className="nav-loading">Checking session</span>
          ) : user ? (
            <>
              <details className="nav-profile-menu">
                <summary
                  className="nav-user nav-profile-summary"
                  title={user.email}
                  aria-label={`Open profile menu for ${user.user_metadata?.name || user.email}`}
                >
                  <span className="user-avatar">
                    {(user.user_metadata?.name || user.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                  <span className="nav-user-name">
                    {user.user_metadata?.name || user.email}
                  </span>
                  <span className="nav-profile-chevron" aria-hidden="true">
                    ▾
                  </span>
                </summary>
                <div className="nav-profile-dropdown">
                  <Link href="/settings">Settings</Link>
                  <Link href="/history">Search history</Link>
                </div>
              </details>
              <button
                className="nav-button nav-button-muted"
                type="button"
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link className="nav-link" href="/login">
                Log in
              </Link>
              <Link className="nav-button" href="/signup">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
      {(authNotice || logoutError) && (
        <AuthToast
          title={logoutError ? "Sign out issue" : "Session check failed"}
          message={logoutError || authNotice}
          variant="error"
          onClose={() => {
            setLogoutError("");
            clearAuthNotice();
          }}
        />
      )}
    </>
  );
}
