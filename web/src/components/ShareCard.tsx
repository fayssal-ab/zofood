"use client";

import { Share2 } from "lucide-react";
import { SITE } from "@/data/site";
import { useT } from "@/i18n/useT";
import { useToast } from "./Toast";
import QrCode from "./QrCode";

export default function ShareCard({ className = "" }: { className?: string }) {
  const { t } = useT();
  const toast = useToast((s) => s.show);

  const share = async () => {
    const data = { title: "Zo Food", text: "Tacos & snack à Rabat", url: SITE.url };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(SITE.url);
      toast("Lien copié");
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div className={`relative overflow-hidden rounded-[28px] bg-brand p-4 text-white ${className}`}>
      <span className="outline-word pointer-events-none absolute -bottom-4 -end-2 text-[90px]" aria-hidden dir="ltr">SCAN</span>
      <div className="relative flex items-center gap-4">
        <div className="shrink-0 rounded-2xl bg-white p-1.5 shadow-xl">
          <QrCode value={SITE.url} size={112} />
        </div>
        <div className="min-w-0">
          <p className="font-display text-2xl leading-none">{t("share_title")}</p>
          <p className="mt-1 text-xs font-semibold text-white/85">{t("share_sub")}</p>
          <button onClick={share} className="mt-3 flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-extrabold active:scale-95">
            <Share2 size={16} /> {t("share_btn")}
          </button>
        </div>
      </div>
    </div>
  );
}
