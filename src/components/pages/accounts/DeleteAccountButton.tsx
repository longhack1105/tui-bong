"use client";

import { deleteAccount } from "~/app/admin/actions";
import { Button } from "~/components/common/Button";

export function DeleteAccountButton({ id }: { id: string }) {
  return (
    <form
      action={deleteAccount}
      onSubmit={(event) => {
        if (!window.confirm("Xoá vĩnh viễn tài khoản này?")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="danger">
        Xoá tài khoản
      </Button>
    </form>
  );
}
