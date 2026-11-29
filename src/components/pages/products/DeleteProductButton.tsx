"use client";

import { useState } from "react";
import { deleteProduct } from "~/app/admin/actions";
import { Button } from "~/components/common/Button";
import { Popup } from "~/components/common/Popup";
import { SubmitButton } from "~/components/common/SubmitButton";

export function DeleteProductButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Xoá
      </Button>
      <Popup
        open={open}
        onClose={() => setOpen(false)}
        title="Xoá sản phẩm"
        description={`“${name}” sẽ bị xoá khỏi kho cùng ảnh đã tải lên.`}
        size="sm"
      >
        <form action={deleteProduct} className="flex justify-end gap-2">
          <input type="hidden" name="id" value={id} />
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Huỷ
          </Button>
          <SubmitButton variant="danger" pendingText="Đang xoá…">Xoá</SubmitButton>
        </form>
      </Popup>
    </>
  );
}
