import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Chrome may request the default favicon before the streamed metadata arrives.
  rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
};
export default nextConfig;
