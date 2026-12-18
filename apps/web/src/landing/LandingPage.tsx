import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Image as ImageIcon,
  Instagram,
  Lightbulb,
  LightbulbOff,
  Mail,
  Menu,
  MessageCircle,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { formatPrice, products, type Product } from "../data/products";
import iconURL from "../../public/images/itsuki-studio-is-icon.svg";
import { BASE_COLOURS, BRAND, FAQS, SHADE_COLOURS, SIZES } from "./brand";
import "./landing.css";

const NAV = [
  { id: "shop", label: "Shop" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const MARQUEE = [
  "Made to order",
  "Printed layer by layer",
  "Your colours, your lamp",
  "Hand-finished in our studio",
  `Shipping ${BRAND.shipsTo}`,
];

/** Extra shop-card copy keyed by product id, so the shared catalogue stays untouched. */
const STORY: Record<string, { mood: string; tone: string }> = {
  "kumo-lamp": { mood: "for slow evenings", tone: "#b79cf0" },
  "akari-lamp": { mood: "for reading corners", tone: "#f2c27b" },
};

/** The lamp featured in the hero's rotating 3D display. Swap the slug to feature a different piece. */
const HERO_PRODUCT: Product = products.find((p) => p.slug === "akari-lamp") ?? products[0];

/** A WhatsApp chat link pre-filled with a message about this lamp. Falls back to Instagram if no number is set. */
function orderLink(message: string): string {
  if (BRAND.whatsapp) return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;
  return BRAND.instagram;
}

function hexToRgb01(hex: string): [number, number, number] {
  const v = hex.replace("#", "");
  return [parseInt(v.slice(0, 2), 16) / 255, parseInt(v.slice(2, 4), 16) / 255, parseInt(v.slice(4, 6), 16) / 255];
}

/**
 * Live-tints the "Shade" and "Base" materials baked into a product's .glb file to match the
 * colours picked in the builder, instead of needing a separately-exported model per colour.
 * The "transparent" shade option also switches the shade material to alpha-blended glass.
 */
function tintModel(el: { model?: { materials?: any[] } } | null | undefined, shadeId: string, shadeHex: string, baseHex: string) {
  const materials = el?.model?.materials;
  if (!materials) return;
  for (const material of materials) {
    if (material.name === "Shade") {
      const alpha = shadeId === "transparent" ? 0.35 : 1;
      material.pbrMetallicRoughness?.setBaseColorFactor([...hexToRgb01(shadeHex), alpha]);
      material.setAlphaMode?.(shadeId === "transparent" ? "BLEND" : "OPAQUE");
    } else if (material.name === "Base") {
      material.pbrMetallicRoughness?.setBaseColorFactor([...hexToRgb01(baseHex), 1]);
    }
  }
}

/**
 * Adds `is-visible` to every [data-reveal] element as it scrolls into view, staggering
 * elements that share a parent so a section's children cascade in rather than popping
 * in all at once.
 */
function useReveal() {
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".itsuki [data-reveal]");
    const counts = new Map<Element | null, number>();
    nodes.forEach((node) => {
      const parent = node.parentElement;
      const i = counts.get(parent) ?? 0;
      counts.set(parent, i + 1);
      node.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 70}ms`);
    });
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
}

/**
 * Tracks the pointer inside an element as normalized -1..1 offsets from its centre and
 * writes them to --mx/--my custom properties, for a subtle cursor-driven depth effect in
 * the hero. Left untouched (vars stay at 0) on touch devices and for prefers-reduced-motion.
 */
function useHeroPointer(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", nx.toFixed(3));
      el.style.setProperty("--my", ny.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      nx = 0;
      ny = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/**
 * "Magnetic" hover: nudges an element a few px toward the cursor while it's nearby, and
 * snaps back on leave — a tasteful, restrained version of the classic awwwards button
 * micro-interaction. Skipped for touch devices and prefers-reduced-motion, which leaves
 * the plain CSS :hover/:active states as the fallback.
 */
function useMagnetic(ref: RefObject<HTMLElement | null>, strength = 0.3, max = 14) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const x = Math.max(-max, Math.min(max, dx * strength));
      const y = Math.max(-max, Math.min(max, dy * strength));
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const onLeave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.transform = "";
    };
  }, [ref, strength, max]);
}

/** True once the OS says to minimise motion; reactive in case the setting changes mid-session. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** Tracks which nav section is on screen and whether the page has scrolled. */
function useScrollState() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const mid = window.innerHeight * 0.4;
      let current = "";
      for (const { id } of NAV) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mid) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return { scrolled, active };
}

/**
 * True while the page is at rest (not actively being scrolled) — goes false the instant a
 * scroll event fires and flips back to true ~160ms after scrolling stops. Used to keep the
 * floating "Order on WhatsApp" bar out of the way while the page is moving.
 */
function useAtRest() {
  const [atRest, setAtRest] = useState(true);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setAtRest(false);
      clearTimeout(timer);
      timer = setTimeout(() => setAtRest(true), 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, []);
  return atRest;
}

/** Moves a soft light spot under the pointer: sets --mx / --my on the card. */
function trackSpotlight(event: ReactMouseEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

function Particles({ count = 22 }: { count?: number }) {
  return (
    <div className="it-particles" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={
            {
              "--x": `${(i * 37) % 100}%`,
              "--d": `${9 + ((i * 7) % 11)}s`,
              "--delay": `${-((i * 1.7) % 12)}s`,
              "--s": `${2 + (i % 3)}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * The interactive 3D model when `product.model` (a path to a .glb file, e.g.
 * "/models/akari.glb") is set — shown by default, with a photo carousel one tap away.
 * Until a model file exists for a lamp, only the photo carousel is shown and the toggle stays hidden.
 */
function ProductMedia({
  product,
  alt,
  shade,
  base,
}: {
  product: Product;
  alt: string;
  shade: (typeof SHADE_COLOURS)[number];
  base: (typeof BASE_COLOURS)[number];
}) {
  const [view3d, setView3d] = useState(!!product.model);
  const [photoIndex, setPhotoIndex] = useState(0);
  const showModel = view3d && !!product.model;
  const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image];
  const modelRef = useRef<any>(null);

  useEffect(() => {
    // Imperative, not a React `src` prop: a <model-viewer> is a custom element, so React's
    // property assignment can land before it has upgraded and silently miss (see the hero's
    // model-viewer above for the full explanation).
    modelRef.current?.setAttribute("src", product.model ?? "");
  }, [product.model]);

  // Keep the 3D model's shade/base materials in sync with this card's colour pickers.
  useEffect(() => {
    const el = modelRef.current;
    if (!el) return;
    const apply = () => tintModel(el, shade.id, shade.hex, base.hex);
    apply();
    el.addEventListener("load", apply);
    return () => el.removeEventListener("load", apply);
  }, [shade, base]);

  return (
    <>
      {showModel ? (
        <model-viewer
          ref={modelRef}
          alt={alt}
          camera-controls
          auto-rotate
          shadow-intensity="1"
          exposure="0.95"
          style={{ width: "100%", height: "100%", background: "transparent" } as CSSProperties}
        />
      ) : (
        <>
          <img src={gallery[photoIndex]} alt={alt} loading="lazy" />
          <span className="it-preview-tint" aria-hidden="true" />
          <span className="it-preview-base" aria-hidden="true" />
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                className="it-carousel-arrow it-carousel-prev"
                aria-label="Previous photo"
                onClick={() => setPhotoIndex((i) => (i - 1 + gallery.length) % gallery.length)}
              >
                <ArrowRight size={16} style={{ transform: "rotate(180deg)" }} />
              </button>
              <button
                type="button"
                className="it-carousel-arrow it-carousel-next"
                aria-label="Next photo"
                onClick={() => setPhotoIndex((i) => (i + 1) % gallery.length)}
              >
                <ArrowRight size={16} />
              </button>
              <div className="it-carousel-dots" role="tablist" aria-label="Photo">
                {gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    role="tab"
                    className={i === photoIndex ? "is-active" : ""}
                    aria-selected={i === photoIndex}
                    aria-label={`Photo ${i + 1}`}
                    onClick={() => setPhotoIndex(i)}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
      {product.model && (
        <button
          type="button"
          className="it-3d-toggle"
          onClick={() => setView3d((v) => !v)}
          aria-pressed={showModel}
        >
          {showModel ? <ImageIcon size={14} /> : <Box size={14} />}
          {showModel ? "Photo" : "View in 3D"}
        </button>
      )}
    </>
  );
}

/**
 * One lamp's full card in the collection: media, copy, and — inline, right here rather than
 * in a separate section — its own shade, base and size pickers, each card keeping its own
 * choice independently.
 */
function ProductCard({
  product,
  story,
  index,
  onOrder,
}: {
  product: Product;
  story?: { mood: string; tone: string };
  index: number;
  onOrder: (
    product: Product,
    choice: { shade: (typeof SHADE_COLOURS)[number]; base: (typeof BASE_COLOURS)[number]; size: (typeof SIZES)[number] },
  ) => void;
}) {
  const [shade, setShade] = useState<(typeof SHADE_COLOURS)[number]>(SHADE_COLOURS[0]);
  const [base, setBase] = useState<(typeof BASE_COLOURS)[number]>(BASE_COLOURS[0]);
  const [size, setSize] = useState<(typeof SIZES)[number]>(SIZES[1]);

  return (
    <article
      className="it-card"
      style={{ "--i": index, "--tone": story?.tone ?? "#f2c27b" } as CSSProperties}
      onMouseMove={trackSpotlight}
      data-reveal
    >
      <div className="it-card-media" style={{ "--shade": shade.hex, "--base": base.hex } as CSSProperties}>
        <ProductMedia product={product} alt={product.alt} shade={shade} base={base} />
        <span className="it-card-glow" aria-hidden="true" />
      </div>
      <div className="it-card-body">
        <div className="it-card-tags">
          <span className="it-tag it-tag-accent">Made to order</span>
          <span className="it-tag">0{index + 1}</span>
        </div>
        <h3>{product.name}</h3>
        <p className="it-card-tagline">
          {product.tagline} <em>{story?.mood}</em>
        </p>
        <p className="it-card-desc">{product.description}</p>
        <ul className="it-card-details">
          {product.details.map((d) => (
            <li key={d}>
              <Check size={14} /> {d}
            </li>
          ))}
        </ul>

        <div className="it-card-customize">
          <fieldset className="it-field">
            <legend>
              Shade colour <span>{shade.name}</span>
            </legend>
            <div className="it-swatches">
              {SHADE_COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`it-swatch ${c.id === "transparent" ? "it-swatch-transparent" : ""} ${shade.id === c.id ? "is-selected" : ""}`}
                  style={{ "--c": c.hex } as CSSProperties}
                  aria-label={`${c.name} shade`}
                  aria-pressed={shade.id === c.id}
                  onClick={() => setShade(c)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="it-field">
            <legend>
              Base colour <span>{base.name}</span>
            </legend>
            <div className="it-swatches">
              {BASE_COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`it-swatch ${base.id === c.id ? "is-selected" : ""}`}
                  style={{ "--c": c.hex } as CSSProperties}
                  aria-label={`${c.name} base`}
                  aria-pressed={base.id === c.id}
                  onClick={() => setBase(c)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="it-field">
            <legend>Size</legend>
            <div className="it-chips">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`it-chip ${size === s ? "is-selected" : ""}`}
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="it-card-buy">
          <p className="it-price">{formatPrice(product.pricePaise)}</p>
          <button
            type="button"
            className="it-btn it-btn-primary"
            onClick={() => onOrder(product, { shade, base, size })}
          >
            <MessageCircle size={16} /> Order on WhatsApp
          </button>
        </div>
      </div>
    </article>
  );
}

export function LandingPage() {
  const { scrolled, active } = useScrollState();
  const atRest = useAtRest();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  useReveal();

  // Hide the floating order bar once the footer (which repeats the same WhatsApp link) comes into view.
  const footerRef = useRef<HTMLElement>(null);
  const [footerVisible, setFooterVisible] = useState(false);
  useEffect(() => {
    const el = footerRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -35% 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const bagbarVisible = atRest && !footerVisible;

  const heroRef = useRef<HTMLElement>(null);
  useHeroPointer(heroRef);
  const [heroModelReady, setHeroModelReady] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const heroModelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = heroModelRef.current;
    if (!el) return;
    // Set imperatively (not as React props): a <model-viewer> is a custom element, so
    // React's `src` property assignment can land before it has upgraded and silently
    // miss, and `onLoad` only binds as a real listener for the handful of native
    // elements React special-cases, never for custom ones.
    el.setAttribute("src", HERO_PRODUCT.model ?? "");
    const onLoad = () => setHeroModelReady(true);
    el.addEventListener("load", onLoad);
    return () => el.removeEventListener("load", onLoad);
  }, []);
  const ctaPrimaryRef = useRef<HTMLAnchorElement>(null);
  const ctaGhostRef = useRef<HTMLAnchorElement>(null);
  useMagnetic(ctaPrimaryRef);
  useMagnetic(ctaGhostRef, 0.3, 10);


  // Contact form
  const [form, setForm] = useState({ name: "", email: "", topic: "A lamp from the shop", message: "" });
  const [sent, setSent] = useState(false);

  // Newsletter
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("it-lock", menuOpen);
    return () => document.body.classList.remove("it-lock");
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Arriving from another page with a link like /#shop: jump to that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 80);
    return () => window.clearTimeout(t);
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  };

  const orderOnWhatsApp = (
    product: Product,
    choice?: { shade: (typeof SHADE_COLOURS)[number]; base: (typeof BASE_COLOURS)[number]; size: (typeof SIZES)[number] },
  ) => {
    const details = choice
      ? `\n• Shade: ${choice.shade.name}\n• Base: ${choice.base.name}\n• Size: ${choice.size}`
      : "";
    showToast(BRAND.whatsapp ? `Opening WhatsApp for ${product.name}…` : `Opening Instagram — message us about ${product.name}`);
    window.open(orderLink(`Hi! I'd like to order the ${product.name} lamp.${details}`), "_blank", "noreferrer");
  };

  const goTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };


  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = `${form.topic} — ${form.name}`;
    const body = `${form.message}\n\n— ${form.name} (${form.email})`;
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const whatsappHref = BRAND.whatsapp
    ? `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent("Hi Itsuki Studio! I'd like to know more about your lamps.")}`
    : "";
  const whatsappChannelHref = BRAND.whatsappChannel || "";

  return (
    <div className={`itsuki ${lightsOn ? "" : "lights-off"}`}>
      <a className="it-skip" href="#shop">
        Skip to the shop
      </a>

      {/* ───────── Header ───────── */}
      <header className={`it-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="it-header-bar">
          <a className="it-brand" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <img src={iconURL} alt="" aria-hidden="true" />
            <span>
              itsuki<em>studio</em>
            </span>
          </a>
          <nav className="it-nav" aria-label="Main">
            {NAV.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id ? "is-active" : ""}
                onClick={(e) => { e.preventDefault(); goTo(id); }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="it-header-actions">
            <a
              className="it-icon-btn it-whatsapp-btn"
              aria-label={whatsappHref ? "Chat on WhatsApp" : "Message us on Instagram"}
              href={whatsappHref || BRAND.instagram}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} />
            </a>
            <button
              type="button"
              className="it-icon-btn it-menu-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`it-mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        {NAV.map(({ id, label }, i) => (
          <a
            key={id}
            href={`#${id}`}
            tabIndex={menuOpen ? 0 : -1}
            style={{ "--i": i } as CSSProperties}
            onClick={(e) => { e.preventDefault(); goTo(id); }}
          >
            <small>0{i + 1}</small>
            {label}
          </a>
        ))}
      </div>

      <main id="top">
        {/* ───────── Hero ───────── */}
        <section className="it-hero" aria-labelledby="it-hero-title" ref={heroRef}>
          <div className="it-hero-glow it-hero-glow-a" aria-hidden="true" />
          <div className="it-hero-glow it-hero-glow-b" aria-hidden="true" />
          <Particles />
          <div className="it-grain" aria-hidden="true" />

          <div className="it-hero-grid">
            <div className="it-hero-copy">
              <p className="it-eyebrow it-rise" style={{ "--delay": "0.2s" } as CSSProperties}>
                Designed to glow differently
              </p>
              <h1 id="it-hero-title" className="it-hero-title">
                <span className="it-line"><span style={{ "--delay": "0.35s" } as CSSProperties}><em>Light,</em></span></span>{" "}
                <span className="it-line"><span style={{ "--delay": "0.5s" } as CSSProperties}>shaped for the way</span></span>{" "}
                <span className="it-line"><span style={{ "--delay": "0.65s" } as CSSProperties}>you live.</span></span>
              </h1>
              <p className="it-hero-sub it-rise" style={{ "--delay": "0.9s" } as CSSProperties}>
                Sculptural, 3D-printed lamps that turn an ordinary corner into an ambient one — designed and printed layer by layer in our small studio, made to order in the colours you choose.
              </p>
              <div className="it-hero-ctas it-rise" style={{ "--delay": "1.05s" } as CSSProperties}>
                <a ref={ctaPrimaryRef} className="it-btn it-btn-primary" href="#shop" onClick={(e) => { e.preventDefault(); goTo("shop"); }}>
                  Explore the Collection <ArrowRight size={16} />
                </a>
                <a ref={ctaGhostRef} className="it-btn it-btn-ghost" href="#about" onClick={(e) => { e.preventDefault(); goTo("about"); }}>
                  Discover Our Craft
                </a>
              </div>
              <p className="it-hero-note it-rise" style={{ "--delay": "1.2s" } as CSSProperties}>
                <Sparkles size={14} /> From {formatPrice(Math.min(...products.map((p) => p.pricePaise)))} · Made to order in {BRAND.makeTime}
              </p>
              <ul className="it-hero-trust it-rise" style={{ "--delay": "1.3s" } as CSSProperties}>
                <li><Check size={14} /> Made to order</li>
                <li><Package size={14} /> Designed &amp; printed in our studio</li>
                <li><Truck size={14} /> Delivery {BRAND.shipsTo}</li>
                <li><ShieldCheck size={14} /> Secure checkout</li>
              </ul>
            </div>

            <div className="it-hero-visual">
              <div className="it-hero-visual-glow" aria-hidden="true" />
              {HERO_PRODUCT.model ? (
                <model-viewer
                  ref={heroModelRef}
                  alt={`${HERO_PRODUCT.name} lamp, slowly rotating to show its sculptural form`}
                  {...(reducedMotion ? {} : { "auto-rotate": true, "auto-rotate-delay": "0", "rotation-per-second": "18deg" })}
                  camera-orbit="6deg 78deg auto"
                  interaction-prompt="none"
                  disable-zoom
                  shadow-intensity="1.1"
                  exposure="0.95"
                  environment-image="neutral"
                  className={`it-hero-model ${heroModelReady ? "is-ready" : ""}`}
                  style={{ width: "100%", height: "100%", background: "transparent" } as CSSProperties}
                />
              ) : (
                <img
                  src={HERO_PRODUCT.image}
                  alt={HERO_PRODUCT.alt}
                  className="it-hero-model is-ready"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              )}
              <span className="it-hero-visual-tag">{HERO_PRODUCT.name.toUpperCase()} — FEATURED</span>
            </div>
          </div>

          <button type="button" className="it-scroll" onClick={() => goTo("shop")} aria-label="Scroll to the shop">
            <span className="it-scroll-track"><i /></span>
            Scroll
          </button>
        </section>

        {/* ───────── Marquee ───────── */}
        <div className="it-marquee" aria-label={MARQUEE.join(", ")}>
          <div className="it-marquee-track" aria-hidden="true">
            {[0, 1].map((copy) =>
              MARQUEE.map((item) => (
                <span key={`${copy}-${item}`}>
                  {item} <i>✦</i>
                </span>
              )),
            )}
          </div>
        </div>

        {/* ───────── Shop ───────── */}
        <section id="shop" className="it-section it-shop" aria-labelledby="it-shop-title">
          <div className="it-section-head" data-reveal>
            <div>
              <p className="it-eyebrow">The collection</p>
              <h2 id="it-shop-title">
                Objects of <em>light</em>
              </h2>
            </div>
            <div className="it-shop-tools">
              <p>Each lamp is printed for you, then hand-finished. Flip the lights to see them glow.</p>
              <button
                type="button"
                className={`it-switch ${lightsOn ? "is-on" : ""}`}
                aria-pressed={lightsOn}
                onClick={() => setLightsOn((v) => !v)}
              >
                {lightsOn ? <Lightbulb size={16} /> : <LightbulbOff size={16} />}
                Lights {lightsOn ? "on" : "off"}
                <span className="it-switch-knob" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="it-stack">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} story={STORY[product.id]} index={i} onOrder={orderOnWhatsApp} />
            ))}
          </div>

          <ul className="it-trust" data-reveal>
            <li>
              <Sparkles size={20} />
              <strong>Made for you</strong>
              <span>Printed after you order — never mass-produced</span>
            </li>
            <li>
              <Package size={20} />
              <strong>Packed with care</strong>
              <span>Shipped {BRAND.shipsTo}, protected for the journey</span>
            </li>
            <li>
              <ShieldCheck size={20} />
              <strong>Simple ordering</strong>
              <span>Order directly on WhatsApp — no accounts, no fuss</span>
            </li>
            <li>
              <MessageCircle size={20} />
              <strong>Talk to the maker</strong>
              <span>Questions answered by the person who prints your lamp</span>
            </li>
          </ul>
        </section>

        {/* ───────── About ───────── */}
        <section id="about" className="it-section it-about" aria-labelledby="it-about-title">
          <div className="it-about-intro" data-reveal>
            <p className="it-eyebrow">Our story</p>
            <h2 id="it-about-title">
              A small studio, <em>one layer</em> at a time.
            </h2>
          </div>

          <div className="it-about-grid">
            <div className="it-about-image" data-reveal>
              <img src="/images/akari-lamp.jpg" alt="Akari lamp glowing warmly" loading="lazy" />
              <figure className="it-quote">
                <blockquote>“Light changes how a room feels. We print lamps that make yours feel like home.”</blockquote>
                <figcaption>— Founder, {BRAND.name}</figcaption>
              </figure>
            </div>
            <div className="it-about-text" data-reveal>
              <p className="it-lead">
                {BRAND.name} began with a single printer and a simple idea: a lamp should be as personal as the room it lights.
              </p>
              <p>
                Every design starts as a sketch, becomes a digital model, and is then printed layer by layer in {BRAND.material}. The fine ridges
                and patterns you see are the printing itself — they catch the light and scatter it into a soft, warm glow that a plain shade never
                could.
              </p>
              <p>
                Because we're small, nothing sits in a warehouse. Your lamp is printed when you order it, finished by hand, and checked under the
                light before it's packed.
              </p>
            </div>
          </div>

          <ol className="it-process">
            {[
              { t: "Design", d: "Each form is drawn and modelled in-house, tuned for how light passes through it." },
              { t: "Print", d: `Printed layer by layer in ${BRAND.material}, often over many hours.` },
              { t: "Finish", d: "Supports removed, edges cleaned and the electrics fitted by hand." },
              { t: "Deliver", d: `Tested, packed with care and on its way ${BRAND.shipsTo}.` },
            ].map((step, i) => (
              <li key={step.t} data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="it-process-num">0{i + 1}</span>
                <h3>{step.t}</h3>
                <p>{step.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ───────── FAQ ───────── */}
        <section className="it-section it-faq" aria-labelledby="it-faq-title">
          <div className="it-faq-grid">
            <div data-reveal>
              <p className="it-eyebrow">Good to know</p>
              <h2 id="it-faq-title">
                Before you <em>order</em>
              </h2>
            </div>
            <div className="it-faq-list" data-reveal>
              {FAQS.map((f) => (
                <details key={f.q}>
                  <summary>
                    {f.q}
                    <Plus size={18} aria-hidden="true" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Contact ───────── */}
        <section id="contact" className="it-section it-contact" aria-labelledby="it-contact-title">
          <Particles count={14} />
          <div className="it-contact-grid">
            <div className="it-contact-info" data-reveal>
              <p className="it-eyebrow">Contact</p>
              <h2 id="it-contact-title">
                Let's make <em>something glow</em>
              </h2>
              <p className="it-lead">
                A question about a lamp, a custom idea, or a gift for someone special — write to us, or order directly on WhatsApp. You'll hear
                back from the maker, usually within a day.
              </p>
              <div className="it-contact-links">
                {whatsappHref && (
                  <a href={whatsappHref} target="_blank" rel="noreferrer">
                    <MessageCircle size={18} /> Chat on WhatsApp
                  </a>
                )}
                {whatsappChannelHref && (
                  <a href={whatsappChannelHref} target="_blank" rel="noreferrer">
                    <MessageCircle size={18} /> Join our WhatsApp channel <ArrowUpRight size={14} />
                  </a>
                )}
                <a href={BRAND.instagram} target="_blank" rel="noreferrer">
                  <Instagram size={18} /> Follow the studio <ArrowUpRight size={14} />
                </a>
                <a href={`mailto:${BRAND.email}`}>
                  <Mail size={18} /> {BRAND.email}
                </a>
              </div>
            </div>

            <form className="it-form" onSubmit={sendMessage} data-reveal>
              <div className="it-form-row">
                <label>
                  <span>Name</span>
                  <input
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  <span>Email</span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
              </div>
              <label>
                <span>I'm interested in</span>
                <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  <option>A lamp from the shop</option>
                  <option>A custom lamp</option>
                  <option>A gift or bulk order</option>
                  <option>Something else</option>
                </select>
              </label>
              <label>
                <span>Message</span>
                <textarea
                  id="it-message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </label>
              <button type="submit" className="it-btn it-btn-primary it-btn-wide">
                Send message <ArrowRight size={16} />
              </button>
              {sent && (
                <p className="it-form-sent" role="status">
                  Your email app should open with the message ready to send. If it doesn't, write to {BRAND.email}.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      {/* ───────── Footer ───────── */}
      <footer className="it-footer" ref={footerRef}>
        <div className="it-footer-top">
          <div>
            <p className="it-footer-big">
              Making rooms a little <em>warmer</em>, one lamp at a time.
            </p>
            <form
              className="it-news"
              onSubmit={(e) => { e.preventDefault(); setSubscribed(true); }}
            >
              <label htmlFor="it-news-email">Studio notes — new designs and first looks</label>
              <div>
                <input id="it-news-email" type="email" required placeholder="Your email" autoComplete="email" />
                <button type="submit" aria-label="Subscribe">
                  <ArrowRight size={18} />
                </button>
              </div>
              {subscribed && <p role="status">Thank you — you're on the list.</p>}
            </form>
          </div>
          <nav aria-label="Footer">
            <p>Explore</p>
            {NAV.map(({ id, label }) => (
              <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id); }}>
                {label}
              </a>
            ))}
          </nav>
          <div>
            <p>Connect</p>
            <a href={BRAND.instagram} target="_blank" rel="noreferrer">Instagram</a>
            {whatsappHref && <a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a>}
            {whatsappChannelHref && <a href={whatsappChannelHref} target="_blank" rel="noreferrer">WhatsApp channel</a>}
            <a href={`mailto:${BRAND.email}`}>Email</a>
          </div>
        </div>
        <div className="it-footer-word" aria-hidden="true">itsuki</div>
        <div className="it-footer-bottom">
          <span>© {new Date().getFullYear()} {BRAND.name}</span>
          <span>Designed &amp; 3D-printed · Made to order</span>
        </div>
      </footer>

      {/* ───────── Floating order bar ───────── */}
      <div className={`it-bagbar ${bagbarVisible ? "is-visible" : ""}`}>
        <span>
          <MessageCircle size={16} /> Order on WhatsApp
        </span>
        <a href={whatsappHref || BRAND.instagram} target="_blank" rel="noreferrer">
          Chat now <ArrowRight size={15} />
        </a>
      </div>

      {toast && (
        <div className="it-toast" role="status" aria-live="polite">
          <Check size={16} /> {toast}
        </div>
      )}
    </div>
  );
}
