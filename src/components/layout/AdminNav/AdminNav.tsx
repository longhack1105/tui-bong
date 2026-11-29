"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavItem = {
  href: string;
  label: string;
  adminOnly: boolean;
  icon: ReactNode;
};

const iconProps = {
  className: "h-4 w-4 shrink-0",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const items: NavItem[] = [
  {
    href: "/admin",
    label: "Tổng quan",
    adminOnly: false,
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="3" width="7" height="7" rx="1.6" />
        <rect x="14" y="3" width="7" height="7" rx="1.6" />
        <rect x="3" y="14" width="7" height="7" rx="1.6" />
        <rect x="14" y="14" width="7" height="7" rx="1.6" />
      </svg>
    ),
  },
  {
    href: "/admin/products",
    label: "Kho hàng",
    adminOnly: true,
    icon: (
      <svg {...iconProps}>
        <path d="M3.5 7.5l8.5-4 8.5 4-8.5 4-8.5-4Z" />
        <path d="M3.5 7.5v9l8.5 4 8.5-4v-9" />
        <path d="M12 11.5v9" />
      </svg>
    ),
  },
  {
    href: "/admin/accounts",
    label: "Tài khoản",
    adminOnly: true,
    icon: (
      <svg {...iconProps}>
        <path d="M16 19v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V19" />
        <circle cx="9" cy="7.5" r="3.5" />
        <path d="M17 11l2 2 3.5-3.5" />
      </svg>
    ),
  },
  {
    href: "/admin/sessions",
    label: "Phiên đăng nhập",
    adminOnly: true,
    icon: (
      <svg {...iconProps}>
        <rect x="2.5" y="4" width="19" height="12.5" rx="2" />
        <path d="M8.5 20.5h7M12 16.5v4" />
      </svg>
    ),
  },
];

export function AdminNav({ role }: { role: string }) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible">
      {items
        .filter((item) => !item.adminOnly || role === "ADMIN")
        .map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                active
                  ? "bg-white/[0.07] font-medium text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
              ].join(" ")}
            >
              <span
                className={
                  active
                    ? "text-blue-400"
                    : "text-slate-500 transition-colors group-hover:text-slate-300"
                }
              >
                {item.icon}
              </span>
              {item.label}
              {active ? (
                <>
                  <svg
                    className="ml-auto h-4 w-4 text-blue-400/70"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                  <span className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-blue-500" />
                </>
              ) : null}
            </Link>
          );
        })}
    </nav>
  );
}
