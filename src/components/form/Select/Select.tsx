"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "~/lib/cx";

export type SelectOption = { value: string; label: string };

export type SelectProps = {
  id?: string;
  name?: string;
  options: SelectOption[];
  defaultValue?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

const ICON = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function Select({
  id,
  name,
  options,
  defaultValue = "",
  placeholder = "Chọn…",
  className,
  disabled = false,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const [activeIndex, setActiveIndex] = useState(() => {
    const index = options.findIndex((option) => option.value === defaultValue);
    return index < 0 ? 0 : index;
  });
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Đồng bộ khi form cha bị reset (vd: <Form> xoá dữ liệu sau khi submit thành công).
  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;
    function handleReset() {
      setValue(defaultValue);
      setOpen(false);
    }
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [defaultValue]);

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    setValue(option.value);
    setActiveIndex(index);
    setOpen(false);
  }

  function move(delta: number) {
    setActiveIndex((current) => {
      const next = current + delta;
      if (next < 0) return options.length - 1;
      if (next >= options.length) return 0;
      return next;
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      move(event.key === "ArrowDown" ? 1 : -1);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(activeIndex);
      else setOpen(true);
      return;
    }
    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
    }
  }

  const selected = options.find((option) => option.value === value);

  return (
    <div ref={rootRef} className={cx("relative", className)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleKeyDown}
        className="input flex items-center justify-between gap-2 text-left"
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <svg
          {...ICON}
          className={cx("h-4 w-4 shrink-0 text-neutral-400 transition-transform", open && "rotate-180")}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute top-full left-0 z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-neutral-200 bg-white p-1 shadow-lg shadow-neutral-900/10"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value || "__empty"}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                className={cx(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm transition-colors",
                  index === activeIndex ? "bg-blue-50 text-blue-700" : "text-neutral-700",
                  isSelected && "font-medium",
                )}
              >
                <span className="truncate">{option.label}</span>
                {isSelected ? (
                  <svg {...ICON} className="h-4 w-4 shrink-0 text-blue-600">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      {name ? <input type="hidden" name={name} value={value} /> : null}
    </div>
  );
}
