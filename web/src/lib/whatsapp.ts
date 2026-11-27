import { getCategory, getExtra, getSauce, getVariant } from "@/data/menu";
import { SITE } from "@/data/site";
import type { CartItem, Customer } from "./store";
import { unitPrice } from "./store";

// Messages are always written in French so the staff reads one language,
// whatever language the customer uses in the app.

const MODE_FR: Record<Customer["mode"], string> = {
  delivery: "Livraison",
  takeaway: "À emporter",
  onsite: "Sur place",
};

export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export function orderMessage(items: CartItem[], c: Customer) {
  const lines: string[] = ["*NOUVELLE COMMANDE · ZO FOOD*", ""];
  let total = 0;
  for (const i of items) {
    const cat = getCategory(i.categoryId);
    const v = getVariant(i.categoryId, i.variantId);
    if (!cat || !v) continue;
    const price = unitPrice(i) * i.qty;
    total += price;
    lines.push(`- ${i.qty} x ${cat.name.fr} ${v.name.fr}${i.size ? ` (${i.size})` : ""} : ${price} ${SITE.currency}`);
    if (i.extras.length) lines.push(`   Suppléments : ${i.extras.map((e) => getExtra(e)?.name.fr ?? e).join(", ")}`);
    if (i.sauces.length) lines.push(`   Sauces : ${i.sauces.map((s) => getSauce(s)?.name.fr ?? s).join(", ")}`);
    if (i.note.trim()) lines.push(`   Remarque : ${i.note.trim()}`);
  }
  lines.push("", `*Total : ${total} ${SITE.currency}*`);
  if (c.mode === "delivery") lines.push("(+ frais de livraison à confirmer)");
  lines.push("", `*Nom :* ${c.name.trim()}`);
  if (c.phone.trim()) lines.push(`*Tél :* ${c.phone.trim()}`);
  lines.push(`*Mode :* ${MODE_FR[c.mode]}`);
  if (c.mode === "delivery") lines.push(`*Adresse :* ${c.address.trim()}`);
  lines.push(`*Quand :* ${c.when === "asap" ? "Dès que possible" : c.time}`);
  return lines.join("\n");
}

export function bookingMessage(b: { name: string; phone: string; date: string; time: string; people: number; note: string }) {
  const d = new Date(`${b.date}T00:00:00`);
  const date = isNaN(d.getTime())
    ? b.date
    : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const lines = ["*RÉSERVATION · ZO FOOD*", "", `*Nom :* ${b.name.trim()}`];
  if (b.phone.trim()) lines.push(`*Tél :* ${b.phone.trim()}`);
  lines.push(`*Date :* ${date}`, `*Heure :* ${b.time}`, `*Personnes :* ${b.people}`);
  if (b.note.trim()) lines.push(`*Remarque :* ${b.note.trim()}`);
  lines.push("", "Merci de confirmer.");
  return lines.join("\n");
}
