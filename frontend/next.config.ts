import type { NextConfig } from "next";

import { getApiOrigin } from "./src/config/api-origin";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${getApiOrigin()}/api/:path*` }];
  },
};

export default nextConfig;
