import { getCategory, getExtra, getSauce, getVariant } from "@/data/menu";
import { SITE } from "@/data/site";
import type { CartItem, Customer } from "./store";
import { unitPrice } from "./store";

// Messages are always written in French so the staff reads one language,
// whatever language the customer uses in the app. WhatsApp formatting:
// *bold*, _italic_. No emojis (brand choice).

const MODE_FR: Record<Customer["mode"], string> = {
  delivery: "Livraison à domicile",
  takeaway: "À emporter",
  onsite: "Sur place",
};

const RULE = "────────────────────";
const SIZE_FR: Record<string, string> = { M: "M", L: "L", XL: "XL" };

export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

/** "27/11/2026 à 01:20" in Morocco time. */
function stamp(date = new Date()) {
  const f = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Casablanca", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} à ${p.hour}:${p.minute}`;
}

const dh = (n: number) => `${n} ${SITE.currency}`;
const host = () => SITE.url.replace(/^https?:\/\//, "");

export function orderMessage(items: CartItem[], c: Customer, meta: { id?: number; discount?: number; promo?: string | null } = {}) {
  const L: string[] = [];
  L.push("*ZO FOOD · NOUVELLE COMMANDE*");
  L.push(meta.id ? `Commande n° *#${meta.id}* · ${stamp()}` : `Commande du ${stamp()}`);
  L.push("");

  L.push("*CLIENT*");
  L.push(`Nom : ${c.name.trim()}`);
  if (c.phone.trim()) L.push(`Téléphone : ${c.phone.trim()}`);
  L.push(`Mode : ${MODE_FR[c.mode]}`);
  if (c.mode === "delivery") L.push(`Adresse : ${c.address.trim()}`);
  L.push(`Heure souhaitée : ${c.when === "asap" ? "Dès que possible" : c.time}`);
  L.push("");

  L.push("*DÉTAIL DE LA COMMANDE*");
  let subtotal = 0;
  let n = 0;
  for (const i of items) {
    const cat = getCategory(i.categoryId);
    const v = getVariant(i.categoryId, i.variantId);
    if (!cat || !v) continue;
    const unit = unitPrice(i);
    const line = unit * i.qty;
    subtotal += line;
    n++;
    L.push(`${n}. *${i.qty} x ${cat.name.fr} ${v.name.fr}*${i.size ? ` · Taille ${SIZE_FR[i.size]}` : ""}`);
    if (i.extras.length) L.push(`    Suppléments : ${i.extras.map((e) => getExtra(e)?.name.fr ?? e).join(", ")}`);
    if (i.sauces.length) L.push(`    Sauces : ${i.sauces.map((s) => getSauce(s)?.name.fr ?? s).join(", ")}`);
    if (i.note.trim()) L.push(`    Remarque : ${i.note.trim()}`);
    L.push(`    _${i.qty > 1 ? `${i.qty} x ${dh(unit)} = ` : ""}${dh(line)}_`);
  }

  L.push(RULE);
  const discount = meta.discount ?? 0;
  if (discount) {
    L.push(`Sous-total : ${dh(subtotal)}`);
    L.push(`Réduction${meta.promo ? ` (code ${meta.promo})` : ""} : -${dh(discount)}`);
  }
  if (c.mode === "delivery") L.push("Livraison : à confirmer");
  L.push(`*TOTAL À PAYER : ${dh(subtotal - discount)}*`);
  L.push(RULE);
  L.push("Merci de confirmer la commande et le délai de préparation.");
  L.push(`_Envoyé depuis ${host()}_`);
  return L.join("\n");
}

export function bookingMessage(b: { name: string; phone: string; date: string; time: string; people: number; note: string }) {
  const d = new Date(`${b.date}T00:00:00`);
  const date = isNaN(d.getTime()) ? b.date : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const L = ["*ZO FOOD · DEMANDE DE RÉSERVATION*", `Envoyée le ${stamp()}`, "", "*CLIENT*", `Nom : ${b.name.trim()}`];
  if (b.phone.trim()) L.push(`Téléphone : ${b.phone.trim()}`);
  L.push("", "*RÉSERVATION*", `Date : ${date}`, `Heure : ${b.time}`, `Nombre de personnes : ${b.people}`);
  if (b.note.trim()) L.push(`Remarque : ${b.note.trim()}`);
  L.push(RULE, "Merci de confirmer la disponibilité de la table.", `_Envoyé depuis ${host()}_`);
  return L.join("\n");
}
