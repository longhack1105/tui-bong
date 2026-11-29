"use client";

import { useState } from "react";
import { Button } from "~/components/common/Button";
import { Popup } from "~/components/common/Popup";
import { CreateAccountForm } from "./CreateAccountForm";

export function CreateAccountPopup({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Tạo tài khoản</Button>
      <Popup
        open={open}
        onClose={() => setOpen(false)}
        title="Tạo tài khoản"
        description="Tài khoản dùng để đăng nhập trang quản trị, có hiệu lực ngay."
      >
        <CreateAccountForm onSuccess={() => setOpen(false)} />
      </Popup>
    </>
  );
}
