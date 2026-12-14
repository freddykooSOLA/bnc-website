import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BNC Basketball League",
    short_name: "BNC",
    description: "BNC 籃球聯賽：報名、賽程、影片與會員護照",
    start_url: "/zh-hk",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#082a2c",
    theme_color: "#082a2c",
    lang: "zh-HK",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
