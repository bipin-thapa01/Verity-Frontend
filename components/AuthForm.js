"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import AuthToast from "@/components/AuthToast";
import Header from "@/components/Header";

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const pathname = usePathname();
  const { ready, login, signup } = useAuth();
  const requestId = useRef(0);
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");
  const [formState, setFormState] = useState({
    pathname: null,
    isSubmitting: false,
    error: "",
    confirmationRequired: false,
  });
  const isSubmitting =
    formState.pathname === pathname && formState.isSubmitting;
  const error = formState.pathname === pathname ? formState.error : "";
  const confirmationRequired =
    formState.pathname === pathname && formState.confirmationRequired;

  useEffect(() => {
    requestId.current += 1;
  }, [pathname]);

  async function handleSubmit(event) {
    event.preventDefault();
    const currentRequestId = ++requestId.current;
    setFormState({
      pathname,
      isSubmitting: true,
      error: "",
      confirmationRequired: false,
    });

    try {
      if (isSignup) {
        const result = await signup(name.trim(), mail.trim(), password);
        if (
          currentRequestId !== requestId.current ||
          window.location.pathname !== pathname
        ) {
          return;
        }
        if (!result.authenticated) {
          setFormState({
            pathname,
            isSubmitting: false,
            error: "",
            confirmationRequired: true,
          });
          return;
        }
      } else {
        await login(mail.trim(), password);
        if (
          currentRequestId !== requestId.current ||
          window.location.pathname !== pathname
        ) {
          return;
        }
      }

      const redirectTo = new URLSearchParams(window.location.search).get(
        "redirectTo"
      );
      const destination =
        redirectTo?.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : "/";
      router.replace(destination);
      router.refresh();
    } catch (requestError) {
      if (
        currentRequestId !== requestId.current ||
        window.location.pathname !== pathname
      ) {
        return;
      }
      setFormState({
        pathname,
        isSubmitting: false,
        error:
          requestError instanceof Error
            ? requestError.message
            : "Something went wrong. Please try again.",
        confirmationRequired: false,
      });
    } finally {
      if (currentRequestId === requestId.current) {
        setFormState((current) =>
          current.pathname === pathname
            ? { ...current, isSubmitting: false }
            : current
        );
      }
    }
  }

  return (
    <main className="page-shell auth-page">
      <Header />
      <section className="auth-layout">
        <div className="auth-intro">
          <span className="eyebrow">VERISK ACCOUNT</span>
          <h1>{isSignup ? "A better way to buy starts here." : "Welcome back."}</h1>
          <p>
            {isSignup
              ? "Save time comparing. Find products you can feel good about."
              : "Sign in to pick up where you left off."}
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-card-heading">
            <div>
              <span className="auth-card-kicker">
                {isSignup ? "GET STARTED" : "YOUR ACCOUNT"}
              </span>
              <h2>{isSignup ? "Create your account" : "Log in"}</h2>
            </div>
            <span className="auth-card-icon" aria-hidden="true">
              {isSignup ? "+" : "→"}
            </span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <label>
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                />
              </label>
            )}
            <label>
              <span>Email address</span>
              <input
                type="email"
                name="mail"
                autoComplete="email"
                value={mail}
                onChange={(event) => setMail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
              />
            </label>
            <button
              className="auth-submit"
              type="submit"
              disabled={!ready || isSubmitting}
            >
              {isSubmitting
                ? isSignup
                  ? "Creating account..."
                  : "Logging in..."
                : isSignup
                  ? "Create account"
                  : "Log in"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Verisk?"}{" "}
            <Link href={isSignup ? "/login" : "/signup"}>
              {isSignup ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>

      {error && (
        <AuthToast
          title={isSignup ? "Could not create account" : "Could not log in"}
          message={error}
          variant="error"
          onClose={() =>
            setFormState((current) => ({ ...current, error: "" }))
          }
        />
      )}
      {confirmationRequired && (
        <AuthToast
          title="Check your email"
          message="Your account was created. Confirm your email, then log in to continue."
          actionLabel="Go to log in"
          actionHref="/login"
          onClose={() =>
            setFormState((current) => ({
              ...current,
              confirmationRequired: false,
            }))
          }
        />
      )}
    </main>
  );
}
