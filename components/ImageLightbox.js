"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";

export default function ImageLightbox({ src, alt, className = "", children }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const portalRoot = typeof document === "undefined" ? null : document.body;

  useEffect(() => {
    if (!isOpen) return undefined;

    const triggerElement = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      } else if (event.key === "Tab") {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      requestAnimationFrame(() => triggerElement?.focus());
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        className={`image-lightbox-trigger ${className}`}
        type="button"
        aria-label={`Open full-screen image: ${alt}`}
        onClick={() => setIsOpen(true)}
      >
        {children}
        <span className="image-lightbox-expand" aria-hidden="true">
          +
        </span>
      </button>

      {isOpen &&
        portalRoot &&
        createPortal(
          <div
            className="image-lightbox-backdrop"
            role="presentation"
            onClick={(event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <section
              className="image-lightbox-dialog"
              role="dialog"
              aria-modal="true"
              aria-label={`Full-screen image: ${alt}`}
            >
              <button
                ref={closeButtonRef}
                className="image-lightbox-close"
                type="button"
                aria-label="Close full-screen image"
                onClick={() => setIsOpen(false)}
              >
                ×
              </button>
              <Image
                className="image-lightbox-image"
                src={src}
                alt={alt}
                fill
                sizes="100vw"
                unoptimized
              />
            </section>
          </div>,
          portalRoot
        )}
    </>
  );
}
