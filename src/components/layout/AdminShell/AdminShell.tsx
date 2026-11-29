import Link from "next/link";
import { logout } from "~/app/admin/actions";
import type { CurrentUser } from "~/lib/auth";
import { RoleBadge } from "~/components/common/Badge";
import { AdminNav } from "~/components/layout/AdminNav";
import { Button } from "~/components/common/Button";

export function AdminShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-slate-900 text-slate-300 lg:flex lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
          <Link href="/admin" className="text-base font-semibold text-white">
            🛍️ Túi Bóng
          </Link>
          <Link href="/product" className="rounded-md px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-white">
            Xem shop
          </Link>
        </div>

        <div className="py-3">
          <p className="px-4 pb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Quản lý
          </p>
          <AdminNav role={user.role} />
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-300 ring-1 ring-blue-400/25">
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-400">{user.username}</p>
            </div>
            <RoleBadge role={user.role} />
          </div>
          <form action={logout} className="mt-3">
            <Button type="submit" variant="sidebar" className="w-full text-xs">
              Đăng xuất
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex-1">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
