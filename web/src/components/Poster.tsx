"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ModelKind } from "@/data/menu";
import { CAT_STYLE } from "./theme";
import Photo from "./Photo";

/**
 * Flyer-style poster: food photo + giant outlined word + content on top.
 * Light posters use cut-out photos; dark posters use full-bleed photos with a gradient.
 */
export default function Poster({
  kind,
  className = "",
  wordSize = "text-[120px]",
  priority,
  sizes,
  photo,
  photoBox = "absolute inset-x-[4%] bottom-[2%] top-[18%]",
  shade = "bg-gradient-to-t from-[#1d0e04] via-[#1d0e04]/45 to-[#1d0e04]/10",
  children,
}: {
  kind: ModelKind;
  className?: string;
  wordSize?: string;
  priority?: boolean;
  sizes?: string;
  /** Full-bleed photo replacing the category default. */
  photo?: string;
  /** Position of a cut-out photo. */
  photoBox?: string;
  /** Gradient over a full-bleed photo. */
  shade?: string;
  children?: React.ReactNode;
}) {
  const st = photo ? { ...CAT_STYLE[kind], cutout: false, bg: "#1d0e04", fg: "#fff" } : CAT_STYLE[kind];
  return (
    <div className={`relative isolate overflow-hidden ${className}`} style={{ background: st.bg, color: st.fg }}>
      {st.cutout ? (
        <>
          <span
            className={`outline-word pointer-events-none absolute inset-x-0 top-[8%] text-center ${wordSize}`}
            style={{ WebkitTextStrokeColor: st.accent, opacity: 0.35 }}
            aria-hidden
            dir="ltr"
          >
            {st.word}
          </span>
          <div className={photoBox}>
            <Photo kind={kind} priority={priority} sizes={sizes} className="h-full w-full" />
          </div>
        </>
      ) : (
        <>
          {/* Cross-fade when the photo changes (e.g. picking another drink in the product sheet). */}
          <AnimatePresence initial={false}>
            <motion.div
              key={photo ?? kind}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Photo kind={kind} name={photo} priority={priority} sizes={sizes} className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
          <div className={`absolute inset-0 ${shade}`} />
          <span className={`outline-word pointer-events-none absolute inset-x-0 top-[6%] text-center ${wordSize}`} aria-hidden dir="ltr">
            {st.word}
          </span>
        </>
      )}
      <div className="relative h-full">{children}</div>
    </div>
  );
}
