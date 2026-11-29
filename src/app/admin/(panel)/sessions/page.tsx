import { db } from "~/lib/db";
import { requireAdmin } from "~/lib/auth";
import { formatDateTime, relativeTime } from "~/lib/format";
import { revokeOtherSessions, revokeSession } from "~/app/admin/actions";
import { Button } from "~/components/common/Button";

export default async function SessionsPage() {
  const admin = await requireAdmin();
  const now = new Date();

  const sessions = await db.session.findMany({
    where: { revokedAt: null, expiresAt: { gt: now } },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, username: true, role: true } } },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Phiên đăng nhập</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Mỗi phiên tương ứng một thiết bị đang đăng nhập. Thu hồi khi thấy thiết bị lạ.
          </p>
        </div>
        <form action={revokeOtherSessions}>
          <Button type="submit" variant="ghost">
            Đăng xuất các thiết bị khác
          </Button>
        </form>
      </header>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200">
            <thead className="bg-neutral-50">
              <tr>
                <th className="th">Tài khoản</th>
                <th className="th">Thiết bị / IP</th>
                <th className="th">Bắt đầu</th>
                <th className="th">Hết hạn</th>
                <th className="th text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {sessions.map((session) => {
                const isCurrent = session.id === admin.sessionId;

                return (
                  <tr key={session.id}>
                    <td className="td">
                      <div className="font-medium text-neutral-900">
                        {session.user.name}
                        {isCurrent ? (
                          <span className="ml-2 text-xs font-normal text-emerald-600">thiết bị này</span>
                        ) : null}
                      </div>
                      <div className="text-xs text-neutral-500">{session.user.username}</div>
                    </td>
                    <td className="td max-w-xs">
                      <div className="truncate text-neutral-800">
                        {session.userAgent ?? "Thiết bị không xác định"}
                      </div>
                      <div className="text-xs text-neutral-500">{session.ip ?? "—"}</div>
                    </td>
                    <td className="td whitespace-nowrap">{formatDateTime(session.createdAt)}</td>
                    <td className="td whitespace-nowrap">
                      {relativeTime(session.expiresAt)}
                    </td>
                    <td className="td text-right">
                      {isCurrent ? (
                        <span className="text-xs text-neutral-400">—</span>
                      ) : (
                        <form action={revokeSession}>
                          <input type="hidden" name="sessionId" value={session.id} />
                          <Button type="submit" variant="danger" size="sm">
                            Thu hồi
                          </Button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}

              {sessions.length === 0 ? (
                <tr>
                  <td className="td text-neutral-500" colSpan={5}>
                    Không có phiên nào đang mở.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
