import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CSQ Vila do Mar",
    short_name: "Vila do Mar",
    description: "Beachfront residences in João Pessoa, Brazil",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f6f5",
    theme_color: "#0c5552",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
