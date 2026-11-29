import Link from "next/link";
import type { Metadata } from "next";
import { ButtonLink } from "~/components/common/Button";
import { ProductImages } from "~/components/pages/products/ProductImages";
import { PRODUCT_CATEGORIES } from "~/lib/constants";
import { db } from "~/lib/db";
import { formatNumber, formatPrice } from "~/lib/format";
import { cx } from "~/lib/cx";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Túi nilon HDPE, LDPE, PP, đồ dùng một lần và bao bì đóng gói còn hàng.",
};

type SearchParams = {
  q?: string;
  category?: string;
};

const DASH = "—";

function formatSize(value: number | null) {
  return value === null ? DASH : Number(value.toFixed(1)).toString();
}

function sizeLabel(product: {
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
}) {
  if (product.lengthCm === null && product.widthCm === null && product.heightCm === null) {
    return DASH;
  }
  return `${formatSize(product.lengthCm)} × ${formatSize(product.widthCm)} × ${formatSize(product.heightCm)} cm`;
}

function buildHref(params: { q?: string; category?: string }) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  const query = search.toString();
  return query ? `/product?${query}` : "/product";
}

export default async function ProductPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const category = (PRODUCT_CATEGORIES as readonly string[]).includes(params.category ?? "")
    ? (params.category ?? "")
    : "";

  const products = await db.product.findMany({
    include: {
      images: { orderBy: { sortOrder: "asc" }, select: { path: true } },
    },
    where: {
      ...(q ? { name: { contains: q } } : {}),
      ...(category ? { category } : {}),
    },
    orderBy: [{ quantity: "desc" }, { createdAt: "desc" }],
    take: 60,
  });

  return (
    <main className="flex min-h-screen flex-col bg-neutral-50">
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            🛍️ Túi Bóng
          </Link>
          <nav className="flex items-center gap-5 text-sm text-neutral-600">
            <Link className="hidden hover:text-neutral-900 sm:inline" href="/">
              Trang chủ
            </Link>
            <Link className="hidden hover:text-neutral-900 sm:inline" href="/product">
              Sản phẩm
            </Link>
            <ButtonLink href="/admin">Quản trị</ButtonLink>
          </nav>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sản phẩm</h1>
        <p className="mt-2 text-sm text-neutral-600">
          {products.length} sản phẩm{q || category ? " khớp bộ lọc" : " đang có trong kho"}.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {["", ...PRODUCT_CATEGORIES].map((item) => {
            const active = item === category;
            return (
              <Link
                key={item || "all"}
                href={buildHref({ q, category: item })}
                className={cx(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-neutral-300 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900",
                )}
              >
                {item || "Tất cả"}
              </Link>
            );
          })}
        </div>

        <form className="mt-4 flex flex-wrap items-start gap-2" action="/product">
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <input
            name="q"
            defaultValue={q}
            placeholder="Tìm sản phẩm…"
            className="input sm:max-w-xs"
          />
          <button type="submit" className="btn btn-primary">
            Tìm
          </button>
          {q || category ? (
            <Link href="/product" className="btn btn-ghost">
              Xoá lọc
            </Link>
          ) : null}
        </form>

        {products.length === 0 ? (
          <p className="mt-10 rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center text-sm text-neutral-500">
            Chưa có sản phẩm phù hợp.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white"
              >
                <ProductImages
                  name={product.name}
                  cover={product.imagePath}
                  gallery={product.images.map((image) => image.path)}
                />

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-semibold leading-snug text-neutral-900">
                      {product.name}
                    </h2>
                    <span className="badge shrink-0 bg-neutral-100 text-neutral-700">
                      {product.category}
                    </span>
                  </div>

                  {product.description ? (
                    <p className="line-clamp-2 text-xs text-neutral-600">{product.description}</p>
                  ) : null}

                  <p className="text-xs text-neutral-500">{sizeLabel(product)}</p>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    <span className="text-base font-semibold text-blue-700">
                      {product.price > 0 ? formatPrice(product.price) : "Liên hệ"}
                    </span>
                    <span
                      className={cx(
                        "text-xs font-medium",
                        product.quantity > 0 ? "text-emerald-600" : "text-red-600",
                      )}
                    >
                      {product.quantity > 0 ? `Còn ${formatNumber(product.quantity)}` : "Hết hàng"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-blue-900 bg-blue-950 text-blue-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-10 text-sm">
          <span className="text-base font-semibold text-white">🛍️ Túi Bóng</span>
          <span>Hotline / Zalo: 09xx xxx xxx</span>
          <span>Giao hàng trong ngày tại TP.HCM và Hà Nội</span>
        </div>
      </footer>
    </main>
  );
}
