/**
 * Everything a shopper reads that depends on how the business actually runs.
 * Edit these values before going live; nothing here is verified.
 */
export const BRAND = {
  name: "Itsuki Studio",
  email: "hello@itsukistudio.in",
  /** Digits only with country code, e.g. "919876543210". Leave empty to hide the WhatsApp button. */
  whatsapp: "",
  /** Link to your WhatsApp Channel (Updates tab). Leave empty to hide the "Join our WhatsApp channel" link. */
  whatsappChannel: "",
  instagram: "https://www.instagram.com/itsuki_studio_/",
  /** Where you ship. Used in the marquee, trust strip and FAQ. */
  shipsTo: "across India",
  /** How long an order takes to print and dispatch. */
  makeTime: "5–7 days",
  material: "plant-based PLA",
};

export const SHADE_COLOURS = [
  { id: "lavender", name: "Lavender", hex: "#c9b2f0" },
  { id: "ocean-blue", name: "Ocean blue", hex: "#5b8cb8" },
  { id: "white", name: "White", hex: "#f7f4ee" },
  { id: "transparent", name: "Transparent", hex: "#eef4f3" },
] as const;

export const BASE_COLOURS = [
  { id: "matte-black", name: "Matte black", hex: "#1f1e1c" },
  { id: "wooden-brown", name: "Wooden brown", hex: "#6b4429" },
] as const;

export const SIZES = ["Bedside (≈20 cm)", "Table (≈28 cm)", "Statement (≈36 cm)"] as const;

export const FAQS = [
  {
    q: "Is every lamp made to order?",
    a: `Yes. Your lamp is printed after you order, then hand-finished and checked before it leaves the studio. Printing and finishing take about ${BRAND.makeTime}.`,
  },
  {
    q: "Can I choose my own colours or pattern?",
    a: "Absolutely — that's what we love doing. Pick a shade, base colour and size right on the lamp's card in the collection, or describe your idea on WhatsApp and we'll reply with a mock-up.",
  },
  {
    q: "Is a bulb included, and what light does it give?",
    a: "Each lamp is designed around a warm-white LED bulb, which stays cool to the touch, so the printed shade is safe for everyday use.",
  },
  {
    q: "Where do you deliver, and how do I order?",
    a: `We ship ${BRAND.shipsTo}, packed carefully so your lamp arrives the way it left us. We take orders directly on WhatsApp — message us or join our WhatsApp channel to get started.`,
  },
];
