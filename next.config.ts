import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "192.168.*",
    "10.*",
    "172.16.*",
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
