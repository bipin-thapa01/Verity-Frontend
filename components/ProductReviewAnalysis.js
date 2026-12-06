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
  INVALID_PRODUCT_SIGNALS:
    "The product information needed to calculate its score is invalid.",
  REVIEWS_PAGE_LIMIT: "This product has too many review pages to load.",
  GEMINI_RATE_LIMIT:
    "The AI review-analysis quota is temporarily exhausted. Please try again later.",
  AI_NOT_CONFIGURED: "AI review analysis is not configured on the backend yet.",
  GEMINI_TIMEOUT: "Review analysis took too long. Please try again.",
  GEMINI_UPSTREAM_ERROR: "The AI review service failed. Please try again.",
  GEMINI_INVALID_RESPONSE:
    "The AI review service returned an invalid response. Please try again.",
  DARAZ_REVIEWS_FAILED: "Daraz could not provide reviews right now.",
  DARAZ_TIMEOUT: "Daraz took too long to respond.",
};

function getErrorMessage(error) {
  if (ERROR_MESSAGES[error?.code]) return ERROR_MESSAGES[error.code];
  if (error?.status === 400) {
    return "This product link or its product information is invalid.";
  }
  if (error?.status === 422) {
    return "This product has too many review pages to analyze.";
  }
  if (error?.status === 429) {
    return "The AI review-analysis quota is temporarily exhausted. Please try again later.";
  }
  if (error?.status === 502) {
    return "Daraz or the AI review service failed. Please try again.";
  }
  if (error?.status === 503) {
    return "AI review analysis is not configured on the backend yet.";
  }
  if (error?.status === 504) {
    return "Review analysis took too long. Please try again.";
  }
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

function formatReviewCounts(reviewCount, commentCount) {
  const reviews = formatCountLabel(reviewCount, "review", "reviews");
  if (
    !Number.isInteger(commentCount) ||
    commentCount === 0 ||
    commentCount === reviewCount
  ) {
    return reviews;
  }
  return `${reviews} · ${formatCount(commentCount)} with comments`;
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

function formatScore(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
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

function ReviewHighlight({ value, kind }) {
  const highlight =
    typeof value === "string"
      ? { reason: value }
      : value && typeof value === "object" && !Array.isArray(value)
        ? value
        : null;
  if (!highlight) return null;

  const review =
    highlight.comment &&
    typeof highlight.comment === "object" &&
    !Array.isArray(highlight.comment)
      ? highlight.comment
      : {};
  const reason =
    typeof highlight.reason === "string" ? highlight.reason.trim() : "";
  const comment =
    typeof highlight.comment === "string"
      ? highlight.comment.trim()
      : typeof review.comment === "string"
        ? review.comment.trim()
        : "";
  const title = typeof review.title === "string" ? review.title.trim() : "";
  const reviewer = review.isAnonymous
    ? "Anonymous reviewer"
    : typeof review.reviewer === "string"
      ? review.reviewer
      : "";

  if (!reason && !comment && !title) return null;

  return (
    <article className={`review-analysis-highlight review-analysis-highlight-${kind}`}>
      {(title || comment) && (
        <blockquote className="review-analysis-highlight-comment">
          {title && <strong>{title}</strong>}
          {comment && <span>{comment}</span>}
        </blockquote>
      )}
      {(reviewer || review.date || review.rating !== undefined) && (
        <div className="review-analysis-highlight-meta">
          {reviewer && <strong>{reviewer}</strong>}
          {review.date && <span>{review.date}</span>}
          {review.rating !== undefined && review.rating !== null && (
            <span>{formatRating(review.rating)}</span>
          )}
        </div>
      )}
      {reason && (
        <p className="review-analysis-highlight-reason">
          <strong>AI note:</strong> {reason}
        </p>
      )}
    </article>
  );
}

function ReviewHighlightSection({ title, kind, highlights }) {
  if (!Array.isArray(highlights) || highlights.length === 0) return null;

  return (
    <section
      className={`review-analysis-highlight-section review-analysis-highlight-section-${kind}`}
    >
      <h4>{title}</h4>
      <div>
        {highlights.map((highlight, index) => (
          <ReviewHighlight
            key={`${kind}-${index}`}
            value={highlight}
            kind={kind}
          />
        ))}
      </div>
    </section>
  );
}

function AnalysisScores({ data }) {
  const analysis = data.analysis;

  return (
    <section className="review-analysis-score" aria-label="Trust score analysis">
      <div className="review-analysis-score-overview">
        <div className="review-analysis-final-score">
          <span>Trust score</span>
          <strong>{formatScore(data.trustScore)}</strong>
        </div>
        {analysis && (
          <div className="review-analysis-score-breakdown">
            <div className="review-analysis-score-component">
              <span>Initial Score</span>
              <strong>{formatScore(data.scoreBreakdown.productSignals)}</strong>
            </div>
            <div className="review-analysis-score-component">
              <span>Review sentiment</span>
              <strong>
                {formatScore(data.scoreBreakdown.reviewSentiment)}
              </strong>
            </div>
          </div>
        )}
      </div>

      {analysis ? (
        <section className="review-analysis-summary">
          <div className="review-analysis-summary-heading">
            <h3>AI review summary</h3>
            {typeof analysis.confidence === "string" && (
              <span>Confidence: {analysis.confidence}</span>
            )}
          </div>
          {typeof analysis.summary === "string" && analysis.summary.trim() ? (
            <p className="review-analysis-summary-text">{analysis.summary}</p>
          ) : (
            <p className="review-analysis-summary-text">
              No review summary is available.
            </p>
          )}
          {typeof analysis.scoreMeaning === "string" &&
            analysis.scoreMeaning.trim() && (
              <p className="review-analysis-score-meaning">
                {analysis.scoreMeaning}
              </p>
            )}
        </section>
      ) : (
        <p className="review-analysis-no-analysis">
          No written comments to analyze. Score is based on the initial score.
        </p>
      )}

      {analysis && (
        <div className="review-analysis-highlights">
          <ReviewHighlightSection
            title="Positive reviews"
            kind="positive"
            highlights={analysis.positiveHighlights}
          />
          <ReviewHighlightSection
            title="Negative reviews"
            kind="concern"
            highlights={analysis.concernHighlights}
          />
        </div>
      )}
    </section>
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
      const data = await fetchDetailedAnalysis(item, {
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
  }, [item]);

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
          <strong>
            {isLoading ? "Analyzing reviews..." : "Detailed Analysis"}
          </strong>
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
                  <p className="review-analysis-kicker">DETAILED ANALYSIS</p>
                  <h2 id={titleId}>
                    {requestState.data?.productName ||
                      item.name ||
                      "Customer comments"}
                  </h2>
                  {requestState.data && (
                    <p className="review-analysis-counts">
                      {formatReviewCounts(
                        requestState.data.reviewCount,
                        requestState.data.commentCount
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

                {requestState.status === "success" && (
                  <AnalysisScores data={requestState.data} />
                )}

                {requestState.status === "success" &&
                  requestState.data.comments.length > 0 && (
                    <div className="review-analysis-list">
                      <h3 className="review-analysis-list-heading">
                        Customer reviews
                      </h3>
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
