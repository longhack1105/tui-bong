import Link from "next/link";
import { db } from "~/lib/db";
import { requireUser } from "~/lib/auth";
import { formatDateTime } from "~/lib/format";
import { RoleBadge } from "~/components/common/Badge";

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [totalUsers, activeUsers, activeSessions, loginsToday, recentUsers] =
    await Promise.all([
      db.user.count(),
      db.user.count({ where: { isActive: true } }),
      db.session.count({ where: { revokedAt: null, expiresAt: { gt: now } } }),
      db.user.count({ where: { lastLoginAt: { gte: dayAgo } } }),
      db.user.findMany({
        where: { lastLoginAt: { not: null } },
        orderBy: { lastLoginAt: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          username: true,
          role: true,
          lastLoginAt: true,
          lastLoginIp: true,
        },
      }),
    ]);

  const stats = [
    { label: "Tài khoản", value: totalUsers, hint: activeUsers + " đang hoạt động" },
    { label: "Phiên đang mở", value: activeSessions, hint: "thiết bị đã đăng nhập" },
    { label: "Đăng nhập 24h", value: loginsToday, hint: "lượt đăng nhập gần đây" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Xin chào, {user.name}</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Tổng quan tài khoản và phiên đăng nhập của hệ thống quản trị.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <p className="text-sm text-neutral-600">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-xs text-neutral-500">{stat.hint}</p>
          </div>
        ))}
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h2 className="font-medium">Đăng nhập gần đây</h2>
          <Link href="/admin/accounts" className="text-sm text-blue-700 hover:text-blue-800">
            Quản lý tài khoản
          </Link>
        </div>

        {recentUsers.length === 0 ? (
          <p className="px-5 py-8 text-sm text-neutral-500">Chưa có lượt đăng nhập nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="th">Tài khoản</th>
                  <th className="th">Vai trò</th>
                  <th className="th">Đăng nhập cuối</th>
                  <th className="th">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {recentUsers.map((item) => (
                  <tr key={item.id}>
                    <td className="td">
                      <div className="font-medium text-neutral-900">{item.name}</div>
                      <div className="text-xs text-neutral-500">{item.username}</div>
                    </td>
                    <td className="td">
                      <RoleBadge role={item.role} />
                    </td>
                    <td className="td">{formatDateTime(item.lastLoginAt)}</td>
                    <td className="td text-neutral-500">{item.lastLoginIp ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/accounts?new=1" className="card p-5 transition hover:border-blue-300">
          <p className="font-medium">Tạo tài khoản mới</p>
          <p className="mt-1 text-sm text-neutral-600">
            Cấp quyền quản trị hoặc nhân viên xử lý đơn hàng.
          </p>
        </Link>
        <Link href="/admin/sessions" className="card p-5 transition hover:border-blue-300">
          <p className="font-medium">Kiểm tra phiên đăng nhập</p>
          <p className="mt-1 text-sm text-neutral-600">
            Thu hồi phiên lạ hoặc thiết bị đã mất.
          </p>
        </Link>
      </div>
    </div>
  );
}
