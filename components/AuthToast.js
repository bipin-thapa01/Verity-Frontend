"use client";

import Link from "next/link";

export default function AuthToast({
  title,
  message,
  onClose,
  actionLabel,
  actionHref,
  variant = "info",
}) {
  return (
    <aside
      className={`auth-toast ${variant === "error" ? "auth-toast-error" : ""}`}
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
    >
      <span className="auth-toast-mark" aria-hidden="true">
        !
      </span>
      <div className="auth-toast-content">
        <h2>{title}</h2>
        <p>{message}</p>
        {actionHref && actionLabel && (
          <Link
            className="auth-toast-action"
            href={actionHref}
            onClick={onClose}
          >
            {actionLabel}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <button
        className="auth-toast-close"
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </aside>
  );
}
