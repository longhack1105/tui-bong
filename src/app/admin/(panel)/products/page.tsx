import type { Prisma } from "@prisma/client";
import { db } from "~/lib/db";
import { requireAdmin } from "~/lib/auth";
import { formatDateTime, formatNumber, formatPrice } from "~/lib/format";
import { PRODUCT_CATEGORIES } from "~/lib/constants";
import { Button, ButtonLink } from "~/components/common/Button";
import { Select } from "~/components/form/Select";
import { CreateProductPopup } from "~/components/pages/products/CreateProductPopup";
import { DeleteProductButton } from "~/components/pages/products/DeleteProductButton";
import { EditProductPopup } from "~/components/pages/products/EditProductPopup";

type SearchParams = {
  q?: string;
  category?: string;
  created?: string;
  deleted?: string;
};

const DASH = "—";

function formatSize(value: number | null) {
  return value === null ? DASH : Number(value.toFixed(1)).toString();
}

function formatDimensions(product: {
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
}) {
  if (product.lengthCm === null && product.widthCm === null && product.heightCm === null) {
    return DASH;
  }
  return `${formatSize(product.lengthCm)} × ${formatSize(product.widthCm)} × ${formatSize(product.heightCm)}`;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const params = await searchParams;

  const q = (params.q ?? "").trim();
  const category = (PRODUCT_CATEGORIES as readonly string[]).includes(params.category ?? "")
    ? (params.category ?? "")
    : "";

  const where: Prisma.ProductWhereInput = {};
  if (q) where.name = { contains: q };
  if (category) where.category = category;

  const products = await db.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { sortOrder: "asc" }, select: { id: true, path: true } },
    },
    take: 200,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Kho hàng</h1>
          <p className="mt-1 text-sm text-neutral-600">
            {products.length} sản phẩm
            {q || category ? " khớp bộ lọc" : " trong kho"}.
          </p>
        </div>
        <CreateProductPopup />
      </div>

      {params.deleted ? (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Đã xoá sản phẩm khỏi kho.
        </p>
      ) : null}

      <form className="flex flex-wrap items-start gap-2">
        <input
          name="q"
          defaultValue={q}
          className="input sm:max-w-[240px]"
          placeholder="Tìm theo tên sản phẩm"
        />
        <Select
          name="category"
          defaultValue={category}
          className="sm:w-48"
          options={[
            { value: "", label: "Mọi danh mục" },
            ...PRODUCT_CATEGORIES.map((item) => ({ value: item, label: item })),
          ]}
        />
        <Button type="submit">Lọc</Button>
        <ButtonLink variant="danger" href="/admin/products">
          Xoá lọc
        </ButtonLink>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="th">Sản phẩm</th>
                <th className="th">Danh mục</th>
                <th className="th">Kích thước (cm)</th>
                <th className="th text-right">Số lượng</th>
                <th className="th text-right">Đơn giá</th>
                <th className="th">Cập nhật</th>
                <th className="th text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.length === 0 ? (
                <tr>
                  <td className="td text-neutral-500" colSpan={5}>
                    Chưa có sản phẩm nào. Bấm “Thêm sản phẩm” để bắt đầu.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50/60">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                          {product.imagePath ? (
                            <img
                              src={product.imagePath}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-neutral-300">
                              {DASH}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-900">{product.name}</p>
                          {product.description ? (
                            <p className="max-w-[320px] truncate text-xs text-neutral-500">
                              {product.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <span className="badge bg-neutral-100 text-neutral-700">{product.category}</span>
                    </td>
                    <td className="td whitespace-nowrap text-neutral-600">
                      {formatDimensions(product)}
                    </td>
                    <td className="td whitespace-nowrap text-right tabular-nums">
                      {formatNumber(product.quantity, "—")}
                    </td>
                    <td className="td whitespace-nowrap text-right tabular-nums text-neutral-700">
                      {formatPrice(product.price, "—")}
                    </td>
                    <td className="td whitespace-nowrap text-neutral-500">
                      {formatDateTime(product.updatedAt)}
                    </td>
                    <td className="td">
                      <div className="flex items-center justify-end gap-2">
                        <EditProductPopup product={product} />
                        <DeleteProductButton id={product.id} name={product.name} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
