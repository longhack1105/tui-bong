"use client";

import { useActionState } from "react";
import { changePassword } from "~/app/admin/actions";
import { SubmitButton } from "~/components/common/SubmitButton";

export function PasswordForm({ id }: { id: string }) {
  const [state, formAction] = useActionState(changePassword, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />

      <div>
        <label className="label" htmlFor="password">
          Mật khẩu mới
        </label>
        <input id="password" name="password" type="password" className="input" required />
      </div>

      <div>
        <label className="label" htmlFor="confirm">
          Xác nhận mật khẩu
        </label>
        <input id="confirm" name="confirm" type="password" className="input" required />
      </div>

      {state.error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p>
      ) : null}

      <SubmitButton pendingText="Đang cập nhật…">
        Đặt lại mật khẩu
      </SubmitButton>
    </form>
  );
}
