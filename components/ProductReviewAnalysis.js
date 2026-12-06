"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { StarIcon } from "@/components/icons";
import ImageLightbox from "@/components/ImageLightbox";
import { fetchDetailedAnalysis } from "@/lib/search";
import { getProductUrl } from "@/lib/product-url";

const ERROR_MESSAGES = {
  INVALID_ITEM_URL: "This product link is not a valid Daraz Nepal product page.",
  REVIEWS_PAGE_LIMIT: "This product has too many review pages to load.",
  DARAZ_REVIEWS_FAILED: "Daraz could not provide reviews right now.",
  DARAZ_TIMEOUT: "Daraz took too long to respond.",
};

function getErrorMessage(error) {
  if (ERROR_MESSAGES[error?.code]) return ERROR_MESSAGES[error.code];
  if (error?.status >= 500) {
    return "The review service is temporarily unavailable.";
  }
  if (error?.name === "TypeError") {
    return "Could not connect to the review service. Check your connection and try again.";
  }
  return error?.message || "Could not load reviews right now.";
}

function formatCount(value) {
  return Number.isInteger(value) ? value.toLocaleString() : "—";
}

function formatCountLabel(value, singular, plural) {
  return `${formatCount(value)} ${value === 1 ? singular : plural}`;
}

function formatRating(value) {
  if (value === null || value === undefined || value === "") {
    return "Rating not provided";
  }

  const rating = Number(value);
  return Number.isFinite(rating)
    ? `${rating.toFixed(1)} / 5`
    : "Rating not provided";
}

function ReviewCard({ review }) {
  const reviewer = review.isAnonymous
    ? "Anonymous reviewer"
    : review.reviewer || "Reviewer";
  const images = Array.isArray(review.images)
    ? review.images
        .map((image) => getProductUrl(image))
        .filter(Boolean)
    : [];
  const comment =
    typeof review.comment === "string" ? review.comment.trim() : "";
  const title = typeof review.title === "string" ? review.title.trim() : "";

  return (
    <article className="review-analysis-card">
      <header className="review-analysis-card-header">
        <div className="review-analysis-reviewer">
          <strong>{reviewer}</strong>
          {review.date && <span>{review.date}</span>}
        </div>
        <span className="review-analysis-rating">
          <StarIcon />
          {formatRating(review.rating)}
        </span>
      </header>
      {title && <h3>{title}</h3>}
      {comment ? (
        <p className="review-analysis-comment">{comment}</p>
      ) : (
        <p className="review-analysis-comment review-analysis-no-comment">
          This review has no written comment.
        </p>
      )}
      {images.length > 0 && (
        <div className="review-analysis-images" aria-label="Review photos">
          {images.map((image, imageIndex) => (
            <ImageLightbox
              key={`${image}-${imageIndex}`}
              className="review-analysis-image-button"
              src={image}
              alt={`Photo ${imageIndex + 1} from ${reviewer}'s review`}
            >
              <Image
                src={image}
                alt=""
                width={128}
                height={128}
                unoptimized
              />
            </ImageLightbox>
          ))}
        </div>
      )}
    </article>
  );
}

export default function ProductReviewAnalysis({ item }) {
  const [isOpen, setIsOpen] = useState(false);
  const [requestState, setRequestState] = useState({ status: "idle" });
  const requestRef = useRef(null);
  const triggerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const panelRef = useRef(null);
  const focusAfterRequestRef = useRef(false);
  const titleId = useId();
  const isLoading = requestState.status === "loading";
  const portalRoot = typeof document === "undefined" ? null : document.body;

  const loadAnalysis = useCallback(async () => {
    if (requestRef.current) return;

    const controller = new AbortController();
    requestRef.current = controller;
    setRequestState({ status: "loading" });

    try {
      const data = await fetchDetailedAnalysis(item.itemUrl, {
        signal: controller.signal,
      });
      setRequestState({ status: "success", data });
    } catch (error) {
      if (error?.name !== "AbortError") {
        setRequestState({ status: "error", error });
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        if (focusAfterRequestRef.current) {
          focusAfterRequestRef.current = false;
          requestAnimationFrame(() => triggerRef.current?.focus());
        }
      }
    }
  }, [item.itemUrl]);

  const closeAnalysis = useCallback(() => setIsOpen(false), []);

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const triggerElement = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (!document.querySelector(".image-lightbox-backdrop")) {
          closeAnalysis();
        }
        return;
      }

      if (event.key !== "Tab") return;
      const focusableElements = panelRef.current?.querySelectorAll(
        'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      requestAnimationFrame(() => {
        if (triggerElement?.disabled) {
          focusAfterRequestRef.current = true;
        } else {
          triggerElement?.focus();
        }
      });
    };
  }, [closeAnalysis, isOpen]);

  function handleOpen() {
    setIsOpen(true);
    if (requestState.status === "idle") void loadAnalysis();
  }

  return (
    <>
      <button
        ref={triggerRef}
        className="review-analysis-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-busy={isLoading}
        disabled={isLoading}
        onClick={handleOpen}
      >
        <span className="review-analysis-trigger-copy">
          <strong>{isLoading ? "Loading comments..." : "View comments"}</strong>
          <span>Daraz customer reviews</span>
        </span>
        <span className="review-analysis-trigger-icon" aria-hidden="true">
          {isLoading ? <span className="review-analysis-spinner" /> : "↗"}
        </span>
      </button>

      {isOpen &&
        portalRoot &&
        createPortal(
          <div
            className="review-analysis-backdrop"
            role="presentation"
            onClick={(event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget) closeAnalysis();
            }}
          >
            <section
              className="review-analysis-dialog"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <header className="review-analysis-header">
                <div>
                  <p className="review-analysis-kicker">DARAZ CUSTOMER REVIEWS</p>
                  <h2 id={titleId}>
                    {requestState.data?.productName ||
                      item.name ||
                    "Customer comments"}
                  </h2>
                  {requestState.data && (
                    <p className="review-analysis-counts">
                      {formatCountLabel(
                        requestState.data.reviewCount,
                        "total review",
                        "total reviews"
                      )}
                      {" · "}
                      {formatCountLabel(
                        requestState.data.commentCount,
                        "written comment",
                        "written comments"
                      )}
                    </p>
                  )}
                </div>
                <button
                  ref={closeButtonRef}
                  className="review-analysis-close"
                  type="button"
                  aria-label="Close comments"
                  onClick={closeAnalysis}
                >
                  ×
                </button>
              </header>

              <div className="review-analysis-content">
                {requestState.status === "loading" && (
                  <div className="review-analysis-loading" role="status">
                    <span className="review-analysis-spinner" />
                    <strong>Loading customer reviews</strong>
                    <p>This may take a moment while Daraz responds.</p>
                  </div>
                )}

                {requestState.status === "error" && (
                  <div className="review-analysis-error" role="alert">
                    <span aria-hidden="true">!</span>
                    <div>
                      <h3>Reviews could not be loaded</h3>
                      <p>{getErrorMessage(requestState.error)}</p>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void loadAnalysis()}
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                )}

                {requestState.status === "success" &&
                  requestState.data.comments.length === 0 && (
                    <div className="review-analysis-empty">
                      <span aria-hidden="true">✓</span>
                      <h3>No written reviews yet</h3>
                      <p>
                        Daraz reports{" "}
                        {formatCountLabel(
                          requestState.data.reviewCount,
                          "review",
                          "reviews"
                        )}{" "}
                        for this product, but none include a written comment.
                      </p>
                    </div>
                  )}

                {requestState.status === "success" &&
                  requestState.data.comments.length > 0 && (
                    <div className="review-analysis-list">
                      {requestState.data.comments.map((review, index) => {
                        const reviewDetails =
                          review && typeof review === "object" ? review : {};
                        return (
                          <ReviewCard
                            key={`${reviewDetails.date || "review"}-${reviewDetails.reviewer || "customer"}-${index}`}
                            review={reviewDetails}
                          />
                        );
                      })}
                    </div>
                  )}
              </div>
            </section>
          </div>,
          portalRoot
        )}
    </>
  );
}
