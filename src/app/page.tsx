import Link from "next/link";
import { ButtonLink } from "~/components/common/Button";

const categories = [
  { title: "Túi nilon HDPE", desc: "Túi trắng đục, dai, đựng hàng tạp hoá hằng ngày." },
  { title: "Túi LDPE / PP", desc: "Túi trong, mềm, in logo theo yêu cầu của shop." },
  { title: "Đồ dùng một lần", desc: "Thìa, bát nhựa, hộp xốp đựng thức ăn." },
  { title: "Bao bì đóng gói", desc: "Màng PE, túi zip, băng dính cho shop online." },
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-lg font-semibold tracking-tight">🛍️ Túi Bóng</span>
          <nav className="flex items-center gap-5 text-sm text-neutral-600">
            <Link className="hidden hover:text-neutral-900 sm:inline" href="/product">
              Sản phẩm
            </Link>
            <a className="hidden hover:text-neutral-900 sm:inline" href="#danh-muc">
              Danh mục
            </a>
            <a className="hidden hover:text-neutral-900 sm:inline" href="#lien-he">
              Liên hệ
            </a>
            <ButtonLink href="/admin">
              Quản trị
            </ButtonLink>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-blue-700">
              Túi nilon & đồ dùng một lần
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Túi nilon, hộp xốp và đồ dùng một lần cho shop
            </h1>
            <p className="mt-4 max-w-lg text-neutral-600">
              Túi HDPE, LDPE, PP bán theo kg hoặc theo thùng, kèm thìa, bát nhựa và hộp xốp
              đựng thức ăn. Đặt online, xác nhận trong 15 phút, giao trong ngày.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#danh-muc" size="lg">
                Xem danh mục
              </ButtonLink>
              <ButtonLink variant="ghost" size="lg" href="/admin">
                Trang quản trị
              </ButtonLink>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {["HDPE · LDPE · PP", "Bán theo kg", "Giao trong ngày", "In logo theo yêu cầu"].map((item, index) => (
              <div
                key={item}
                className="card p-5"
              >
                <span className="text-xs font-semibold text-blue-700">0{index + 1}</span>
                <p className="mt-2 text-sm font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="danh-muc" className="flex-1 border-t border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Danh mục nổi bật</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <div key={category.title} className="card p-5">
                <h3 className="font-medium">{category.title}</h3>
                <p className="mt-1 text-sm text-neutral-600">{category.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-neutral-500">
            Danh mục và sản phẩm sẽ được quản lý trong trang quản trị ở bước tiếp theo.
          </p>
        </div>
      </section>

      <footer id="lien-he" className="border-t border-blue-900 bg-blue-950 text-blue-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-10 text-sm">
          <span className="text-base font-semibold text-white">🛍️ Túi Bóng</span>
          <span>Hotline / Zalo: 09xx xxx xxx</span>
          <span>Giao hàng trong ngày tại TP.HCM và Hà Nội</span>
        </div>
      </footer>
    </main>
  );
}
