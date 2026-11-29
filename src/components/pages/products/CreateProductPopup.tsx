"use client";

import { useState } from "react";
import { Button } from "~/components/common/Button";
import { Popup } from "~/components/common/Popup";
import { ProductForm } from "./ProductForm";

export function CreateProductPopup({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Thêm sản phẩm</Button>
      <Popup
        open={open}
        onClose={() => setOpen(false)}
        title="Thêm sản phẩm"
        description="Ghi thông tin hàng đang có trong kho."
        size="lg"
      >
        <ProductForm onSuccess={() => setOpen(false)} />
      </Popup>
    </>
  );
}
