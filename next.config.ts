import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    // Server Action mặc định chỉ nhận 1MB, không đủ cho ảnh đại diện + nhiều ảnh phụ
    // (tối đa 1 + 8 ảnh, mỗi ảnh 3MB)
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
};

export default nextConfig;
