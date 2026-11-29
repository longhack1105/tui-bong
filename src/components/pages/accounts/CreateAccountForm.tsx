"use client";

import { createAccount } from "~/app/admin/actions";
import { SubmitButton } from "~/components/common/SubmitButton";
import { FieldError, Form } from "~/components/form/Form";
import type { FormErrors } from "~/components/form/Form";
import { Select } from "~/components/form/Select";
import { createAccountSchema } from "~/lib/validation";

function validateCreateAccount(values: Record<string, string>): FormErrors {
  const result = createAccountSchema.safeParse(values);
  if (result.success) return {};

  const errors: FormErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

export function CreateAccountForm({ onSuccess }: { onSuccess?: () => void }) {
  return (
    <Form action={createAccount} validate={validateCreateAccount} onSuccess={onSuccess}>
      <div>
        <label className="label" htmlFor="name">
          Tên hiển thị
        </label>
        <input id="name" name="name" className="input" placeholder="Nguyễn Văn A" />
        <FieldError name="name" />
      </div>

      <div>
        <label className="label" htmlFor="username">
          Tên đăng nhập
        </label>
        <input id="username" name="username" type="text" className="input" placeholder="nhanvien" />
        <FieldError name="username" />
      </div>

      <div>
        <label className="label" htmlFor="password">
          Mật khẩu
        </label>
        <input id="password" name="password" type="password" className="input" />
        <FieldError name="password" />
      </div>

      <div>
        <label className="label" htmlFor="role">
          Vai trò
        </label>
        <Select
          id="role"
          name="role"
          defaultValue="STAFF"
          options={[
            { value: "STAFF", label: "Nhân viên (chỉ xem tổng quan)" },
            { value: "ADMIN", label: "Quản trị (toàn quyền)" },
          ]}
        />
        <FieldError name="role" />
      </div>

      <SubmitButton className="w-full" pendingText="Đang tạo…">
        Tạo tài khoản
      </SubmitButton>
    </Form>
  );
}
