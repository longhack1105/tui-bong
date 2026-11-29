import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const username = (process.env.ADMIN_USERNAME ?? "admin").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = process.env.ADMIN_NAME ?? "Quản trị viên";

  if (!username) {
    throw new Error("ADMIN_USERNAME không được để trống");
  }
  if (!password) {
    throw new Error("ADMIN_PASSWORD không được để trống");
  }

  const existing = await db.user.findUnique({ where: { username } });
  if (existing) {
    console.log("Tài khoản " + username + " đã tồn tại, bỏ qua tạo mới.");
    return;
  }

  await db.user.create({
    data: {
      username,
      name,
      role: "ADMIN",
      passwordHash: await bcrypt.hash(password, 12),
    },
  });

  console.log("Đã tạo tài khoản quản trị: " + username);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
