import { z } from "zod";

export const roleSchema = z.enum(["ADMIN", "STAFF"]);

export const usernameSchema = z
  .string({ required_error: "Vui lòng nhập tên đăng nhập" })
  .trim()
  .toLowerCase()
  .min(3, "Tên đăng nhập phải có ít nhất 3 ký tự")
  .max(50, "Tên đăng nhập tối đa 50 ký tự")
  .regex(/^[a-z0-9._-]+$/, "Chỉ dùng chữ thường, số và các ký tự . _ -");

export const passwordSchema = z
  .string({ required_error: "Vui lòng nhập mật khẩu" })
  .min(1, "Vui lòng nhập mật khẩu")
  .max(72, "Mật khẩu tối đa 72 ký tự");

export const nameSchema = z
  .string({ required_error: "Vui lòng nhập tên" })
  .trim()
  .min(2, "Tên phải có ít nhất 2 ký tự")
  .max(120, "Tên tối đa 120 ký tự");

export const createAccountSchema = z.object({
  name: nameSchema,
  username: usernameSchema,
  password: passwordSchema,
  role: roleSchema,
});

export const updateAccountSchema = z.object({
  id: z.string().min(1),
  name: nameSchema,
  role: roleSchema,
});

export const changePasswordSchema = z.object({
  id: z.string().min(1),
  password: passwordSchema,
  confirm: z.string().min(1),
});

// Bỏ trống = null; nhập thì phải là số dương, tối đa 500 cm
const dimensionSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.coerce
    .number({ invalid_type_error: "Nhập số đo bằng cm" })
    .positive("Kích thước phải lớn hơn 0")
    .max(500, "Kích thước tối đa 500 cm")
    .nullable(),
);

// Số nguyên không âm; bỏ trống thì báo lỗi thay vì lặng lẽ thành 0
const countSchema = (label: string, max: number, maxMessage: string) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? Number.NaN : value),
    z.coerce
      .number({ invalid_type_error: `Vui lòng nhập ${label.toLowerCase()}` })
      .int(`${label} phải là số nguyên`)
      .min(0, `${label} không được âm`)
      .max(max, maxMessage),
  );

export const productSchema = z.object({
  name: z
    .string({ required_error: "Vui lòng nhập tên sản phẩm" })
    .trim()
    .min(2, "Tên sản phẩm phải có ít nhất 2 ký tự")
    .max(160, "Tên sản phẩm tối đa 160 ký tự"),
  description: z.string().trim().max(2000, "Mô tả tối đa 2000 ký tự").optional(),
  category: z.string({ required_error: "Chọn danh mục" }).trim().min(1, "Chọn danh mục").max(60),
  lengthCm: dimensionSchema,
  widthCm: dimensionSchema,
  heightCm: dimensionSchema,
  quantity: countSchema("Số lượng", 1_000_000, "Số lượng tối đa 1.000.000"),
  price: countSchema("Giá", 1_000_000_000, "Giá tối đa 1.000.000.000 ₫"),
});

/** Gom lỗi zod thành { tên field: thông báo } để hiện dưới từng ô. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

