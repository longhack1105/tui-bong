import crypto from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { MAX_IMAGE_BYTES } from "./constants";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const FILE_NAME_PATTERN = /^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i;

/** Thư mục lưu ảnh upload: UPLOAD_DIR hoặc ./uploads (mount volume khi chạy Docker). */
export function uploadDir() {
  return process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(process.cwd(), "uploads");
}

export type SaveImageResult =
  | { ok: true; imagePath: string | null }
  | { ok: false; error: string };

/** Lưu file ảnh từ FormData. Không có file thì trả imagePath = null. */
export async function saveImage(file: FormDataEntryValue | null): Promise<SaveImageResult> {
  if (!(file instanceof File) || file.size === 0) {
    return { ok: true, imagePath: null };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: `Ảnh tối đa ${Math.round(MAX_IMAGE_BYTES / 1024 / 1024)}MB.` };
  }

  const ext = EXT_BY_TYPE[file.type];
  if (!ext) return { ok: false, error: "Chỉ nhận ảnh JPG, PNG hoặc WebP." };

  const fileName = `${crypto.randomUUID()}.${ext}`;
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), Buffer.from(await file.arrayBuffer()));

  return { ok: true, imagePath: `/uploads/${fileName}` };
}

export type SaveImagesResult =
  | { ok: true; paths: string[] }
  | { ok: false; error: string };

/** Lưu nhiều ảnh phụ. Vượt quá max hoặc sai định dạng thì bỏ hết ảnh vừa lưu. */
export async function saveImages(
  files: FormDataEntryValue[],
  max: number,
): Promise<SaveImagesResult> {
  const list = files.filter((file): file is File => file instanceof File && file.size > 0);

  if (list.length > max) {
    return { ok: false, error: `Chỉ thêm tối đa ${max} ảnh phụ.` };
  }

  const paths: string[] = [];
  for (const file of list) {
    const saved = await saveImage(file);
    if (!saved.ok) {
      await deleteImages(paths);
      return { ok: false, error: saved.error };
    }
    if (saved.imagePath) paths.push(saved.imagePath);
  }

  return { ok: true, paths };
}

/** Xoá nhiều ảnh cùng lúc, bỏ qua ảnh không hợp lệ. */
export async function deleteImages(paths: Array<string | null | undefined>) {
  await Promise.all(paths.map((imagePath) => deleteImage(imagePath)));
}

/** Xoá ảnh cũ theo đường dẫn công khai (/uploads/...). Bỏ qua nếu không hợp lệ. */
export async function deleteImage(imagePath: string | null | undefined) {
  if (!imagePath) return;
  const fileName = path.basename(imagePath);
  if (!FILE_NAME_PATTERN.test(fileName)) return;
  await unlink(path.join(uploadDir(), fileName)).catch(() => undefined);
}
