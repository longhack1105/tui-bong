import { Button, ButtonLink } from "~/components/common/Button";
import { Select } from "~/components/form/Select";
import { CreateAccountPopup } from "~/components/pages/accounts/CreateAccountPopup";
import type { Prisma } from "@prisma/client";
import { db } from "~/lib/db";
import { requireAdmin } from "~/lib/auth";
import { formatDateTime } from "~/lib/format";
import { RoleBadge, StatusBadge } from "~/components/common/Badge";
import { toggleActive } from "~/app/admin/actions";

type SearchParams = {
  q?: string;
  role?: string;
  status?: string;
  new?: string;
  deleted?: string;
};

export default async function AccountsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const q = (params.q ?? "").trim();

  const where: Prisma.UserWhereInput = {};
  if (q) {
    where.OR = [{ name: { contains: q } }, { username: { contains: q } }];
  }
  if (params.role === "ADMIN" || params.role === "STAFF") {
    where.role = params.role === "ADMIN" ? "ADMIN" : "STAFF";
  }
  if (params.status === "active") where.isActive = true;
  if (params.status === "locked") where.isActive = false;

  const [users, activeAdmins] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      take: 200,
    }),
    db.user.count({ where: { role: "ADMIN", isActive: true } }),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tài khoản</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Quản lý người dùng có quyền truy cập trang quản trị.
          </p>
        </div>
        <CreateAccountPopup defaultOpen={params.new === "1"} />
      </header>

      {params.deleted ? (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Đã xoá tài khoản.
        </p>
      ) : null}

      <form className="flex flex-wrap items-center gap-2" method="get">
        <input
          name="q"
          defaultValue={q}
          placeholder="Tìm theo tên hoặc tên đăng nhập"
          className="input sm:max-w-xs"
        />
        <Select
          name="role"
          defaultValue={params.role ?? ""}
          className="sm:w-40"
          options={[
            { value: "", label: "Mọi vai trò" },
            { value: "ADMIN", label: "Quản trị" },
            { value: "STAFF", label: "Nhân viên" },
          ]}
        />
        <Select
          name="status"
          defaultValue={params.status ?? ""}
          className="sm:w-40"
          options={[
            { value: "", label: "Mọi trạng thái" },
            { value: "active", label: "Hoạt động" },
            { value: "locked", label: "Đã khoá" },
          ]}
        />
        <Button type="submit">
          Lọc
        </Button>
        <ButtonLink variant="danger" href="/admin/accounts">
          Xoá lọc
        </ButtonLink>
      </form>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200">
            <thead className="bg-neutral-50">
              <tr>
                <th className="th">Người dùng</th>
                <th className="th">Vai trò</th>
                <th className="th">Trạng thái</th>
                <th className="th">Đăng nhập cuối</th>
                <th className="th text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {users.map((item) => {
                const isSelf = item.id === admin.id;
                const isLastAdmin =
                  item.role === "ADMIN" && item.isActive && activeAdmins <= 1;

                return (
                  <tr key={item.id}>
                    <td className="td">
                      <div className="font-medium text-neutral-900">
                        {item.name}
                        {isSelf ? (
                          <span className="ml-2 text-xs font-normal text-neutral-500">(bạn)</span>
                        ) : null}
                      </div>
                      <div className="text-xs text-neutral-500">{item.username}</div>
                    </td>
                    <td className="td">
                      <RoleBadge role={item.role} />
                    </td>
                    <td className="td">
                      <StatusBadge active={item.isActive} />
                    </td>
                    <td className="td whitespace-nowrap">
                      {formatDateTime(item.lastLoginAt)}
                    </td>
                    <td className="td">
                      <div className="flex items-center justify-end gap-2">
                        <ButtonLink size="sm" variant="ghost" href={"/admin/accounts/" + item.id}>
                          Sửa
                        </ButtonLink>
                        {isSelf || isLastAdmin ? null : (
                          <form action={toggleActive}>
                            <input type="hidden" name="id" value={item.id} />
                            <Button
                              type="submit"
                              size="sm"
                              variant={item.isActive ? "danger" : "ghost"}
                            >
                              {item.isActive ? "Khoá" : "Mở khoá"}
                            </Button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {users.length === 0 ? (
                <tr>
                  <td className="td text-neutral-500" colSpan={5}>
                    Không tìm thấy tài khoản phù hợp.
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
