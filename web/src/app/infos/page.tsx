"use client";

import Link from "next/link";
import { Clock, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { SITE } from "@/data/site";
import { useT } from "@/i18n/useT";
import { useStore } from "@/lib/store";
import { LOCALES } from "@/i18n/dict";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/Form";
import InstallCard from "@/components/InstallCard";
import ShareCard from "@/components/ShareCard";

export default function InfoPage() {
  const { t, locale } = useT();
  const setLocale = useStore((s) => s.setLocale);

  return (
    <div className="px-4 lg:mx-auto lg:max-w-7xl lg:px-8 lg:pt-6">
      <h1 className="font-display mt-4 text-3xl text-ink lg:text-6xl">{t("info_title")}</h1>

      <div className="lg:mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
      <div>
      <div className="mt-4 grid gap-3 lg:mt-0">
        <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-3xl border border-line bg-card p-4 active:scale-[0.98]">
          <Icon><MapPin size={20} /></Icon>
          <div className="flex-1">
            <p className="text-xs font-extrabold uppercase text-ink-soft">{t("info_address")}</p>
            <p className="font-extrabold text-ink">{SITE.address}</p>
            <p className="text-sm font-bold text-brand">{t("open_maps")}</p>
          </div>
        </a>

        <a href={waLink("Salam Zo Food")} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-3xl border border-line bg-card p-4 active:scale-[0.98]">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-wa/15 text-wa">
            <WhatsAppIcon />
          </span>
          <div className="flex-1">
            <p className="text-xs font-extrabold uppercase text-ink-soft">{t("info_contact")}</p>
            <p className="font-extrabold tabular-nums text-ink" dir="ltr">
              {SITE.whatsappDisplay}
            </p>
          </div>
        </a>

        <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-3xl border border-line bg-card p-4 active:scale-[0.98]">
          <Icon><InstagramIcon /></Icon>
          <p className="flex-1 font-extrabold text-ink" dir="ltr">
            @{SITE.instagram}
          </p>
        </a>

        <div className="flex items-center gap-3 rounded-3xl border border-line bg-card p-4">
          <Icon><Clock size={20} /></Icon>
          <div>
            <p className="text-xs font-extrabold uppercase text-ink-soft">{t("info_hours")}</p>
            <p className="font-bold text-ink">{t("info_hours_val")}</p>
          </div>
        </div>
      </div>

      <h2 className="mt-6 text-sm font-extrabold uppercase text-ink-soft">{t("info_also")}</h2>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <a href={SITE.glovoUrl} target="_blank" rel="noopener" className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#ffc244] py-3 font-extrabold text-[#00a082]">
          Glovo <ExternalLink size={14} />
        </a>
        <a href={SITE.yassirUrl} target="_blank" rel="noopener" className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#6d1ed4] py-3 font-extrabold text-white">
          Yassir <ExternalLink size={14} />
        </a>
      </div>

      </div>
      <div>
      <h2 className="mt-6 text-sm font-extrabold uppercase text-ink-soft lg:mt-0">{t("language")}</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {LOCALES.map((l) => (
          <button
            key={l.id}
            dir={l.dir}
            onClick={() => setLocale(l.id)}
            aria-pressed={locale === l.id}
            className={`rounded-2xl border-2 py-3 font-extrabold transition active:scale-95 ${locale === l.id ? "border-brand bg-brand-soft text-brand" : "border-line bg-card text-ink"}`}
          >
            {l.label}
          </button>
        ))}
      </div>

      <ShareCard className="mt-6" />
      <InstallCard className="mt-3" />
      </div>
      </div>

      <Link href="/confidentialite/" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-bold text-ink-soft underline">
        <ShieldCheck size={16} /> {t("privacy")}
      </Link>
      <p className="mt-2 text-center text-xs text-ink-soft">© {SITE.name} · {SITE.city}</p>
    </div>
  );
}

function Icon({ children }: { children: React.ReactNode }) {
  return <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">{children}</span>;
}

function InstagramIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}
