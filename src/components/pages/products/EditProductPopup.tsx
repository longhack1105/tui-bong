"use client";

import { useState } from "react";
import { Button } from "~/components/common/Button";
import { Popup } from "~/components/common/Popup";
import { ProductForm } from "./ProductForm";
import type { ProductValues } from "./ProductForm";

export function EditProductPopup({ product }: { product: ProductValues }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        Sửa
      </Button>
      <Popup
        open={open}
        onClose={() => setOpen(false)}
        title="Sửa sản phẩm"
        description={product.name}
        size="lg"
      >
        <ProductForm product={product} onSuccess={() => setOpen(false)} />
      </Popup>
    </>
  );
}
