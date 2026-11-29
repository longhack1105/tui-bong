"use client";

import { createContext, useContext } from "react";
import type { ActionState } from "~/lib/types";

/** Lỗi theo từng field, key là tên input (`name`). */
export type FormErrors = Record<string, string>;

export type FormContextValue = {
  /** Giá trị hiện tại của form, cập nhật mỗi khi người dùng nhập. */
  values: Record<string, string>;
  errors: FormErrors;
  actionState: ActionState;
  pending: boolean;
  /** Xoá dữ liệu + lỗi, đưa form về trạng thái ban đầu. */
  clear: () => void;
};

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext() {
  const context = useContext(FormContext);
  if (!context) throw new Error("useFormContext phải được dùng bên trong <Form>.");
  return context;
}
