import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "~/lib/cx";

export type ButtonVariant = "primary" | "ghost" | "danger" | "sidebar";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  danger: "btn-danger",
  sidebar: "btn-sidebar",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: "px-2 py-1 text-xs",
  md: "",
  lg: "px-5 py-2.5",
};

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

export type ButtonProps = SharedProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={cx("btn", VARIANT_CLASS[variant], SIZE_CLASS[size], className)} {...rest}>
      {children}
    </button>
  );
}

export type ButtonLinkProps = SharedProps & {
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">;

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link href={href} className={cx("btn", VARIANT_CLASS[variant], SIZE_CLASS[size], className)} {...rest}>
      {children}
    </Link>
  );
}
