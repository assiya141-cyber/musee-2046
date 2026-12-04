import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 90 for the hero photo: its fine architectural detail suffers at the default 75.
    qualities: [75, 90],
    // AVIF first, then WebP (reference/PROMPT-redesign.md phase 6).
    formats: ["image/avif", "image/webp"],
  },
  /*
   * One museum, one path: the halls' old 3D rooms (/collections/<hall>) lead
   * to their corridors (/salle/<id>). Their files stay, and these redirects
   * are temporary (307), so the team can undo this in one place. The
   * humanity hall keeps its room until it has a corridor of pieces.
   */
  async redirects() {
    const rooms: Record<string, string> = {
      ia: "ai",
      espace: "space",
      medecine: "medicine",
      environnement: "environment",
      inventions: "future-inventions",
    };
    return Object.entries(rooms).map(([slug, id]) => ({
      source: `/:lang(fr|ar|en)/collections/${slug}`,
      destination: `/:lang/salle/${id}`,
      permanent: false,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
