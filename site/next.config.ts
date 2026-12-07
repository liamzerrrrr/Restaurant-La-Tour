import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Le site vit dans le sous-dossier site/ du dépôt : on le dit à Next.
  outputFileTracingRoot: path.join(__dirname),
  poweredByHeader: false,
  async redirects() {
    // Anciennes adresses du site WordPress : redirections permanentes (301) pour garder le référencement.
    return [
      { source: "/decouvrez-montady-gastronomie-cultures-et-nature-pres-du-restaurant-de-la-tour", destination: "/montady", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: "/:chemin*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
