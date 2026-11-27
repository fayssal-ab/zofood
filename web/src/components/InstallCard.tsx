"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useT } from "@/i18n/useT";
import { LogoMark } from "./Logo";
import { useIsClient } from "@/lib/useIsClient";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** "Add to home screen" card. Hidden when already installed. */
export default function InstallCard({ className = "" }: { className?: string }) {
  const { t } = useT();
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [justInstalled, setInstalled] = useState(false);
  const client = useIsClient();
  const standalone = client && (window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);
  const ios = client && /iphone|ipad|ipod/i.test(navigator.userAgent);
  const installed = standalone || justInstalled;

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || (!evt && !ios)) return null;

  return (
    <div className={`flex items-center gap-3 rounded-3xl bg-ink p-4 text-white ${className}`}>
      <LogoMark size={48} />
      <div className="min-w-0 flex-1">
        <p className="font-extrabold">{t("install_title")}</p>
        <p className="text-xs text-white/75">{ios && !evt ? t("install_ios") : t("install_sub")}</p>
      </div>
      {evt && (
        <button
          onClick={async () => {
            await evt.prompt();
            await evt.userChoice;
            setEvt(null);
          }}
          className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-extrabold active:scale-95"
        >
          <Download size={16} /> {t("install_btn")}
        </button>
      )}
    </div>
  );
}
