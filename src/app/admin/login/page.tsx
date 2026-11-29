import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "~/components/pages/login/LoginForm";

export const metadata: Metadata = { title: "Đăng nhập quản trị" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="text-2xl font-semibold text-white">
            🛍️ Túi Bóng
          </Link>
          <p className="mt-2 text-sm text-neutral-400">Đăng nhập trang quản trị</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl">
          <LoginForm next={next ?? ""} />
        </div>

        <p className="mt-6 text-center text-xs text-neutral-500">
          Chỉ tài khoản được cấp mới truy cập được khu vực này.
        </p>
      </div>
    </main>
  );
}
