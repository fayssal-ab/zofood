import type { Metadata } from "next";
import { SITE } from "@/data/site";

export const metadata: Metadata = { title: "Confidentialité · Zo Food" };

// Privacy policy (required for the Google Play listing). Kept in French + English.
export default function PrivacyPage() {
  return (
    <article className="prose-sm px-5 py-6 text-ink">
      <h1 className="font-display text-3xl">Politique de confidentialité</h1>
      <p className="mt-1 text-xs text-ink-soft">Dernière mise à jour : novembre 2026</p>

      <h2 className="mt-5 text-lg font-extrabold">Données collectées</h2>
      <p className="mt-1">
        L’application {SITE.name} ne crée pas de compte et n’envoie aucune donnée à un serveur. Votre panier, votre langue et les informations que vous
        saisissez (nom, téléphone, adresse) sont enregistrés uniquement sur votre appareil, pour vous éviter de les retaper.
      </p>

      <h2 className="mt-4 text-lg font-extrabold">Commandes et réservations</h2>
      <p className="mt-1">
        Quand vous appuyez sur « Commander sur WhatsApp » ou « Réserver sur WhatsApp », l’application ouvre WhatsApp avec un message pré-rempli. Le
        message n’est envoyé que si vous le validez vous-même dans WhatsApp. Son traitement relève alors de WhatsApp et du restaurant.
      </p>

      <h2 className="mt-4 text-lg font-extrabold">Suppression</h2>
      <p className="mt-1">Vous pouvez effacer ces données à tout moment en vidant les données du site / de l’application dans les réglages de votre téléphone.</p>

      <h2 className="mt-4 text-lg font-extrabold">Contact</h2>
      <p className="mt-1">
        WhatsApp : <span dir="ltr">{SITE.whatsappDisplay}</span> · Instagram : @{SITE.instagram}
      </p>

      <hr className="my-6 border-line" />

      <h2 className="text-lg font-extrabold">Privacy policy (English)</h2>
      <p className="mt-1">
        {SITE.name} has no accounts and sends no data to any server. Your cart, language and the details you type (name, phone, address) are stored only on
        your device. Orders and bookings open WhatsApp with a pre-filled message that is only sent if you confirm it in WhatsApp. You can delete this data
        anytime by clearing the app / site data in your phone settings.
      </p>
    </article>
  );
}
