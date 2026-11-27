"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { SITE } from "@/data/site";
import { useT } from "@/i18n/useT";
import { waLink } from "@/lib/whatsapp";
import { LogoMark } from "./Logo";
import { WhatsAppIcon } from "./Form";
import QrCode from "./QrCode";

/** Desktop-only footer (mobile has the tab bar and the Infos page). */
export default function Footer() {
  const { t } = useT();
  return (
    <footer className="mt-20 hidden bg-[#1d0e04] text-white lg:block">
      <div className="relative mx-auto grid max-w-7xl grid-cols-[1.3fr_1fr_1fr_auto] gap-10 overflow-hidden px-8 py-14">
        <span className="outline-word pointer-events-none absolute -bottom-10 end-0 text-[180px] opacity-50" aria-hidden dir="ltr">
          ZO FOOD
        </span>
        <div className="relative">
          <div className="flex items-center gap-3">
            <LogoMark size={52} />
            <span className="font-display text-4xl" dir="ltr">
              Zo<span className="text-brand">Food</span>
            </span>
          </div>
          <p className="mt-3 max-w-xs text-white/70">{t("hero_sub")}</p>
        </div>
        <div className="relative">
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">{t("info_address")}</p>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="mt-2 flex items-start gap-2 font-bold hover:text-gold">
            <MapPin size={18} className="mt-0.5 shrink-0" /> {SITE.address}
          </a>
          <p className="mt-5 text-xs font-extrabold uppercase tracking-widest text-brand">{t("info_contact")}</p>
          <a href={waLink("Salam Zo Food")} target="_blank" rel="noopener" className="mt-2 flex items-center gap-2 font-bold hover:text-gold" dir="ltr">
            <WhatsAppIcon size={18} /> {SITE.whatsappDisplay}
          </a>
          <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener" className="mt-2 block font-bold hover:text-gold" dir="ltr">
            @{SITE.instagram}
          </a>
        </div>
        <nav className="relative flex flex-col gap-2 font-bold">
          <Link href="/menu/" className="hover:text-gold">{t("nav_menu")}</Link>
          <Link href="/reservation/" className="hover:text-gold">{t("booking_title")}</Link>
          <Link href="/infos/" className="hover:text-gold">{t("info_title")}</Link>
          <Link href="/confidentialite/" className="text-white/60 hover:text-gold">{t("privacy")}</Link>
        </nav>
        <div className="relative flex flex-col items-center gap-2">
          <div className="rounded-2xl bg-white p-2">
            <QrCode value={SITE.url} size={120} />
          </div>
          <p className="text-xs font-bold text-white/70">{t("share_title")}</p>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {SITE.name} · {SITE.city}
      </p>
    </footer>
  );
}
