"use client";

import { useActionState } from "react";
import { updateAccount } from "~/app/admin/actions";
import { SubmitButton } from "~/components/common/SubmitButton";
import { Select } from "~/components/form/Select";

export function EditAccountForm({
  id,
  name,
  username,
  role,
}: {
  id: string;
  name: string;
  username: string;
  role: string;
}) {
  const [state, formAction] = useActionState(updateAccount, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />

      <div>
        <label className="label" htmlFor="name">
          Tên hiển thị
        </label>
        <input id="name" name="name" defaultValue={name} className="input" required />
      </div>

      <div>
        <label className="label" htmlFor="username">Tên đăng nhập</label>
        <input
          id="username"
          defaultValue={username}
          className="input"
          disabled
        />
        <p className="mt-1 text-xs text-neutral-500">
          Tên đăng nhập không đổi được sau khi tạo. Tạo tài khoản mới nếu cần.
        </p>
      </div>

      <div>
        <label className="label" htmlFor="role">
          Vai trò
        </label>
        <Select
          id="role"
          name="role"
          defaultValue={role}
          options={[
            { value: "STAFF", label: "Nhân viên" },
            { value: "ADMIN", label: "Quản trị" },
          ]}
        />
      </div>

      {state.error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p>
      ) : null}

      <SubmitButton>Lưu thay đổi</SubmitButton>
    </form>
  );
}
