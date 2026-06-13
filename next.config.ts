import type { NextConfig } from "next";

const API_TARGET = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3002";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/ota/:path*",
        destination: `${API_TARGET}/ota/:path*`,
      },
    ];
  },
};

export default nextConfig;
