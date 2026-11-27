/* eslint-disable @next/next/no-img-element */
import type { ModelKind } from "@/data/menu";
import { CAT_STYLE } from "./theme";

/**
 * Product photo for a category. White-background shots ("cutout") are blended with
 * mix-blend-multiply so they melt into light posters; real photos fill their box.
 */
export default function Photo({
  kind,
  alt = "",
  className = "",
  priority = false,
  sizes = "(min-width: 1024px) 40vw, 90vw",
  name: nameOverride,
}: {
  kind: ModelKind | "fries";
  /** Use another photo than the category default (full-bleed, e.g. "grill"). */
  name?: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const st = kind in CAT_STYLE ? CAT_STYLE[kind as ModelKind] : null;
  const name = nameOverride ?? st?.photo ?? kind;
  const cutout = nameOverride ? false : (st?.cutout ?? false);
  return (
    <img
      src={`/photos/${name}-640.webp`}
      srcSet={`/photos/${name}-640.webp 640w, /photos/${name}-1200.webp 1200w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={`select-none ${cutout ? "object-contain mix-blend-multiply [mask-image:radial-gradient(closest-side,#000_72%,transparent)]" : "object-cover"} ${className}`}
    />
  );
}
