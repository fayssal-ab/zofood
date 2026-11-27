"use client";

// Printable QR stickers for the tables / counter / flyer. Open /qr/ and print (A4).
import { Printer } from "lucide-react";
import { SITE } from "@/data/site";
import { LogoMark } from "@/components/Logo";
import QrCode from "@/components/QrCode";
import { waLink } from "@/lib/whatsapp";

function Sticker({ variant }: { variant: "menu" | "whatsapp" }) {
  const menu = variant === "menu";
  return (
    <div className="relative flex aspect-[3/4] flex-col items-center overflow-hidden rounded-[28px] bg-[#1d0e04] p-6 text-white print:break-inside-avoid">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(242,107,29,0.55),transparent_65%)]" />
      <span className="outline-word pointer-events-none absolute bottom-2 text-[110px]" aria-hidden>
        {menu ? "MENU" : "ORDER"}
      </span>
      <div className="relative flex items-center gap-2">
        <LogoMark size={46} />
        <span className="font-display text-3xl">
          Zo<span className="text-brand">Food</span>
        </span>
      </div>
      <p className="font-display relative mt-4 text-center text-[30px] leading-none">{menu ? "Scannez le menu" : "Commandez sur WhatsApp"}</p>
      <p className="relative mt-1 text-center text-lg font-bold text-white/80" dir="rtl" style={{ fontFamily: "var(--font-baloo)" }}>
        {menu ? "سكاني وشوف المنيو" : "كوموندي فواتساب"}
      </p>
      <div className="relative mt-5 rounded-[22px] bg-white p-3 shadow-2xl">
        <QrCode value={menu ? `${SITE.url}/menu/` : waLink("Salam Zo Food")} size={210} />
      </div>
      <p className="relative mt-auto pt-4 text-center text-sm font-bold text-white/80">
        {menu ? "Tacos · Pizza · Pasticcio · Burgers" : SITE.whatsappDisplay} · Livraison
      </p>
    </div>
  );
}

export default function QrPage() {
  return (
    <div className="min-h-dvh bg-[#f6e7d6] p-4 print:bg-white print:p-0">
      <div className="mx-auto max-w-[820px]">
        <div className="mb-4 flex items-center justify-between print:hidden">
          <h1 className="font-display text-2xl text-ink">QR codes · stickers</h1>
          <button onClick={() => window.print()} className="flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-extrabold text-white active:scale-95">
            <Printer size={18} /> Imprimer
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
          <Sticker variant="menu" />
          <Sticker variant="whatsapp" />
        </div>
      </div>
      <style>{`@media print { @page { size: A4; margin: 12mm; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
    </div>
  );
}
