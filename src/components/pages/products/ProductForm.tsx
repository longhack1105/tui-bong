"use client";

import { useEffect, useRef, useState } from "react";
import { createProduct, updateProduct } from "~/app/admin/actions";
import { SubmitButton } from "~/components/common/SubmitButton";
import { FieldError, Form } from "~/components/form/Form";
import type { FormErrors } from "~/components/form/Form";
import { Select } from "~/components/form/Select";
import { MAX_GALLERY_IMAGES, PRODUCT_CATEGORIES } from "~/lib/constants";
import { fieldErrors, productSchema } from "~/lib/validation";

export type ProductValues = {
  id?: string;
  name: string;
  description: string | null;
  category: string;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  quantity: number;
  price: number;
  imagePath: string | null;
  images: { id: string; path: string }[];
};

function validateProduct(values: Record<string, string>): FormErrors {
  const result = productSchema.safeParse(values);
  if (result.success) return {};
  return fieldErrors(result.error);
}

function ImageField({ initialPath }: { initialPath: string | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(initialPath);
  const [removed, setRemoved] = useState(false);
  const [picked, setPicked] = useState(false);

  function clearPicked() {
    if (inputRef.current) inputRef.current.value = "";
    setPicked(false);
    setPreview(removed ? null : initialPath);
  }

  return (
    <div>
      <label className="label" htmlFor="image">
        Ảnh đại diện
      </label>
      <div className="flex items-start gap-3">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
          {preview ? (
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[11px] text-neutral-400">Chưa có ảnh</span>
          )}
          {picked ? (
            <button
              type="button"
              onClick={clearPicked}
              aria-label="Bỏ ảnh vừa chọn"
              className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900/80 text-xs text-white hover:bg-neutral-900"
            >
              ×
            </button>
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setPreview(URL.createObjectURL(file));
              setRemoved(false);
              setPicked(true);
            }}
            className="block w-full text-sm text-neutral-600 file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-neutral-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-neutral-50"
          />
          <p className="mt-1 text-xs text-neutral-500">JPG, PNG hoặc WebP, tối đa 3MB.</p>
          {initialPath && !removed && !picked ? (
            <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 text-xs text-neutral-600">
              <input
                type="checkbox"
                name="removeCoverImage"
                value="1"
                onChange={(event) => {
                  setRemoved(event.target.checked);
                  setPreview(event.target.checked ? null : initialPath);
                }}
              />
              Xoá ảnh đại diện hiện tại
            </label>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function GalleryField({ images }: { images: { id: string; path: string }[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ file: File; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  // giữ danh sách mới nhất để thu hồi object URL khi đóng popup
  const pendingRef = useRef(pending);
  pendingRef.current = pending;

  useEffect(() => {
    return () => {
      pendingRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  /** input.files là nguồn dữ liệu gửi lên server: luôn đồng bộ với danh sách đang chờ. */
  function syncInput(items: { file: File }[]) {
    const input = inputRef.current;
    if (!input) return;
    const data = new DataTransfer();
    items.forEach((item) => data.items.add(item.file));
    input.files = data.files;
  }

  function addFiles(files: File[]) {
    if (files.length === 0) return;

    const room = MAX_GALLERY_IMAGES - pending.length;
    if (files.length > room) {
      setError(
        room > 0
          ? `Chỉ còn ${room} chỗ trống cho ảnh phụ (tối đa ${MAX_GALLERY_IMAGES} ảnh).`
          : `Đã đủ ${MAX_GALLERY_IMAGES} ảnh phụ.`,
      );
      syncInput(pending);
      return;
    }

    const added = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    const next = [...pending, ...added];
    setError(null);
    setPending(next);
    syncInput(next);
  }

  function removeFile(index: number) {
    URL.revokeObjectURL(pending[index].url);
    const next = pending.filter((_, position) => position !== index);
    setPending(next);
    syncInput(next);
  }

  return (
    <div>
      <label className="label" htmlFor="images">
        Ảnh phụ{" "}
        <span className="font-normal text-neutral-400">— tối đa {MAX_GALLERY_IMAGES} ảnh</span>
      </label>

      {images.length > 0 ? (
        <div className="mb-2 grid grid-cols-4 gap-2">
          {images.map((image) => (
            <div
              key={image.id}
              className="relative aspect-square overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50"
            >
              <img src={image.path} alt="" className="h-full w-full object-cover" />
              <label className="absolute inset-x-0 bottom-0 flex cursor-pointer items-center gap-1 bg-black/60 px-1 py-1 text-[11px] text-white">
                <input
                  type="checkbox"
                  name="removeImage"
                  value={image.id}
                  className="accent-red-600"
                />
                Xoá
              </label>
            </div>
          ))}
        </div>
      ) : null}

      <input
        ref={inputRef}
        id="images"
        name="images"
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => addFiles(Array.from(event.target.files ?? []))}
        className="block w-full text-sm text-neutral-600 file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-neutral-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-neutral-50"
      />
      <p className="mt-1 text-xs text-neutral-500">
        Chọn được nhiều lần, ảnh mới nối tiếp ảnh đã chọn. Mỗi ảnh tối đa 3MB; muốn bỏ ảnh cũ
        thì tick Xoá.
      </p>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}

      {pending.length > 0 ? (
        <div className="mt-2 grid grid-cols-4 gap-2">
          {pending.map((item, index) => (
            <div
              key={item.url}
              className="relative aspect-square overflow-hidden rounded-lg border border-dashed border-blue-300"
            >
              <img src={item.url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label="Bỏ ảnh vừa chọn"
                className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900/80 text-xs text-white hover:bg-neutral-900"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProductForm({
  product,
  onSuccess,
}: {
  product?: ProductValues;
  onSuccess?: () => void;
}) {
  const isEdit = Boolean(product?.id);

  return (
    <Form
      action={isEdit ? updateProduct : createProduct}
      validate={validateProduct}
      onSuccess={onSuccess}
    >
      {product?.id ? <input type="hidden" name="id" value={product.id} /> : null}

      <div>
        <label className="label" htmlFor="name">
          Tên sản phẩm
        </label>
        <input
          id="name"
          name="name"
          className="input"
          placeholder="Túi nilon HDPE 25×35"
          defaultValue={product?.name ?? ""}
        />
        <FieldError name="name" />
      </div>

      <div>
        <label className="label" htmlFor="category">
          Danh mục
        </label>
        <Select
          id="category"
          name="category"
          defaultValue={product?.category ?? PRODUCT_CATEGORIES[0]}
          options={PRODUCT_CATEGORIES.map((category) => ({
            value: category,
            label: category,
          }))}
        />
        <FieldError name="category" />
      </div>

      <div>
        <label className="label" htmlFor="description">
          Mô tả
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="input resize-y"
          placeholder="Độ dày, quy cách đóng gói, ghi chú…"
          defaultValue={product?.description ?? ""}
        />
        <FieldError name="description" />
      </div>

      <div>
        <p className="label">
          Kích thước (cm){" "}
          <span className="font-normal text-neutral-400">— không bắt buộc</span>
        </p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <input
              id="lengthCm"
              name="lengthCm"
              type="number"
              step="0.1"
              min="0"
              className="input"
              placeholder="Dài"
              defaultValue={product?.lengthCm ?? ""}
              aria-label="Dài (cm)"
            />
            <FieldError name="lengthCm" />
          </div>
          <div>
            <input
              id="widthCm"
              name="widthCm"
              type="number"
              step="0.1"
              min="0"
              className="input"
              placeholder="Rộng"
              defaultValue={product?.widthCm ?? ""}
              aria-label="Rộng (cm)"
            />
            <FieldError name="widthCm" />
          </div>
          <div>
            <input
              id="heightCm"
              name="heightCm"
              type="number"
              step="0.1"
              min="0"
              className="input"
              placeholder="Cao"
              defaultValue={product?.heightCm ?? ""}
              aria-label="Cao (cm)"
            />
            <FieldError name="heightCm" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="quantity">
            Số lượng
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            step="1"
            min="0"
            inputMode="numeric"
            className="input"
            placeholder="0"
            defaultValue={product?.quantity}
          />
          <FieldError name="quantity" />
        </div>
        <div>
          <label className="label" htmlFor="price">
            Đơn giá (₫)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="1"
            min="0"
            inputMode="numeric"
            className="input"
            placeholder="0"
            defaultValue={product?.price}
          />
          <FieldError name="price" />
        </div>
      </div>

      <ImageField initialPath={product?.imagePath ?? null} />

      <GalleryField images={product?.images ?? []} />

      <SubmitButton className="w-full" pendingText={isEdit ? "Đang lưu…" : "Đang thêm…"}>
        {isEdit ? "Lưu thay đổi" : "Thêm vào kho"}
      </SubmitButton>
    </Form>
  );
}
