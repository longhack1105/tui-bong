"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { cx } from "~/lib/cx";
import type { ActionState } from "~/lib/types";
import { FormContext } from "./context";
import type { FormErrors } from "./context";

export type FormProps = {
  /** Server action dạng (prevState, formData) => ActionState. */
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  /** Validate phía client trước khi gửi. Trả {} nếu hợp lệ. */
  validate?: (values: Record<string, string>) => FormErrors;
  onSuccess?: (state: ActionState) => void;
  /** Tự xoá dữ liệu + lỗi sau khi action trả success. Mặc định true. */
  resetOnSuccess?: boolean;
  className?: string;
  children: ReactNode;
};

function readValues(form: HTMLFormElement) {
  const values: Record<string, string> = {};
  new FormData(form).forEach((value, key) => {
    values[key] = typeof value === "string" ? value : "";
  });
  return values;
}

export function Form({
  action,
  validate,
  onSuccess,
  resetOnSuccess = true,
  className,
  children,
}: FormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [state, formAction, pending] = useActionState(action, {});
  const handledSuccess = useRef(false);

  // Action trả success: xoá form (tuỳ chọn) và báo cho nơi gọi (vd: đóng popup).
  useEffect(() => {
    if (!state.success) {
      handledSuccess.current = false;
      return;
    }
    if (handledSuccess.current) return;
    handledSuccess.current = true;
    if (resetOnSuccess) {
      formRef.current?.reset();
      setValues({});
      setErrors({});
    }
    onSuccess?.(state);
  }, [state, resetOnSuccess, onSuccess]);

  function clear() {
    formRef.current?.reset();
    setValues({});
    setErrors({});
  }

  function handleChange(event: FormEvent<HTMLFormElement>) {
    setValues(readValues(event.currentTarget));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!validate) return;

    const form = event.currentTarget;
    const nextErrors = validate(readValues(form));
    setErrors(nextErrors);

    const invalidFields = Object.keys(nextErrors).filter((key) => nextErrors[key]);
    if (invalidFields.length === 0) return;

    // Chặn action của form, đưa focus về field sai đầu tiên.
    event.preventDefault();
    form.querySelector<HTMLElement>(`[name="${invalidFields[0]}"]`)?.focus();
  }

  return (
    <FormContext.Provider value={{ values, errors, actionState: state, pending, clear }}>
      <form
        ref={formRef}
        action={formAction}
        noValidate
        className={cx("space-y-4", className)}
        onChange={handleChange}
        onSubmit={handleSubmit}
      >
        {state.error ? (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </p>
        ) : null}
        {children}
      </form>
    </FormContext.Provider>
  );
}
