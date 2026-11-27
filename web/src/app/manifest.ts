import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Zo Food · Tacos & Snack Rabat",
    short_name: "Zo Food",
    description: "Tacos, pizzas, pasticcio, burgers et sandwichs. Commandez et réservez sur WhatsApp.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff6ea",
    theme_color: "#f26b1d",
    lang: "fr",
    dir: "auto",
    categories: ["food", "shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Menu", url: "/menu/", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Réserver", url: "/reservation/", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
