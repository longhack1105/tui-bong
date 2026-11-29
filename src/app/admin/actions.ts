"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "~/lib/db";
import { hashPassword, verifyPassword } from "~/lib/password";
import {
  clientIp,
  createSession,
  requireAdmin,
  requireUser,
  revokeSessionById,
  revokeUserSessions,
  signOut,
} from "~/lib/auth";
import {
  changePasswordSchema,
  createAccountSchema,
  productSchema,
  updateAccountSchema,
} from "~/lib/validation";
import type { ActionState } from "~/lib/types";

import {
  LOCK_MINUTES,
  MAX_FAILED_ATTEMPTS,
  MAX_GALLERY_IMAGES,
  PRODUCT_CATEGORIES,
} from "~/lib/constants";
import { deleteImage, deleteImages, saveImage, saveImages } from "~/lib/upload";

let dummyHashPromise: Promise<string> | null = null;
function getDummyHash() {
  dummyHashPromise ??= hashPassword(crypto.randomBytes(24).toString("hex"));
  return dummyHashPromise;
}

async function countActiveAdmins() {
  return db.user.count({ where: { role: "ADMIN", isActive: true } });
}

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  if (!username || !password) {
    return { error: "Vui lòng nhập tên đăng nhập và mật khẩu." };
  }

  const user = await db.user.findUnique({ where: { username } });
  if (!user) {
    await verifyPassword(password, await getDummyHash());
    return { error: "Tên đăng nhập hoặc mật khẩu không đúng." };
  }

  const now = new Date();
  if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
    const minutes = Math.max(
      1,
      Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60000),
    );
    return { error: "Tài khoản tạm khoá sau nhiều lần đăng nhập sai. Thử lại sau " + minutes + " phút." };
  }

  const passwordOk = await verifyPassword(password, user.passwordHash);
  if (!passwordOk) {
    const failedAttempts = user.failedAttempts + 1;
    await db.user.update({
      where: { id: user.id },
      data: {
        failedAttempts,
        lockedUntil:
          failedAttempts >= MAX_FAILED_ATTEMPTS
            ? new Date(Date.now() + LOCK_MINUTES * 60_000)
            : null,
      },
    });
    return { error: "Tên đăng nhập hoặc mật khẩu không đúng." };
  }

  if (!user.isActive) {
    return { error: "Tài khoản đã bị khoá. Liên hệ quản trị viên." };
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: now,
      lastLoginIp: await clientIp(),
    },
  });

  await createSession(user.id);

  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function createAccount(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const parsed = createAccountSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const existing = await db.user.findUnique({ where: { username: parsed.data.username } });
  if (existing) {
    return { error: "Tên đăng nhập này đã được sử dụng." };
  }

  await db.user.create({
    data: {
      name: parsed.data.name,
      username: parsed.data.username,
      role: parsed.data.role,
      passwordHash: await hashPassword(parsed.data.password),
    },
  });

  revalidatePath("/admin/accounts");
  return { success: "Đã tạo tài khoản mới." };
}

export async function updateAccount(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();

  const parsed = updateAccountSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const target = await db.user.findUnique({ where: { id: parsed.data.id } });
  if (!target) return { error: "Không tìm thấy tài khoản." };

  if (target.id === admin.id && parsed.data.role !== "ADMIN") {
    return { error: "Bạn không thể tự hạ quyền chính mình." };
  }

  const demotingAdmin = target.role === "ADMIN" && parsed.data.role === "STAFF";
  if (demotingAdmin && target.isActive && (await countActiveAdmins()) <= 1) {
    return { error: "Hệ thống phải còn ít nhất một quản trị viên đang hoạt động." };
  }

  await db.user.update({
    where: { id: target.id },
    data: { name: parsed.data.name, role: parsed.data.role },
  });

  revalidatePath("/admin/accounts");
  revalidatePath("/admin/accounts/" + target.id);
  return { success: "Đã lưu thay đổi." };
}

export async function changePassword(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();

  const parsed = changePasswordSchema.safeParse({
    id: formData.get("id"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  if (parsed.data.password !== parsed.data.confirm) {
    return { error: "Mật khẩu xác nhận không khớp." };
  }

  const target = await db.user.findUnique({ where: { id: parsed.data.id } });
  if (!target) return { error: "Không tìm thấy tài khoản." };

  await db.user.update({
    where: { id: target.id },
    data: {
      passwordHash: await hashPassword(parsed.data.password),
      failedAttempts: 0,
      lockedUntil: null,
    },
  });

  await revokeUserSessions(
    target.id,
    target.id === admin.id ? admin.sessionId : undefined,
  );

  revalidatePath("/admin/accounts");
  revalidatePath("/admin/accounts/" + target.id);

  return {
    success:
      target.id === admin.id
        ? "Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất."
        : "Đã đặt lại mật khẩu và thu hồi các phiên đăng nhập cũ của tài khoản này.",
  };
}

export async function toggleActive(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const target = await db.user.findUnique({ where: { id } });
  if (!target || target.id === admin.id) return;

  const nextActive = !target.isActive;
  if (!nextActive && target.role === "ADMIN" && (await countActiveAdmins()) <= 1) {
    return;
  }

  await db.user.update({ where: { id }, data: { isActive: nextActive } });
  if (!nextActive) await revokeUserSessions(id);

  revalidatePath("/admin/accounts");
  revalidatePath("/admin/accounts/" + id);
}

export async function deleteAccount(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const target = await db.user.findUnique({ where: { id } });
  if (!target || target.id === admin.id) return;
  if (target.role === "ADMIN" && target.isActive && (await countActiveAdmins()) <= 1) return;

  await db.user.delete({ where: { id } });

  revalidatePath("/admin/accounts");
  redirect("/admin/accounts?deleted=1");
}

export async function revokeSession(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = String(formData.get("sessionId") ?? "");
  if (!sessionId || sessionId === admin.sessionId) return;

  await revokeSessionById(sessionId);
  revalidatePath("/admin/sessions");
  revalidatePath("/admin/accounts");
}

export async function revokeOtherSessions() {
  const admin = await requireUser();
  await revokeUserSessions(admin.id, admin.sessionId);
  revalidatePath("/admin/sessions");
}

type ProductFormData = {
  name: string;
  description: string | null;
  category: string;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  quantity: number;
  price: number;
  imagePath: string | null;
};

type ParsedProduct =
  | { ok: true; data: ProductFormData; newImages: string[]; removeImageIds: string[] }
  | { ok: false; error: string };

async function parseProductForm(
  formData: FormData,
  currentImagePath: string | null,
): Promise<ParsedProduct> {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    category: formData.get("category"),
    lengthCm: formData.get("lengthCm"),
    widthCm: formData.get("widthCm"),
    heightCm: formData.get("heightCm"),
    quantity: formData.get("quantity"),
    price: formData.get("price"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  if (!(PRODUCT_CATEGORIES as readonly string[]).includes(parsed.data.category)) {
    return { ok: false, error: "Danh mục không hợp lệ." };
  }

  const image = await saveImage(formData.get("image"));
  if (!image.ok) return { ok: false, error: image.error };

  const gallery = await saveImages(formData.getAll("images"), MAX_GALLERY_IMAGES);
  if (!gallery.ok) {
    await deleteImage(image.imagePath);
    return { ok: false, error: gallery.error };
  }

  const removeCover = formData.get("removeCoverImage") === "1";
  let imagePath = currentImagePath;

  if (image.imagePath) {
    imagePath = image.imagePath;
    await deleteImage(currentImagePath);
  } else if (removeCover && currentImagePath) {
    await deleteImage(currentImagePath);
    imagePath = null;
  }

  const removeImageIds = formData
    .getAll("removeImage")
    .map((value) => String(value))
    .filter(Boolean);

  return {
    ok: true,
    newImages: gallery.paths,
    removeImageIds,
    data: {
      name: parsed.data.name,
      description: parsed.data.description ? parsed.data.description : null,
      category: parsed.data.category,
      lengthCm: parsed.data.lengthCm,
      widthCm: parsed.data.widthCm,
      heightCm: parsed.data.heightCm,
      quantity: parsed.data.quantity,
      price: parsed.data.price,
      imagePath,
    },
  };
}

export async function createProduct(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const result = await parseProductForm(formData, null);
  if (!result.ok) return { error: result.error };

  await db.product.create({
    data: {
      ...result.data,
      images: {
        create: result.newImages.map((path, index) => ({ path, sortOrder: index })),
      },
    },
  });
  revalidatePath("/admin/products");
  revalidatePath("/product");
  return { success: "Đã thêm sản phẩm vào kho." };
}

export async function updateProduct(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const product = await db.product.findUnique({ where: { id }, include: { images: true } });
  if (!product) return { error: "Không tìm thấy sản phẩm." };

  const result = await parseProductForm(formData, product.imagePath);
  if (!result.ok) return { error: result.error };

  // chỉ xoá ảnh phụ thuộc đúng sản phẩm này
  const ownedImages = new Map(product.images.map((image) => [image.id, image.path]));
  const removedIds = result.removeImageIds.filter((imageId) => ownedImages.has(imageId));
  const removedPaths = removedIds.map((imageId) => ownedImages.get(imageId) as string);
  const lastOrder = product.images.reduce((max, image) => Math.max(max, image.sortOrder), -1);

  await db.$transaction(async (tx) => {
    if (removedIds.length > 0) {
      await tx.productImage.deleteMany({ where: { id: { in: removedIds } } });
    }
    await tx.product.update({ where: { id }, data: result.data });
    if (result.newImages.length > 0) {
      await tx.productImage.createMany({
        data: result.newImages.map((path, index) => ({
          productId: id,
          path,
          sortOrder: lastOrder + 1 + index,
        })),
      });
    }
  });

  await deleteImages(removedPaths);

  revalidatePath("/admin/products");
  revalidatePath("/product");
  return { success: "Đã lưu thay đổi." };
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const product = await db.product.findUnique({ where: { id }, include: { images: true } });
  if (!product) return;

  await db.product.delete({ where: { id } });
  await deleteImages([product.imagePath, ...product.images.map((image) => image.path)]);

  revalidatePath("/admin/products");
  revalidatePath("/product");
  redirect("/admin/products?deleted=1");
}

