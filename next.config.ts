import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Codespaces stuurt verzoeken via een *.app.github.dev-adres door naar localhost.
      // Zonder deze regel weigert Next.js de formulieren (inloggen, seizoen kiezen).
      allowedOrigins: ["localhost:3000", "*.app.github.dev"],
    },
  },
};

export default nextConfig;
