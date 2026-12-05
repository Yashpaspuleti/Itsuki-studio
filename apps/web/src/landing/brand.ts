/**
 * Everything a shopper reads that depends on how the business actually runs.
 * Edit these values before going live; nothing here is verified.
 */
export const BRAND = {
  name: "Itsuki Studio",
  email: "hello@itsukistudio.in",
  /** Digits only with country code, e.g. "919876543210". Leave empty to hide the WhatsApp button. */
  whatsapp: "",
  instagram: "https://instagram.com",
  /** Where you ship. Used in the marquee, trust strip and FAQ. */
  shipsTo: "across India",
  /** How long an order takes to print and dispatch. */
  makeTime: "5–7 days",
  material: "plant-based PLA",
};

export const SHADE_COLOURS = [
  { id: "ivory", name: "Warm ivory", hex: "#f4e3c6" },
  { id: "lavender", name: "Lavender", hex: "#c9b2f0" },
  { id: "blush", name: "Blush", hex: "#f1b9a8" },
  { id: "sage", name: "Sage", hex: "#b9cfa4" },
  { id: "sky", name: "Mist blue", hex: "#a9c6e6" },
] as const;

export const BASE_COLOURS = [
  { id: "terracotta", name: "Terracotta", hex: "#b4472f" },
  { id: "charcoal", name: "Charcoal", hex: "#2a2622" },
  { id: "walnut", name: "Walnut", hex: "#6b4429" },
  { id: "ivory", name: "Ivory", hex: "#e9dcc6" },
] as const;

export const SIZES = ["Bedside (≈20 cm)", "Table (≈28 cm)", "Statement (≈36 cm)"] as const;

export const FAQS = [
  {
    q: "Is every lamp made to order?",
    a: `Yes. Your lamp is printed after you order, then hand-finished and checked before it leaves the studio. Printing and finishing take about ${BRAND.makeTime}.`,
  },
  {
    q: "Can I choose my own colours or pattern?",
    a: "Absolutely — that's what we love doing. Pick a shade, base colour and size in “Make it yours”, or describe your idea in the contact form and we'll reply with a mock-up.",
  },
  {
    q: "Is a bulb included, and what light does it give?",
    a: "Each lamp is designed around a warm-white LED bulb, which stays cool to the touch, so the printed shade is safe for everyday use.",
  },
  {
    q: "Where do you deliver?",
    a: `We ship ${BRAND.shipsTo}, packed carefully so your lamp arrives the way it left us. Message us for anywhere else.`,
  },
];
