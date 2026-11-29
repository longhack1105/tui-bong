import type { Metadata } from "next";
import "~/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Túi Bóng — Túi nilon & đồ dùng một lần",
    template: "%s | Túi Bóng",
  },
  description: "Túi nilon HDPE, LDPE, PP, hộp xốp và đồ dùng một lần cho shop, quán ăn.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
