export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  pricePaise: number;
  image: string;
  alt: string;
  details: string[];
  /** Optional path to a .glb/.gltf file (e.g. '/models/akari.glb') for the in-browser 3D viewer. */
  model?: string;
  /** Studio-style turntable shots (front, 3/4, side, 3/4 back, back) rendered from the 3D model, for the card carousel. */
  gallery?: string[];
};

export const products: Product[] = [
  {
    id: "kumo-lamp",
    slug: "kumo-lamp",
    name: "Kumo",
    tagline: "Soft curves. Gentle glow.",
    description:
      "Flowing, sculptural lines create a soft ambient glow for slow evenings and thoughtful spaces.",
    pricePaise: 149900,
    image: "/images/kumo-lamp.jpg",
    alt: "Lavender glowing sculptural Kumo lamp with a dark base",
    details: [
      "Sculptural flowing texture",
      "Warm ambient lighting",
      "Designed for bedside tables and living spaces",
    ],
    model: "/models/kumo.glb",
    gallery: [
      "/images/gallery/kumo-lamp-1.jpg",
      "/images/gallery/kumo-lamp-2.jpg",
      "/images/gallery/kumo-lamp-3.jpg",
      "/images/gallery/kumo-lamp-4.jpg",
      "/images/gallery/kumo-lamp-5.jpg",
    ],
  },
  {
    id: "akari-lamp",
    slug: "akari-lamp",
    name: "Akari",
    tagline: "Woven texture. Warm light.",
    description:
      "A finely textured woven surface wraps the shade, turning a simple bulb into a soft, glowing centrepiece.",
    pricePaise: 99900,
    image: "/images/akari-lamp.jpg",
    alt: "Akari lamp with a finely textured cylindrical shade glowing warm white on a walnut base",
    details: [
      "Finely textured woven surface",
      "Warm ambient lighting",
      "A sculptural centrepiece for any tabletop",
    ],
    model: "/models/akari.glb",
    gallery: [
      "/images/gallery/akari-lamp-1.jpg",
      "/images/gallery/akari-lamp-2.jpg",
      "/images/gallery/akari-lamp-3.jpg",
      "/images/gallery/akari-lamp-4.jpg",
      "/images/gallery/akari-lamp-5.jpg",
    ],
  },
];

export const formatPrice = (paise: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
