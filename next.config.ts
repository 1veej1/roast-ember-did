import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin Turbopack to this project so it doesn't infer the parent
  // directory as the workspace root from a stray pnpm-lock.yaml.
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Product images are local files under public/products — no remote
  // image domains required.
};

export default nextConfig;
