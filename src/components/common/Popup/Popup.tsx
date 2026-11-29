"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { cx } from "~/lib/cx";

export type PopupSize = "sm" | "md" | "lg";

export type PopupProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: PopupSize;
  className?: string;
};

const SIZE_CLASS: Record<PopupSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

export function Popup({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: PopupProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  // chỉ đóng khi bắt đầu nhấn VÀ nhả chuột đều ở nền tối (tránh kéo từ ô nhập ra ngoài rồi thả)
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const firstField = panelRef.current?.querySelector<HTMLElement>(
      "input:not([type=hidden]), textarea, select",
    );
    (firstField ?? panelRef.current)?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-neutral-900/40 p-4 backdrop-blur-sm sm:items-center"
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onPointerUp={(event) => {
        const shouldClose = event.target === event.currentTarget && pressedBackdrop.current;
        pressedBackdrop.current = false;
        if (shouldClose) onClose();
      }}
      onPointerCancel={() => {
        pressedBackdrop.current = false;
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
        tabIndex={-1}
        ref={panelRef}
        className={cx(
          "popup-panel max-h-[calc(100dvh-2rem)] w-full overflow-y-auto overscroll-contain rounded-xl bg-white shadow-xl shadow-neutral-900/10 outline-none",
          SIZE_CLASS[size],
          className,
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 py-4">
          <div className="min-w-0">
            <h2 id="popup-title" className="text-base font-semibold tracking-tight text-neutral-900">
              {title}
            </h2>
            {description ? <p className="mt-1 text-sm text-neutral-600">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="px-5 py-4">{children}</div>

        {footer ? (
          <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-200 px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
