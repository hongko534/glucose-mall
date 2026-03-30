import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ hostname: "images.unsplash.com" }],
  },
  // better-sqlite3 네이티브 모듈을 서버리스 번들에 포함
  serverExternalPackages: ["better-sqlite3"],
  // DB 파일을 서버리스 함수에 포함
  outputFileTracingIncludes: {
    "/api/**": ["./glucose-mall.db"],
  },
};

export default nextConfig;
