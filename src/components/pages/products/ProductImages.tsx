"use client";

import { useState } from "react";
import { cx } from "~/lib/cx";

export function ProductImages({
  name,
  cover,
  gallery,
}: {
  name: string;
  cover: string | null;
  gallery: string[];
}) {
  const all = [cover, ...gallery].filter((path): path is string => Boolean(path));
  const [active, setActive] = useState(all[0] ?? null);

  if (!active) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral-100 text-3xl opacity-40">
        🛍️
      </div>
    );
  }

  return (
    <div>
      <div className="aspect-[4/3] w-full bg-neutral-100">
        <img
          src={active}
          alt={name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      {all.length > 1 ? (
        <div className="grid grid-cols-4 gap-1 p-1">
          {all.map((path) => (
            <button
              key={path}
              type="button"
              onClick={() => setActive(path)}
              aria-label={`Xem ảnh ${name}`}
              className={cx(
                "aspect-square overflow-hidden rounded-md border transition-opacity",
                path === active
                  ? "border-blue-700 opacity-100"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <img
                src={path}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
