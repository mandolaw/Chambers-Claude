import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Chambers",
    short_name: "Chambers",
    description: "A cell for men to fight the noonday demon.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0B0B09",
    theme_color: "#0B0B09",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
