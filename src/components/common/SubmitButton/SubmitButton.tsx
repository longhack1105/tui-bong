"use client";

import { useFormStatus } from "react-dom";
import { Button } from "~/components/common/Button";
import type { ButtonSize, ButtonVariant } from "~/components/common/Button";

export function SubmitButton({
  children,
  variant = "primary",
  size = "md",
  className,
  pendingText = "Đang xử lý…",
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}
