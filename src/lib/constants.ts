export const APP_NAME = "Túi Bóng";

export const SESSION_COOKIE = "tb_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

export const ROLES = ["ADMIN", "STAFF"] as const;
export type RoleValue = (typeof ROLES)[number];

// Danh mục hàng trong kho
export const PRODUCT_CATEGORIES = [
  "Túi nilon HDPE",
  "Túi LDPE / PP",
  "Đồ dùng một lần",
  "Bao bì đóng gói",
  "Khác",
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3MB
// Số ảnh phụ tối đa cho mỗi sản phẩm (không tính ảnh đại diện)
export const MAX_GALLERY_IMAGES = 8;

