"use client";

import { useFormContext } from "./context";

export function FieldError({ name }: { name: string }) {
  const { errors } = useFormContext();
  const message = errors[name];
  if (!message) return null;

  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}
