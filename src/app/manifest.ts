import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Musa Musa Kannike — Codiac",
    short_name: "Codiac",
    description:
      "Musa Musa Kannike (Codiac) — Fullstack Web & Mobile App Developer building web, mobile, and cloud products.",
    start_url: "/",
    display: "standalone",
    background_color: "#121212",
    theme_color: "#FF5A1F",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
