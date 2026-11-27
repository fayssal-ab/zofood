// Menu of Zo Food (from the restaurant's handwritten menu, Nov 2026). Edit prices / items here.
// Names are given per language: fr (default), en, ar (Modern Standard Arabic), dar (Darija, Arabic script).

export type Locale = "fr" | "en" | "ar" | "dar";
export type L10n = Record<Locale, string>;

export type CategoryId = "tacos" | "pizza" | "pasticcio" | "sandwich" | "burger" | "juice" | "soda";
/** Kept as an alias: components were written against "ModelKind". */
export type ModelKind = CategoryId;

export type Size = "M" | "L" | "XL";
export const SIZES: Size[] = ["M", "L", "XL"];

export interface Variant {
  id: string;
  name: L10n;
  /** Price of the single size (or of size M when `sizes` is set). */
  price: number;
  /** Prices per size (tacos). */
  sizes?: Record<Size, number>;
  /** Photo base name in /public/photos, when the item has its own photo. */
  photo?: string;
  /** Drinks: color dot in lists. */
  color?: string;
  badge?: "best" | "new";
  /** false = sold out today (set from the admin dashboard). */
  available?: boolean;
}

export interface Extra {
  id: string;
  name: L10n;
  price: number;
  /** Photo base name in /public/photos. */
  photo: string;
  available?: boolean;
}

export interface Category {
  id: CategoryId;
  name: L10n;
  tagline: L10n;
  /** Small print (ingredients). */
  note?: L10n;
  /** Customer can pick sauces. */
  sauces: boolean;
  /** Category sold in sizes (M / L / XL). */
  sized?: boolean;
  /** Paid extras available for this category (ids of EXTRAS). */
  extras?: string[];
  variants: Variant[];
}

export interface Sauce {
  id: string;
  name: L10n;
  color: string;
  available?: boolean;
}

const n = (fr: string, en: string, ar: string, dar: string): L10n => ({ fr, en, ar, dar });

export const MAX_SAUCES = 2;

export const SAUCES: Sauce[] = [
  { id: "biggy", name: n("Biggy", "Biggy", "بيغي", "بيݣي"), color: "#f0c879" },
  { id: "algerienne", name: n("Algérienne", "Algerian", "جزائرية", "دزيرية"), color: "#e8a33a" },
  { id: "chili-thai", name: n("Chili thaï (piquante)", "Thai chili (hot)", "تشيلي تايلندي (حارة)", "شيلي تاي (حارة)"), color: "#d4361c" },
];

export const EXTRAS: Extra[] = [
  { id: "frites", name: n("Supplément frites", "Extra fries", "بطاطس إضافية", "زيادة الفريت"), price: 7, photo: "extra-fries" },
  { id: "gratine", name: n("Gratiné (fromage)", "Gratinated (cheese)", "مغطى بالجبن", "ݣراتيني (فرماج)"), price: 8, photo: "extra-gratine" },
  { id: "sauce-fromage", name: n("Supplément sauce fromagère", "Extra cheese sauce", "صلصة جبن إضافية", "زيادة صوص الفرماج"), price: 2, photo: "extra-sauce" },
];

const sized = (m: number, l: number, xl: number) => ({ price: m, sizes: { M: m, L: l, XL: xl } });

export const MENU: Category[] = [
  {
    id: "tacos",
    name: n("Tacos", "Tacos", "تاكوس", "طاكوس"),
    tagline: n("Grillé, croustillant, généreux", "Grilled, crispy, generous", "مشوي، مقرمش وسخي", "مشوي، كيقرمش وعامر"),
    note: n(
      "Sauce maison fromagère + sauce au choix, frites à l'intérieur",
      "House cheese sauce + sauce of your choice, fries inside",
      "صلصة الجبن الخاصة + صلصة من اختيارك، بطاطس مقلية في الداخل",
      "صوص فرماج ديال الدار + صوص لي بغيتي، والفريت لداخل"
    ),
    sauces: true,
    sized: true,
    extras: ["frites", "gratine", "sauce-fromage"],
    variants: [
      { id: "poulet", photo: "tacos-real", name: n("Poulet", "Chicken", "دجاج", "دجاج"), ...sized(30, 40, 50) },
      { id: "viande-hachee", photo: "tacos-plate", name: n("Viande hachée", "Ground beef", "لحم مفروم", "كفتة"), ...sized(35, 45, 55) },
      { id: "nugget", photo: "tacos-real", name: n("Nugget", "Nugget", "ناغتس", "نوݣي"), ...sized(35, 45, 55) },
      { id: "cordon-bleu", photo: "tacos-plate", name: n("Cordon bleu", "Cordon bleu", "كوردون بلو", "كوردون بلو"), ...sized(38, 48, 58) },
      { id: "crispy", photo: "tacos-wrap", name: n("Crispy", "Crispy", "كريسبي", "كريسبي"), ...sized(35, 45, 55) },
      { id: "mixte", photo: "tacos-wrap", name: n("Mixte", "Mixed", "مختلط", "ميكسط"), ...sized(38, 48, 58) },
      { id: "jambon", photo: "tacos-real", name: n("Jambon", "Ham", "جامبون", "جامبون"), ...sized(40, 50, 60), badge: "new" },
      { id: "zofood", photo: "grill", name: n("Zofood", "Zofood", "زوفود", "زوفود"), ...sized(43, 53, 63), badge: "best" },
    ],
  },
  {
    id: "pizza",
    name: n("Pizza", "Pizza", "بيتزا", "بيتزا"),
    tagline: n("Pâte dorée, fromage filant", "Golden crust, stretchy cheese", "عجينة ذهبية وجبن ذائب", "عجينة مقرمشة وفرماج كيتمطط"),
    note: n(
      "Poivron, olive noire, sauce tomate, ingrédient, fromage",
      "Pepper, black olive, tomato sauce, topping, cheese",
      "فلفل، زيتون أسود، صلصة طماطم، الحشوة، جبن",
      "فلفلة، زيتون كحل، صوص مطيشة، الحشوة، فرماج"
    ),
    sauces: false,
    variants: [
      { id: "margherita", photo: "pizza-margherita", name: n("Margherita", "Margherita", "مارغريتا", "مارݣريطا"), price: 24 },
      { id: "thon", photo: "pizza-thon", name: n("Thon", "Tuna", "تونة", "طون"), price: 30 },
      { id: "poulet", photo: "pizza-poulet", name: n("Poulet", "Chicken", "دجاج", "دجاج"), price: 35 },
      { id: "viande-hachee", photo: "pizza-viande", name: n("Viande hachée", "Ground beef", "لحم مفروم", "كفتة"), price: 40 },
      { id: "charcuterie", photo: "pizza-charcuterie", name: n("Charcuterie", "Cold cuts", "لحوم مقددة", "شاركيتري"), price: 40 },
      { id: "quatre-saisons", photo: "pizza-4saisons", name: n("Quatre saisons", "Four seasons", "الفصول الأربعة", "كاتر سيزون"), price: 45 },
      { id: "royale", photo: "pizza", name: n("Royale", "Royale", "رويال", "رويال"), price: 50, badge: "best" },
    ],
  },
  {
    id: "pasticcio",
    name: n("Pasticcio", "Pasticcio", "باستيتشيو", "باستيتشيو"),
    tagline: n("Gratiné au four, bien fondant", "Oven-baked, melty", "مخبوز في الفرن وذائب", "مطيب فالفران وكيدوب"),
    note: n("Ingrédient, frites, sauce au choix", "Topping, fries, sauce of your choice", "الحشوة، بطاطس، صلصة من اختيارك", "الحشوة، الفريت، صوص لي بغيتي"),
    sauces: true,
    variants: [
      { id: "poulet", photo: "pasticcio", name: n("Poulet", "Chicken", "دجاج", "دجاج"), price: 40 },
      { id: "viande-hachee", photo: "pasticcio-viande", name: n("Viande hachée", "Ground beef", "لحم مفروم", "كفتة"), price: 45 },
      { id: "dinde-fumee", photo: "pasticcio-dinde", name: n("Dinde fumée", "Smoked turkey", "ديك رومي مدخن", "بيبي مفوّر"), price: 45 },
      { id: "mixte", photo: "pasticcio-mixte", name: n("Mixte", "Mixed", "مختلط", "ميكسط"), price: 45, badge: "new" },
    ],
  },
  {
    id: "sandwich",
    name: n("Sandwichs", "Sandwiches", "سندويتشات", "صنادويشات"),
    tagline: n("Le classique, bien garni", "The classic, well filled", "الكلاسيكي، محشو جيداً", "الكلاسيك، عامر مزيان"),
    note: n("Laitue, tomate, oignon, cornichon, sauce", "Lettuce, tomato, onion, pickle, sauce", "خس، طماطم، بصل، خيار مخلل، صلصة", "خس، مطيشة، بصلة، خيار مرقد، صوص"),
    sauces: true,
    variants: [
      { id: "poulet", photo: "sandwich-poulet", name: n("Poulet", "Chicken", "دجاج", "دجاج"), price: 25 },
      { id: "thon", photo: "sandwich-thon", name: n("Thon", "Tuna", "تونة", "طون"), price: 25 },
      { id: "viande-hachee", photo: "sandwich-viande", name: n("Viande hachée", "Ground beef", "لحم مفروم", "كفتة"), price: 28 },
      { id: "charcuterie", photo: "sandwich", name: n("Charcuterie", "Cold cuts", "لحوم مقددة", "شاركيتري"), price: 28 },
      { id: "mixte", photo: "sandwich", name: n("Mixte", "Mixed", "مختلط", "ميكسط"), price: 28 },
    ],
  },
  // TODO(real data): burger prices were not on the handwritten menu.
  {
    id: "burger",
    name: n("Burgers", "Burgers", "برغر", "بورݣر"),
    tagline: n("Pain moelleux, bien chargé", "Soft bun, fully loaded", "خبز طري ومحشو", "خبز رطب وعامر"),
    note: n("Laitue, tomate, oignon, cornichon, sauce", "Lettuce, tomato, onion, pickle, sauce", "خس، طماطم، بصل، خيار مخلل، صلصة", "خس، مطيشة، بصلة، خيار مرقد، صوص"),
    sauces: true,
    variants: [
      { id: "cheese", name: n("Cheese burger", "Cheeseburger", "تشيز برغر", "تشيز بورݣر"), price: 30, photo: "burger" },
      { id: "crispy", name: n("Crispy burger", "Crispy burger", "كريسبي برغر", "كريسبي بورݣر"), price: 32, photo: "crispy" },
    ],
  },
  {
    id: "juice",
    name: n("Jus frais", "Fresh juices", "عصائر طازجة", "العصاير"),
    tagline: n("Pressés à la minute", "Freshly squeezed", "معصورة في الحين", "معصورين فالبلاصة"),
    sauces: false,
    variants: [
      { id: "orange", photo: "juice", name: n("Orange", "Orange", "برتقال", "ليمون"), price: 15, color: "#ff9a1f" },
      { id: "fruit-de-saison", photo: "juice-saison", name: n("Fruit de saison", "Seasonal fruit", "فاكهة الموسم", "فاكية الوقت"), price: 20, color: "#e0384b" },
      { id: "panache", photo: "juice-panache", name: n("Panaché", "Mixed fruit", "كوكتيل فواكه", "باناشي"), price: 22, color: "#f0b25a", badge: "best" },
    ],
  },
  // TODO(real data): soft drinks list and prices were not on the handwritten menu.
  {
    id: "soda",
    name: n("Boissons gazeuses", "Soft drinks", "مشروبات غازية", "المونادا"),
    tagline: n("Bien fraîches", "Ice cold", "باردة جداً", "باردين مزيان"),
    sauces: false,
    variants: [
      { id: "canette", photo: "soda", name: n("Canette 33cl", "Can 33cl", "علبة 33 سل", "كانيط 33"), price: 8, color: "#c8102e" },
      { id: "bouteille", photo: "soda-bouteille", name: n("Bouteille 1L", "Bottle 1L", "قنينة 1 لتر", "قرعة 1 لتر"), price: 15, color: "#2e9e4f" },
      { id: "eau", photo: "soda-eau", name: n("Eau minérale 50cl", "Water 50cl", "ماء معدني 50 سل", "الما 50"), price: 5, color: "#5bb6e8" },
    ],
  },
];

/* Live menu registry: starts with the menu above (works offline / before the API answers),
   then replaced by the database menu from /api/menu (see lib/menuStore). */
let live: { categories: Category[]; extras: Extra[]; sauces: Sauce[] } = { categories: MENU, extras: EXTRAS, sauces: SAUCES };
export function setLiveMenu(m: typeof live) {
  live = m;
}

export const getCategory = (id: string) => live.categories.find((c) => c.id === id);
export const getVariant = (catId: string, variantId: string) => getCategory(catId)?.variants.find((v) => v.id === variantId);
export const getSauce = (id: string) => live.sauces.find((s) => s.id === id);
export const getExtra = (id: string) => live.extras.find((e) => e.id === id);

export const minPrice = (c: Category) => Math.min(...c.variants.map((v) => v.price));
export const variantPrice = (v: Variant, size?: Size) => (size && v.sizes ? v.sizes[size] : v.price);
