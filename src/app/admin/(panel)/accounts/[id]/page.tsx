import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "~/lib/db";
import { requireAdmin } from "~/lib/auth";
import { formatDateTime } from "~/lib/format";
import { RoleBadge, StatusBadge } from "~/components/common/Badge";
import { revokeSession, toggleActive } from "~/app/admin/actions";
import { EditAccountForm } from "~/components/pages/accounts/EditAccountForm";
import { PasswordForm } from "~/components/pages/accounts/PasswordForm";
import { DeleteAccountButton } from "~/components/pages/accounts/DeleteAccountButton";
import { Button } from "~/components/common/Button";

export default async function AccountDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const target = await db.user.findUnique({ where: { id } });
  if (!target) notFound();

  const [sessions, activeAdmins] = await Promise.all([
    db.session.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.user.count({ where: { role: "ADMIN", isActive: true } }),
  ]);

  const isSelf = target.id === admin.id;
  const isLastAdmin = target.role === "ADMIN" && target.isActive && activeAdmins <= 1;
  const canToggle = !isSelf && !isLastAdmin;
  const now = Date.now();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/accounts" className="text-sm text-neutral-500 hover:text-neutral-900">
            ← Danh sách tài khoản
          </Link>
          <h1 className="mt-2 text-xl font-semibold tracking-tight">{target.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <RoleBadge role={target.role} />
            <StatusBadge active={target.isActive} />
          </div>
        </div>
      </div>

      <section className="card p-6">
        <h2 className="mb-4 font-medium">Thông tin</h2>
        <EditAccountForm
          id={target.id}
          name={target.name}
          username={target.username}
          role={target.role}
        />
      </section>

      <section className="card p-6">
        <h2 className="mb-1 font-medium">Đặt lại mật khẩu</h2>
        <p className="mb-4 text-sm text-neutral-600">
          Sau khi đổi, mọi phiên đăng nhập khác của tài khoản này sẽ bị thu hồi.
        </p>
        <PasswordForm id={target.id} />
      </section>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h2 className="font-medium">Phiên đăng nhập</h2>
          <span className="text-xs text-neutral-500">
            {sessions.filter((s) => !s.revokedAt && s.expiresAt.getTime() > now).length} đang mở
          </span>
        </div>

        {sessions.length === 0 ? (
          <p className="px-5 py-8 text-sm text-neutral-500">Chưa có phiên đăng nhập nào.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {sessions.map((session) => {
              const active = !session.revokedAt && session.expiresAt.getTime() > now;
              const isCurrent = session.id === admin.sessionId;

              return (
                <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-neutral-800">
                      {session.userAgent ?? "Thiết bị không xác định"}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {session.ip ?? "—"} · bắt đầu {formatDateTime(session.createdAt)} · hết hạn{" "}
                      {formatDateTime(session.expiresAt)}
                    </p>
                  </div>

                  {active && !isCurrent ? (
                    <form action={revokeSession}>
                      <input type="hidden" name="sessionId" value={session.id} />
                      <Button type="submit" variant="danger" size="sm">
                        Thu hồi
                      </Button>
                    </form>
                  ) : (
                    <span className="text-xs text-neutral-400">
                      {isCurrent ? "Phiên hiện tại" : active ? "Đang mở" : "Đã kết thúc"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card border-red-200 p-6">
        <h2 className="font-medium text-red-700">Vùng nguy hiểm</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Xoá tài khoản sẽ xoá toàn bộ phiên đăng nhập và không thể khôi phục.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {canToggle ? (
            <form action={toggleActive}>
              <input type="hidden" name="id" value={target.id} />
              <Button type="submit" variant="ghost">
                {target.isActive ? "Khoá tài khoản" : "Mở khoá tài khoản"}
              </Button>
            </form>
          ) : null}
          {!isSelf && !isLastAdmin ? <DeleteAccountButton id={target.id} /> : null}
        </div>
        {isSelf ? (
          <p className="mt-3 text-xs text-neutral-500">Bạn không thể tự khoá hoặc tự xoá tài khoản đang đăng nhập.</p>
        ) : null}
        {isLastAdmin ? (
          <p className="mt-3 text-xs text-neutral-500">Đây là quản trị viên hoạt động cuối cùng của hệ thống.</p>
        ) : null}
      </section>
    </div>
  );
}
