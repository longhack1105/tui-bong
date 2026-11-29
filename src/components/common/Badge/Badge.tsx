export function RoleBadge({ role }: { role: string }) {
  if (role === "ADMIN") {
    return <span className="badge bg-blue-100 text-blue-700">Quản trị</span>;
  }
  return <span className="badge bg-neutral-100 text-neutral-600">Nhân viên</span>;
}

export function StatusBadge({ active }: { active: boolean }) {
  if (active) {
    return <span className="badge bg-emerald-100 text-emerald-700">Hoạt động</span>;
  }
  return <span className="badge bg-amber-100 text-amber-700">Đã khoá</span>;
}
