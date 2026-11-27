import type { ModelKind } from "@/data/menu";

export interface CatStyle {
  /** Poster background. */
  bg: string;
  fg: string;
  accent: string;
  /** Big outlined word printed behind the food. */
  word: string;
  /** Photo base name in /public/photos (…-640.webp / …-1200.webp). */
  photo: string;
  /** Photo on a white background → blended onto a light poster (mix-blend-multiply). */
  cutout: boolean;
}

export const CAT_STYLE: Record<ModelKind, CatStyle> = {
  tacos: { bg: "#1d0e04", fg: "#fff", accent: "#f26b1d", word: "TACOS", photo: "tacos-real", cutout: false },
  pizza: { bg: "#1d0e04", fg: "#fff", accent: "#ffc53d", word: "PIZZA", photo: "pizza", cutout: false },
  pasticcio: { bg: "#1d0e04", fg: "#fff", accent: "#ff8a3d", word: "GRATIN", photo: "pasticcio", cutout: false },
  sandwich: { bg: "#1d0e04", fg: "#fff", accent: "#f26b1d", word: "SANDWICH", photo: "sandwich", cutout: false },
  burger: { bg: "#1d0e04", fg: "#fff", accent: "#ffc53d", word: "BURGER", photo: "burger", cutout: false },
  juice: { bg: "#1d0e04", fg: "#fff", accent: "#ffc53d", word: "FRESH", photo: "juice", cutout: false },
  soda: { bg: "#1d0e04", fg: "#fff", accent: "#5bd1ff", word: "COLD", photo: "soda", cutout: false },
};

export const isDrink = (k: string) => k === "juice" || k === "soda";
