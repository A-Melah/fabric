"use client";

import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Heart,
  Gift,
  Calendar,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Music2,
  MapPin,
  Navigation,
  Copy,
  Check,
  Landmark,
  Phone,
  Video,
  Send,
  AlertCircle,
  Feather,
  X,
  RotateCw,
} from "lucide-react";

/* ================= EDIT THESE ================= */
const VENUE_NAME = "Kingdom Hall of Jehovah's Witnesses";
const VENUE_ADDRESS =
  "Opposite Rainoil Filling Station, PTI Road, Effurun Delta State"; // TODO
const MAP_QUERY =
  "Kingdom Hall of Jehovah's witnesses, PTI road, Effurun GRA, Warri 330102, Delta"; // TODO: exact address
const WEDDING_ISO = "2026-12-12T11:00:00+01:00"; // Kingdom Hall talk, 11:00 AM WAT
// Paste the Zoom link here once you have it. While empty, a "coming soon" note shows.
const ZOOM_LINK =
  "https://us06web.zoom.us/j/85660358886?pwd=6gGoCCO11YOQOG56Ejf7KdRx0hY5ja.1";
const ZOOM_ID = "856 6035 8886";
const ZOOM_PASSCODE = "FA2026";
// Set to true once real gallery photos are in /public/images/gallery/.
// Cards without an image URL (or whose file is missing) still fall back to a placeholder.
const GALLERY_USE_IMAGES = true;
// Quote section: replace with your own words or a verse you love
const QUOTE_TEXT =
  "Love is not found once and kept; it is chosen again, gently, every single day.";
const QUOTE_NOTE =
  "We hope to keep choosing each other, and to find our way back to the love that brought us here.";
const QUOTE_BY = "Franca & Abanum";

// Enquiry contacts shown under the FAQs
const CONTACTS = ["08101036298", "07084236245"];

const BANK = {
  NGN: [
    ["Bank Name", "First Bank of Nigeria"],
    ["Account Name", "Abanum Iruoghene Isakpa"],
    ["Account Number", "3088963058"],
  ],
  USD: [
    ["Bank Name", "Access Bank"],
    ["Account Name", "Abanum Iruoghene Isakpa"],
    ["Account Number", "1676754859"],
    ["Account Type", "Domiciliary Savings Account Tier 1"],
    // ["Routing / IBAN", "000000000"],
  ],
};
/* ============================================== */

/* ---------- Flowers ---------- */

const PETALS = ["#b79fd9", "#d9cbee", "#ffffff", "#8a6bb8", "#ead7a0"];

function Blossom({ className = "", color = "#b79fd9", core = "#c9a24b" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse
          key={r}
          cx="50"
          cy="27"
          rx="14"
          ry="23"
          style={{ fill: color }}
          stroke="#8a6bb866"
          strokeWidth="1"
          opacity="0.92"
          transform={`rotate(${r} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="8" style={{ fill: core }} />
    </svg>
  );
}

/** Lots of blossoms scattered and gently swaying (CSS animation, deterministic for SSR). */
function BloomScatter({ count = 24, className = "" }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => {
        const size = 22 + ((i * 7) % 5) * 12;
        return (
          <span
            key={i}
            className="absolute will-change-transform"
            style={{
              left: `${(i * 37 + 5) % 98}%`,
              top: `${(i * 53 + 11) % 94}%`,
              width: size,
              height: size,
              "--r": `${i % 2 ? 25 : -25}deg`,
              animation: `bloom-sway ${7 + (i % 5)}s ease-in-out ${(i % 6) * 0.4}s infinite`,
            }}
          >
            <Blossom
              className="w-full h-full opacity-60"
              color={PETALS[i % PETALS.length]}
            />
          </span>
        );
      })}
    </div>
  );
}

function BloomDrift({ count = 10 }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="absolute will-change-transform"
          style={{
            left: `${(i * 61 + 8) % 96}%`,
            top: "-8%",
            width: 14 + (i % 3) * 6,
            height: 14 + (i % 3) * 6,
            "--r": `${i % 2 ? 200 : -200}deg`,
            animation: `bloom-fall ${15 + (i % 4) * 4}s linear ${(i % 5) * 1.8}s infinite`,
          }}
        >
          <Blossom className="w-full h-full" color={PETALS[i % 3]} />
        </span>
      ))}
    </div>
  );
}

function BloomRow({ n = 7, className = "" }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {Array.from({ length: n }).map((_, i) => (
        <Blossom
          key={i}
          className={i === Math.floor(n / 2) ? "w-8 h-8" : "w-5 h-5 opacity-80"}
          color={PETALS[i % 4]}
        />
      ))}
    </div>
  );
}

/* ---------- Helpers ---------- */

function SmartImage({
  src,
  alt,
  label,
  className = "",
  priority = false,
  sizes,
  pos,
}) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  // Reset when the source changes
  useEffect(() => {
    setFailed(false);
  }, [src]);

  // onError can fire before React hydrates and get missed, so also check
  // after mount whether the browser already gave up on this image.
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-wedding-mist text-wedding-lilacDeep/50 ${className}`}
      >
        <ImageIcon className="w-8 h-8" strokeWidth={1.2} />
        {label && (
          <span className="text-xs font-display text-wedding-inkSoft/70 text-center px-2">
            {label}
          </span>
        )}
      </div>
    );
  }
  return (
    <Image
      ref={imgRef}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className}`}
      style={pos ? { objectPosition: pos } : undefined}
      onError={() => setFailed(true)}
    />
  );
}

function FloatingGift() {
  const [pastHero, setPastHero] = useState(false);
  const [giftInView, setGiftInView] = useState(false);

  useEffect(() => {
    const onScroll = () =>
      setPastHero(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = document.getElementById("gift");
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => setGiftInView(e.isIntersecting),
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {pastHero && !giftInView && (
        <motion.button
          type="button"
          onClick={() =>
            document
              .getElementById("gift")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          aria-label="Gift details"
          title="Gift details"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          whileTap={{ scale: 0.94 }}
          className="fixed bottom-6 left-6 z-50 p-4 rounded-full bg-white/90 border border-wedding-gold/60 text-wedding-lilacDeep shadow-glass hover:bg-white transition"
        >
          <Gift className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function FloatingWish({ onClick, hidden }) {
  const [pastHero, setPastHero] = useState(false);
  const [wishesInView, setWishesInView] = useState(false);

  useEffect(() => {
    const onScroll = () =>
      setPastHero(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = document.getElementById("wishes");
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => setWishesInView(e.isIntersecting),
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {pastHero && !wishesInView && !hidden && (
        <motion.button
          type="button"
          onClick={onClick}
          aria-label="Write a wish"
          title="Write a wish"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          whileTap={{ scale: 0.94 }}
          className="fixed bottom-24 right-6 z-50 p-4 rounded-full bg-white/90 border border-wedding-gold/60 text-wedding-lilacDeep shadow-glass hover:bg-white transition"
        >
          <Feather className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ---------- Modern coverflow gallery ---------- */

function PlaceholderCard({ label }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-linear-to-br from-wedding-mist via-white to-wedding-mist">
      <div className="relative w-24 h-24">
        <Blossom className="absolute inset-0 w-full h-full" color="#a98bdb" />
        <Blossom
          className="absolute -left-6 top-10 w-10 h-10 opacity-80"
          color="#d9cbee"
        />
        <Blossom
          className="absolute -right-5 -top-3 w-9 h-9 opacity-80"
          color="#f6e3a1"
        />
      </div>
      <span className="font-display italic text-xl text-wedding-lilacDeep text-center px-4">
        {label}
      </span>
      <span className="text-xs text-wedding-inkSoft">Photo coming soon</span>
    </div>
  );
}

function ModernGallery({ items }) {
  const [i, setI] = useState(0);
  const n = items.length;
  // Autoplay freezes only while a finger / mouse button is held down, and resumes on release
  const [holding, setHolding] = useState(false);
  const go = (d) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    if (holding) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 3500);
    return () => clearTimeout(t);
  }, [i, n, holding]);

  return (
    <div className="max-w-3xl mx-auto">
      <div
        className="relative h-107.5 md:h-125 overflow-hidden perspective-distant touch-pan-y select-none"
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
      >
        {items.map((it, idx) => {
          let o = idx - i;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          const a = Math.abs(o);
          // Real photo only when GALLERY_USE_IMAGES is on AND this item has an image URL
          const showPhoto = GALLERY_USE_IMAGES && it.image;
          return (
            <motion.button
              key={idx}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Show ${it.label}`}
              initial={false}
              animate={{
                x: `${o * 62}%`,
                scale: 1 - a * 0.14,
                rotateY: -o * 16,
                opacity: a > 2 ? 0 : 1 - a * 0.2,
                filter: `blur(${a * 3}px)`,
              }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: 10 - a }}
              className="absolute top-4 bottom-4 left-1/2 -ml-31.25 md:-ml-40 w-62.5 md:w-[320px] rounded-4xl overflow-hidden border-4 border-white ring-1 ring-wedding-gold shadow-glass bg-wedding-mist"
            >
              {/* Active card breathes (zooms in and out); the others sit blurred to the sides */}
              <motion.div
                className="absolute inset-0 will-change-transform"
                animate={
                  o === 0 && !holding ? { scale: [1, 1.08, 1] } : { scale: 1 }
                }
                transition={
                  o === 0 && !holding
                    ? { duration: 3.5, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.5 }
                }
              >
                {showPhoto ? (
                  <>
                    <SmartImage
                      src={it.image}
                      alt={it.label}
                      label={it.label}
                      sizes="320px"
                      priority={idx === 0}
                    />
                    <span className="absolute inset-x-0 bottom-0 p-4 bg-linear-to-t from-wedding-lilacDeep/80 to-transparent text-white font-display italic text-lg text-left">
                      {it.label}
                    </span>
                  </>
                ) : (
                  <PlaceholderCard label={it.label} />
                )}
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-5 mt-6">
        <button
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className="w-10 h-10 rounded-full border border-wedding-lilac text-wedding-lilacDeep flex items-center justify-center hover:bg-wedding-lilac hover:text-white transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1.5">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Photo ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-wedding-lilacDeep" : "w-3 bg-wedding-lilac/50"}`}
            />
          ))}
        </div>
        <button
          onClick={() => go(1)}
          aria-label="Next photo"
          className="w-10 h-10 rounded-full border border-wedding-lilac text-wedding-lilacDeep flex items-center justify-center hover:bg-wedding-lilac hover:text-white transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

/* ---------- Full-page photo pieces ---------- */

const P = "/images/wedding";

// Welcome-screen slideshow. pos = which part of the photo stays in view when cropped.
const ENTRY_SLIDES = [
  { src: `${P}/entry-1.jpg`, pos: "50% 25%" },
  { src: `${P}/entry-2.jpg`, pos: "50% 28%" },
  { src: `${P}/entry-3.jpg`, pos: "50% 25%" },
];

function EntryBackdrop() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(
      () => setI((v) => (v + 1) % ENTRY_SLIDES.length),
      5500,
    );
    return () => clearInterval(id);
  }, [reduce]);
  return (
    <div className="absolute inset-0 bg-[#2a0f1a]" aria-hidden="true">
      {ENTRY_SLIDES.map((s, k) => (
        <motion.div
          key={s.src}
          className="absolute inset-0"
          animate={{ opacity: k === i ? 1 : 0 }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
        >
          <motion.div
            className="absolute inset-0"
            animate={{ scale: k === i && !reduce ? 1.08 : 1 }}
            transition={
              k === i
                ? { duration: 9, ease: "linear" }
                : { duration: 0, delay: 1.7 }
            }
          >
            <Image
              src={s.src}
              alt=""
              fill
              priority={k === 0}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: s.pos }}
            />
          </motion.div>
        </motion.div>
      ))}
      <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/10 to-black/80" />
    </div>
  );
}

/** Full-width photo with a gentle parallax and an optional caption. */
function PhotoBanner({
  src,
  pos = "50% 40%",
  eyebrow,
  title,
  sub,
  className = "h-[60vh] md:h-[75vh]",
  tint = "from-black/45 via-black/10 to-black/60",
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? ["0%", "0%"] : ["-7%", "7%"],
  );
  return (
    <div
      ref={ref}
      className={`relative overflow-hidden bg-[#2a0f1a] ${className}`}
    >
      <motion.div style={{ y }} className="absolute inset-x-0 inset-y-[-9%]">
        <Image
          src={src}
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: pos }}
        />
      </motion.div>
      <div className={`absolute inset-0 bg-linear-to-b ${tint}`} />
      {(eyebrow || title) && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8 }}
          className="absolute inset-x-0 bottom-0 px-6 pb-12 md:pb-16 text-center text-white"
        >
          {eyebrow && (
            <span className="font-display italic text-base md:text-lg text-wedding-goldPale block mb-2">
              {eyebrow}
            </span>
          )}
          {title && (
            <h2 className="text-3xl sm:text-4xl md:text-6xl drop-shadow-lg">
              {title}
            </h2>
          )}
          {sub && (
            <p className="mt-3 text-sm md:text-base text-white/85">{sub}</p>
          )}
        </motion.div>
      )}
    </div>
  );
}

/* ---------- "Love is..." chapters ---------- */

// Heart outline in 0..1 units (used for both the clip and the gold line)
const HEART_D =
  "M0.5 0.95 C0.12 0.66 0 0.46 0 0.28 C0 0.1 0.14 0 0.28 0 C0.38 0 0.46 0.05 0.5 0.14 C0.54 0.05 0.62 0 0.72 0 C0.86 0 1 0.1 1 0.28 C1 0.46 0.88 0.66 0.5 0.95 Z";

const LOVE = [
  {
    title: "joyful",
    text: "It laughs easily and turns ordinary days into celebrations.",
    src: `${P}/love-1.jpg`,
    pos: "50% 38%",
  },
  {
    title: "steady",
    text: "It stands beside you, quietly, whatever the weather.",
    src: `${P}/love-2.jpg`,
    pos: "50% 30%",
  },
  {
    title: "tender",
    text: "It notices the small things, and takes care of them.",
    src: `${P}/love-3.jpg`,
    pos: "50% 55%",
  },
];

function LoveChapters() {
  return (
    <section className="relative py-24 px-6 bg-wedding-ivory overflow-hidden">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="love-heart" clipPathUnits="objectBoundingBox">
            <path d={HEART_D} />
          </clipPath>
        </defs>
      </svg>
      <BloomScatter count={6} className="opacity-40" />
      <div className="relative z-10 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16 md:mb-24"
        >
          <span className="font-display italic text-wedding-gold text-lg">
            In our own words
          </span>
          <h2 className="text-5xl md:text-7xl text-wedding-lilacDeep mt-2">
            Love is&hellip;
          </h2>
        </motion.div>

        <div className="space-y-20 md:space-y-32">
          {LOVE.map((c, i) => (
            <div
              key={c.title}
              className="grid md:grid-cols-2 gap-10 md:gap-20 items-center"
            >
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className={`relative mx-auto w-full max-w-xs md:max-w-md aspect-20/19 ${
                  i % 2 ? "md:order-2" : ""
                }`}
              >
                <div className="absolute inset-0 bg-wedding-lilac/25 blur-3xl rounded-full" />
                <div
                  className="absolute inset-0 shadow-glass"
                  style={{ clipPath: "url(#love-heart)" }}
                >
                  <SmartImage
                    src={c.src}
                    alt="Franca and Abanum"
                    sizes="(max-width: 768px) 80vw, 440px"
                    className=""
                    pos={c.pos}
                  />
                </div>
                <svg
                  viewBox="0 0 1 1"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d={HEART_D}
                    fill="none"
                    stroke="#c9a24b"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={HEART_D}
                    fill="none"
                    stroke="#c9a24b"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                    transform="translate(0.018 0.02)"
                  />
                </svg>
                {[
                  "-top-3 right-6 w-6 h-6",
                  "top-1/3 -left-4 w-5 h-5",
                  "bottom-8 -right-3 w-5 h-5",
                ].map((cls, k) => (
                  <motion.span
                    key={k}
                    className={`absolute ${cls} text-wedding-lilac`}
                    animate={{ y: [0, -10, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 3 + k,
                      repeat: Infinity,
                      delay: k * 0.7,
                    }}
                  >
                    <Heart className="w-full h-full fill-current" />
                  </motion.span>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: i % 2 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="text-center md:text-left"
              >
                <span className="gold-text font-display text-6xl md:text-7xl leading-none">
                  0{i + 1}
                </span>
                <h3 className="font-display italic text-4xl md:text-6xl text-wedding-lilacDeep mt-2 mb-4">
                  {c.title}
                </h3>
                <p className="text-wedding-inkSoft text-base md:text-lg max-w-sm mx-auto md:mx-0 leading-relaxed">
                  {c.text}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** A slow, endless strip of the remaining photos. */
const MOMENTS = Array.from(
  { length: 12 },
  (_, i) => `${P}/moment-${String(i + 1).padStart(2, "0")}.jpg`,
);

function MomentsReel() {
  const reduce = useReducedMotion();
  const card =
    "relative shrink-0 h-64 md:h-96 aspect-2/3 rounded-2xl overflow-hidden gold-border shadow-glassSoft bg-wedding-mist";
  const list = (suffix, hidden) =>
    MOMENTS.map((src, i) => (
      <div key={suffix + i} className={card} aria-hidden={hidden || undefined}>
        <SmartImage
          src={src}
          alt={hidden ? "" : "Franca and Abanum"}
          sizes="260px"
        />
      </div>
    ));
  return (
    <section className="py-16 bg-wedding-ivory overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="text-center mb-10 px-6"
      >
        <h2 className="text-3xl md:text-4xl text-wedding-lilacDeep mb-2">
          Little moments
        </h2>
        <p className="text-sm text-wedding-inkSoft">
          A few more smiles from us to you.
        </p>
      </motion.div>
      {reduce ? (
        <div className="flex gap-4 overflow-x-auto px-6 pb-2">
          {list("a", false)}
        </div>
      ) : (
        <motion.div
          className="flex gap-4 w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 90, ease: "linear", repeat: Infinity }}
        >
          <div className="flex gap-4">{list("a", false)}</div>
          <div className="flex gap-4 pr-4">{list("b", true)}</div>
        </motion.div>
      )}
    </section>
  );
}

function Countdown({ target }) {
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const tick = () => {
      const d = target - Date.now();
      if (d > 0)
        setT({
          days: Math.floor(d / 86400000),
          hours: Math.floor((d / 3600000) % 24),
          minutes: Math.floor((d / 60000) % 60),
          seconds: Math.floor((d / 1000) % 60),
        });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return (
    <div className="grid grid-cols-4 gap-2 md:gap-6 max-w-md mx-auto mb-10">
      {Object.entries(t).map(([label, value]) => (
        <div
          key={label}
          className="bg-white/90 gold-border relative p-2 md:p-3 rounded-xl shadow-glassSoft"
        >
          <span className="text-xl sm:text-2xl md:text-4xl font-semibold text-wedding-lilacDeep block font-display tabular-nums">
            {value}
          </span>
          <span className="text-xs text-wedding-inkSoft">{label}</span>
        </div>
      ))}
    </div>
  );
}

function MeetingDuo({ people }) {
  return (
    <div className="relative w-full aspect-4/5">
      {people.map((p, i) => (
        <motion.div
          key={p.name}
          initial={{
            opacity: 0,
            x: i === 0 ? -50 : 50,
            rotate: i === 0 ? -10 : 10,
          }}
          whileInView={{ opacity: 1, x: 0, rotate: i === 0 ? -4 : 4 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: i * 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute w-[62%] aspect-3/4 rounded-4xl p-2 bg-white gold-border shadow-glass ${
            i === 0 ? "left-0 top-0 z-10" : "right-0 bottom-0 z-20"
          }`}
        >
          <div className="relative w-full h-full rounded-3xl overflow-hidden">
            <SmartImage
              src={p.image}
              alt={p.name}
              label={p.name}
              className="object-top"
              sizes="(max-width: 768px) 60vw, 280px"
            />
          </div>
        </motion.div>
      ))}
      <Blossom className="absolute z-30 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 drop-shadow" />
    </div>
  );
}

/** Two photos in one arrangement: a large card with a smaller one overlapping its corner. */
function PhotoStack({ photos }) {
  const [main, second] = photos;
  return (
    <div className="relative w-full aspect-4/5">
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -4 }}
        whileInView={{ opacity: 1, y: 0, rotate: -2 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-0 top-0 w-[78%] aspect-4/5 rounded-4xl p-2 bg-white gold-border shadow-glass z-10"
      >
        <div className="relative w-full h-full rounded-3xl overflow-hidden">
          <SmartImage
            src={main.image}
            alt={main.label}
            label={main.label}
            sizes="(max-width: 768px) 70vw, 340px"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 40, rotate: 10 }}
        whileInView={{ opacity: 1, x: 0, rotate: 5 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-0 bottom-0 w-[52%] aspect-4/5 rounded-3xl p-1.5 bg-white gold-border shadow-glass z-20"
      >
        <div className="relative w-full h-full rounded-2xl overflow-hidden">
          <SmartImage
            src={second.image}
            alt={second.label}
            label={second.label}
            sizes="(max-width: 768px) 45vw, 230px"
          />
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- Best wishes: visitors leave a note, everyone can read them ---------- */

const WISH_INPUT =
  "w-full bg-wedding-ivory border border-wedding-gold/40 rounded-xl px-4 py-3 text-wedding-ink focus:outline-none focus:border-wedding-lilacDeep transition text-sm";

function formatWishDate(value) {
  const d = new Date(value);
  if (!value || isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ---------- Wishes shade: notification-style cards that drift upward and stack at the top ---------- */

const WISH_CLOSED_PX = 44; // about two lines of text on the front of a note

function WishCard({ w, i, wid, open, onToggle, isNew }) {
  const reduce = useReducedMotion();
  const [canFlip, setCanFlip] = useState(false);
  const [frontH, setFrontH] = useState(96);
  const [backH, setBackH] = useState(96);
  const frontRef = useRef(null);
  const backRef = useRef(null);
  const bodyRef = useRef(null);

  // Only long wishes can be turned over: check once whether the preview is clipped
  useEffect(() => {
    const el = bodyRef.current;
    if (el && el.scrollHeight > WISH_CLOSED_PX + 2) setCanFlip(true);
  }, [w.message]);

  // Each side has its own height; the card grows or shrinks as it turns
  useEffect(() => {
    const front = frontRef.current;
    const back = backRef.current;
    if (!front || !back) return;
    const measure = () => {
      setFrontH(front.offsetHeight);
      setBackH(back.offsetHeight);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(front);
    ro.observe(back);
    return () => ro.disconnect();
  }, [w.message, w.name]);

  const flipped = open && canFlip;
  const dur = reduce ? "0s" : "0.6s";

  const face =
    "absolute left-0 right-0 top-0 rounded-2xl gold-border shadow-glass px-4 py-3 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 36, scale: 0.95 },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            type: "spring",
            stiffness: 130,
            damping: 20,
            delayChildren: 0.12,
            staggerChildren: 0.1,
            delay: (i % 6) * 0.09,
          },
        },
      }}
      data-wish-id={wid}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      className="mb-3"
    >
      <div
        role={canFlip ? "button" : undefined}
        tabIndex={canFlip ? 0 : undefined}
        aria-pressed={canFlip ? flipped : undefined}
        aria-label={canFlip ? `Turn over the wish from ${w.name}` : undefined}
        onClick={canFlip ? onToggle : undefined}
        onKeyDown={
          canFlip
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle();
                }
              }
            : undefined
        }
        className={canFlip ? "cursor-pointer" : ""}
        style={{ perspective: 1100 }}
      >
        <div
          className="relative"
          style={{
            height: flipped ? backH : frontH,
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: `transform ${dur} cubic-bezier(0.22, 1, 0.36, 1), height ${dur} cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          {/* FRONT: who wrote it, plus a two-line preview */}
          <div
            ref={frontRef}
            className={`${face} glass-sheen bg-white ${isNew ? "ring-2 ring-wedding-gold/60" : ""}`}
            aria-hidden={flipped}
          >
            <div className="flex items-center gap-2.5 mb-1.5">
              <motion.span
                variants={{
                  hidden: { scale: 0, rotate: -90 },
                  show: {
                    scale: 1,
                    rotate: 0,
                    transition: { type: "spring", stiffness: 260, damping: 14 },
                  },
                }}
                className="w-8 h-8 rounded-full gold-fill flex items-center justify-center font-display text-base text-wedding-ink shrink-0"
              >
                {(w.name || "?").trim().charAt(0).toUpperCase()}
              </motion.span>
              <motion.span
                variants={{
                  hidden: { opacity: 0, x: -14 },
                  show: { opacity: 1, x: 0, transition: { duration: 0.4 } },
                }}
                className="font-display italic text-wedding-lilacDeep truncate flex-1"
              >
                {w.name}
              </motion.span>
              {isNew && (
                <span className="animate-pulse text-[10px] font-medium px-2 py-0.5 rounded-full gold-fill text-wedding-ink shrink-0">
                  New
                </span>
              )}
              <motion.span
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: 1, transition: { duration: 0.5 } },
                }}
                className="text-[11px] text-wedding-inkSoft/70 shrink-0"
              >
                {formatWishDate(w.createdAt)}
              </motion.span>
              {canFlip && (
                <RotateCw
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 text-wedding-lilacDeep"
                />
              )}
            </div>
            <motion.div
              ref={bodyRef}
              variants={{
                hidden: { clipPath: "inset(0 100% 0 0)", opacity: 0.4 },
                show: {
                  clipPath: "inset(0 0% 0 0)",
                  opacity: 1,
                  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="relative overflow-hidden"
              style={{ maxHeight: WISH_CLOSED_PX }}
            >
              <p className="text-sm text-wedding-ink leading-snug whitespace-pre-line wrap-break-word">
                {w.message}
              </p>
              {canFlip && (
                <span className="absolute inset-x-0 bottom-0 h-4 bg-linear-to-t from-white to-transparent pointer-events-none" />
              )}
            </motion.div>
          </div>

          {/* BACK: the whole note, turned over */}
          <div
            ref={backRef}
            className={`${face} bg-linear-to-br from-white via-wedding-ivory to-wedding-mist`}
            style={{ transform: "rotateY(180deg)" }}
            aria-hidden={!flipped}
          >
            <span
              aria-hidden="true"
              className="gold-text font-display text-5xl leading-none block h-6 select-none"
            >
              &ldquo;
            </span>
            <p className="text-sm text-wedding-ink leading-relaxed whitespace-pre-line wrap-break-word">
              {w.message}
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="font-display italic text-wedding-lilacDeep truncate">
                {w.name}
              </span>
              <span className="text-[11px] text-wedding-inkSoft/70 shrink-0">
                tap to turn back
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** Soft ambient particles behind the wishes: rising petals and drifting gold glitter. */
function WishAmbient() {
  return (
    <div
      aria-hidden="true"
      className="absolute -inset-x-3 -inset-y-4 overflow-hidden pointer-events-none z-0"
    >
      <style>{`
        @keyframes wish-rise {
          0%   { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
          12%  { opacity: var(--o, 0.7); }
          88%  { opacity: var(--o, 0.7); }
          100% { transform: translate3d(var(--dx, 24px), -85vh, 0) rotate(var(--r, 200deg)); opacity: 0; }
        }
        @keyframes wish-twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.6); }
          50%      { opacity: 1;    transform: scale(1.15); }
        }
      `}</style>

      {/* petals */}
      {Array.from({ length: 12 }).map((_, i) => {
        const size = 14 + ((i * 5) % 4) * 5;
        return (
          <span
            key={`p${i}`}
            className="absolute will-change-transform"
            style={{
              left: `${(i * 29 + 6) % 94}%`,
              bottom: -30,
              width: size,
              height: size,
              "--o": 0.55,
              "--dx": `${i % 2 ? 30 : -30}px`,
              "--r": `${i % 2 ? 220 : -220}deg`,
              animation: `wish-rise ${16 + (i % 5) * 3}s linear ${(i * 1.7) % 14}s infinite`,
            }}
          >
            <Blossom
              className="w-full h-full"
              color={PETALS[i % PETALS.length]}
            />
          </span>
        );
      })}

      {/* gold glitter */}
      {Array.from({ length: 16 }).map((_, i) => {
        const size = 5 + (i % 3) * 3;
        return (
          <span
            key={`g${i}`}
            className="absolute will-change-transform"
            style={{
              left: `${(i * 41 + 11) % 96}%`,
              bottom: -20,
              width: size,
              height: size,
              "--o": 0.9,
              "--dx": `${i % 2 ? 14 : -14}px`,
              "--r": "0deg",
              animation: `wish-rise ${20 + (i % 4) * 4}s linear ${(i * 1.3) % 16}s infinite`,
            }}
          >
            <span
              className="block w-full h-full gold-fill [clip-path:polygon(50%_0,60%_40%,100%_50%,60%_60%,50%_100%,40%_60%,0_50%,40%_40%)]"
              style={{
                animation: `wish-twinkle ${2 + (i % 3)}s ease-in-out ${(i % 5) * 0.4}s infinite`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

function WishShade({ wishes, freshKeys }) {
  const reduceMotion = useReducedMotion();
  const boxRef = useRef(null);
  const contentRef = useRef(null);
  const [openId, setOpenId] = useState(null);
  const openRef = useRef(null);
  const openedAt = useRef(0);
  const holdRef = useRef(false);
  const holdTimer = useRef(null);
  const [loop, setLoop] = useState(false);
  // The list is a ring: the first card that leaves the top is moved to the bottom, so the flow never ends
  const [headId, setHeadId] = useState(null);
  const pendingShift = useRef(0);
  const syncRef = useRef(false);
  const lastRotate = useRef(0);

  const idOf = (w) => `${w.name}|${w.message}`;

  const list = useMemo(() => {
    if (!loop || !headId) return wishes;
    const at = wishes.findIndex((w) => idOf(w) === headId);
    if (at <= 0) return wishes;
    return [...wishes.slice(at), ...wishes.slice(0, at)];
  }, [wishes, loop, headId]);

  useEffect(() => {
    openRef.current = openId;
    if (openId === null) return;
    // a turned-over note folds back by itself after a while, and the flow restarts
    const t = setTimeout(() => setOpenId(null), 40000);
    return () => clearTimeout(t);
  }, [openId]);

  const hold = () => {
    clearTimeout(holdTimer.current);
    holdRef.current = true;
  };
  const release = (ms) => {
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      holdRef.current = false;
    }, ms);
  };
  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const findCard = (id) =>
    Array.from(contentRef.current?.children || []).find(
      (c) => c.dataset.wishId === id,
    );

  const toggle = (id) => {
    openedAt.current = Date.now();
    const opening = openRef.current !== id;
    setOpenId(opening ? id : null);
    if (opening) {
      // bring the note to the top of the window so all of it can be read
      const box = boxRef.current;
      const card = findCard(id);
      if (box && card) {
        box.scrollTo({
          top: Math.max(0, card.offsetTop - 8),
          behavior: "smooth",
        });
      }
    }
  };

  // Is there more content than fits in the window? Only then does the list flow.
  useEffect(() => {
    const box = boxRef.current;
    const content = contentRef.current;
    if (!box || !content) return;
    const measure = () => setLoop(content.offsetHeight > box.clientHeight + 24);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(content);
    ro.observe(box);
    return () => ro.disconnect();
  }, [wishes.length]);

  // Cards are moved between the two ends of the list, always keeping a buffer so the reader never sees a gap
  const BUF = 120;
  const rotate = (dir) => {
    const box = boxRef.current;
    const content = contentRef.current;
    if (!box || !content || list.length < 2) return;
    // a shift that never got applied must not block the ring for good
    if (pendingShift.current && Date.now() - lastRotate.current > 300)
      pendingShift.current = 0;
    if (pendingShift.current) return;
    const kids = content.children;
    if (kids.length < 2) return;
    const st = box.scrollTop;
    if (dir === 1) {
      // move every card that is already well above the window to the bottom
      let k = 0;
      while (
        k < kids.length - 1 &&
        kids[k + 1].offsetTop - kids[0].offsetTop <= st - BUF
      )
        k++;
      if (k < 1) return;
      pendingShift.current = kids[k].offsetTop - kids[0].offsetTop;
      setHeadId(idOf(list[k]));
    } else {
      // bring cards from the bottom to the top until there is room above the window
      let add = 0;
      let m = 0;
      while (st + add < BUF && m < kids.length - 1) {
        add += kids[kids.length - 1 - m].offsetHeight + 12;
        m++;
      }
      if (m < 1) return;
      pendingShift.current = -add;
      setHeadId(idOf(list[list.length - m]));
    }
    lastRotate.current = Date.now();
  };

  // Keep the reader's place when a card is moved from one end to the other
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (box && pendingShift.current) {
      box.scrollTop -= pendingShift.current;
      pendingShift.current = 0;
      syncRef.current = true;
    }
  }, [headId]);

  // Flow upward on its own; pause while hovering, touching or reading an open wish
  useEffect(() => {
    if (reduceMotion || !loop) return;
    const el = boxRef.current;
    if (!el) return;
    const SPEED = 24; // pixels per second
    let raf;
    let last = performance.now();
    let pos = el.scrollTop;
    const tick = (now) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (syncRef.current) {
        pos = el.scrollTop;
        syncRef.current = false;
      }
      if (holdRef.current || openRef.current !== null) {
        pos = el.scrollTop; // follow wherever the reader scrolled to
      } else {
        pos += SPEED * dt;
        el.scrollTop = pos;
        rotate(1);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion, loop, list]);

  const onScroll = (e) => {
    const el = e.currentTarget;
    // an opened note folds back only once the reader has scrolled it out of view,
    // so a long note can still be scrolled through while reading it
    if (openRef.current !== null && Date.now() - openedAt.current > 900) {
      const card = findCard(openRef.current);
      if (card) {
        const c = card.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        if (c.bottom < b.top + 24 || c.top > b.bottom - 24) setOpenId(null);
      } else {
        setOpenId(null);
      }
    }
    // hand scrolling keeps the ring going in both directions
    if (loop && holdRef.current && Date.now() - lastRotate.current > 150) {
      rotate(1);
      if (el.scrollTop < BUF) rotate(-1);
    }
  };

  const reading = openId !== null;
  const maskImg =
    loop && !reading
      ? "linear-gradient(to bottom, transparent, #000 5%, #000 95%, transparent)"
      : undefined;

  return (
    <div className="relative">
      {!reduceMotion && <WishAmbient />}
      <div
        ref={boxRef}
        onScroll={onScroll}
        onMouseEnter={hold}
        onMouseLeave={() => release(400)}
        onTouchStart={hold}
        onTouchEnd={() => release(3000)}
        onTouchCancel={() => release(3000)}
        onWheel={() => {
          hold();
          release(2500);
        }}
        className={`relative z-10 overflow-y-auto px-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [overflow-anchor:none] transition-[max-height] duration-500 ease-out ${
          reading ? "max-h-[74vh] md:max-h-165" : "max-h-[52vh] md:max-h-140"
        }`}
        style={{ WebkitMaskImage: maskImg, maskImage: maskImg }}
      >
        <div ref={contentRef} className="flow-root">
          {list.map((w, i) => {
            const id = idOf(w);
            return (
              <WishCard
                key={id}
                w={w}
                i={i}
                wid={id}
                open={openId === id}
                isNew={freshKeys?.has(id)}
                onToggle={() => toggle(id)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Wishes({ fade, composeOpen, setComposeOpen }) {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  // "website" is a hidden honeypot field: real people leave it empty
  const [form, setForm] = useState({ name: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  // Wishes that arrive while the page is open are flagged "New" for a while
  const [freshKeys, setFreshKeys] = useState(() => new Set());
  const shownKeys = useRef(new Set());
  const markFresh = (items) => {
    const keys = items.map((w) => `${w.name}|${w.message}`);
    setFreshKeys((prev) => new Set([...prev, ...keys]));
    setTimeout(() => {
      setFreshKeys((prev) => {
        const next = new Set(prev);
        keys.forEach((k) => next.delete(k));
        return next;
      });
    }, 12000);
  };
  // Same wish = same name + message (the local copy and the server copy have different timestamps)
  const wishKey = (w) => `${w.name}|${w.message}`;

  useEffect(() => {
    let off = false;

    const load = async (first) => {
      try {
        const res = await fetch("/api/wishes", { cache: "no-store" });
        const data = await res.json();
        const raw = Array.isArray(data.wishes) ? data.wishes : [];
        const seenKeys = new Set();
        const list = raw.filter((w) => {
          const k = wishKey(w);
          if (seenKeys.has(k)) return false;
          seenKeys.add(k);
          return true;
        });
        if (off) return;
        if (first) {
          shownKeys.current = new Set(list.map(wishKey));
          setWishes(list);
        } else {
          const fresh = list.filter((w) => !shownKeys.current.has(wishKey(w)));
          if (fresh.length) {
            fresh.forEach((w) => shownKeys.current.add(wishKey(w)));
            setWishes((cur) => [...fresh, ...cur]);
            markFresh(fresh);
          }
        }
        setLoadError(false);
      } catch {
        if (!off && first) setLoadError(true);
      } finally {
        if (!off && first) setLoading(false);
      }
    };

    load(true);
    // Quiet background check every 30s, skipped while the tab is hidden
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load(false);
    }, 30000);
    return () => {
      off = true;
      clearInterval(id);
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const message = form.message.trim();
    if (!name || !message) {
      setError("Please add your name and your message.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, website: form.website }),
      });
      const data = await res.json();
      if (data.success) {
        const mine = { name, message, createdAt: new Date().toISOString() };
        shownKeys.current.add(wishKey(mine));
        setWishes((w) =>
          w.some((x) => wishKey(x) === wishKey(mine)) ? w : [mine, ...w],
        );
        markFresh([mine]);
        setForm({ name: "", message: "", website: "" });
        setComposeOpen(false);
        setSent(true);
        setTimeout(() => setSent(false), 6000);
      } else {
        setError(
          data.message || "Could not send your wishes. Please try again.",
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  // Esc closes the form; the page behind doesn't scroll while it is open
  useEffect(() => {
    if (!composeOpen) return;
    const onKey = (e) => e.key === "Escape" && setComposeOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [composeOpen, setComposeOpen]);

  return (
    <>
      <section
        id="wishes"
        className="relative py-24 px-6 bg-wedding-mist overflow-hidden"
      >
        <BloomScatter count={6} className="opacity-50" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <motion.div {...fade} className="text-center mb-10">
            <Heart className="w-8 h-8 text-wedding-gold mx-auto mb-3 fill-current" />
            <h2 className="text-4xl md:text-5xl mb-3 text-wedding-lilacDeep">
              Best wishes
            </h2>
            <p className="text-wedding-inkSoft text-sm md:text-base max-w-md mx-auto">
              Leave a kind word for Franca &amp; Abanum. Every message will be
              read and treasured.
            </p>
          </motion.div>

          <motion.div {...fade} className="text-center -mt-2 mb-10">
            <button
              type="button"
              onClick={() => setComposeOpen(true)}
              className="inline-flex items-center gap-2 bg-wedding-lilacDeep hover:bg-wedding-lilac text-white px-6 py-3 rounded-full font-medium transition shadow-glass border border-wedding-gold/60"
            >
              <Feather className="w-4 h-4" /> Write a wish
            </button>
          </motion.div>

          <div className="mt-10 space-y-4">
            {loading && (
              <div aria-live="polite" aria-busy="true">
                <div className="flex flex-col items-center gap-2 mb-6">
                  <div className="relative w-12 h-12">
                    <span
                      className="absolute inset-0"
                      style={{ animation: "bloom-turn 6s linear infinite" }}
                    >
                      <Blossom className="w-full h-full" color="#b79fd9" />
                    </span>
                    <motion.span
                      className="absolute -left-4 top-6 w-5 h-5"
                      animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Blossom className="w-full h-full" color="#ead7a0" />
                    </motion.span>
                    <motion.span
                      className="absolute -right-4 top-1 w-4 h-4"
                      animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.7 }}
                    >
                      <Blossom className="w-full h-full" color="#d9cbee" />
                    </motion.span>
                  </div>
                  <p className="font-display italic text-wedding-lilacDeep">
                    Gathering warm wishes
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        animate={{ opacity: [0.2, 1, 0.2] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          delay: d * 0.2,
                        }}
                      >
                        .
                      </motion.span>
                    ))}
                  </p>
                </div>

                {/* shimmering placeholder cards */}
                <div className="space-y-4">
                  {[0, 1, 2].map((k) => (
                    <div
                      key={k}
                      className="relative overflow-hidden bg-white/80 gold-border rounded-2xl shadow-glassSoft px-5 py-5"
                    >
                      <div className="h-3 rounded-full bg-wedding-mist w-11/12 mb-3" />
                      <div className="h-3 rounded-full bg-wedding-mist w-8/12 mb-5" />
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-wedding-mist" />
                        <div className="h-3 rounded-full bg-wedding-mist w-24" />
                      </div>
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-white/80 to-transparent"
                        initial={{ x: "-100%" }}
                        animate={{ x: "300%" }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: k * 0.25,
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!loading && loadError && (
              <p className="text-center text-sm text-wedding-inkSoft">
                We couldn't load the wishes right now.
              </p>
            )}
            {!loading && !loadError && wishes.length === 0 && (
              <p className="text-center text-sm text-wedding-inkSoft">
                Be the first to leave a wish.
              </p>
            )}

            {wishes.length > 0 && (
              <WishShade wishes={wishes.slice(0, 60)} freshKeys={freshKeys} />
            )}
          </div>
        </div>
      </section>
      {/* Thank-you toast */}
      <AnimatePresence>
        {sent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            role="status"
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-80 flex items-center gap-2 bg-white gold-border rounded-full shadow-glass px-5 py-3 text-sm text-wedding-lilacDeep"
          >
            <Check className="w-4 h-4" /> Thank you! Your wish has been sent.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Write-a-wish form */}
      <AnimatePresence>
        {composeOpen && (
          <motion.div
            className="fixed inset-0 z-80 flex items-end sm:items-center justify-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-wedding-ink/50 backdrop-blur-sm"
              onClick={() => setComposeOpen(false)}
            />
            <motion.form
              role="dialog"
              aria-modal="true"
              aria-labelledby="wish-title"
              onSubmit={submit}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 26 }}
              className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-wedding-ivory gold-border rounded-t-3xl sm:rounded-3xl shadow-glass p-6 space-y-4"
            >
              <div className="flex items-start justify-between">
                <span className="w-11 h-11 rounded-full bg-wedding-mist gold-border relative flex items-center justify-center text-wedding-lilacDeep">
                  <Feather className="w-5 h-5" />
                </span>
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full border border-wedding-lilac text-wedding-lilacDeep flex items-center justify-center hover:bg-wedding-mist transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div>
                <h3
                  id="wish-title"
                  className="text-3xl text-wedding-lilacDeep font-display"
                >
                  Write a wish
                </h3>
                <p className="text-sm text-wedding-inkSoft mt-1">
                  Your name and message will be visible to everyone who visits.
                </p>
              </div>

              <div>
                <label
                  htmlFor="wish-name"
                  className="block text-xs text-wedding-inkSoft mb-2 font-medium"
                >
                  Your name
                </label>
                <input
                  id="wish-name"
                  type="text"
                  maxLength={60}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={WISH_INPUT}
                  placeholder="e.g. Aunty Grace"
                />
              </div>
              <div>
                <label
                  htmlFor="wish-message"
                  className="block text-xs text-wedding-inkSoft mb-2 font-medium"
                >
                  Your wish
                </label>
                <textarea
                  id="wish-message"
                  rows={4}
                  maxLength={500}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className={`${WISH_INPUT} resize-none`}
                  placeholder="Dear Franca & Abanum, ..."
                />
                <p className="text-[11px] text-wedding-inkSoft/70 mt-1 text-right">
                  {form.message.length}/500
                </p>
              </div>

              {/* honeypot, hidden from people */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
              />

              {error && (
                <div className="flex items-center gap-2 text-rose-600 bg-rose-500/10 p-3 rounded-xl text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" /> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-wedding-lilacDeep hover:bg-wedding-lilac text-white py-3.5 rounded-xl font-medium transition flex items-center justify-center gap-2 shadow-glass disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {sending ? "Sending..." : "Send my wish"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- Page ---------- */

export default function WeddingInvite() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const audioRef = useRef(null);

  // Always start at the top on load / refresh
  useEffect(() => {
    window.scrollTo(0, 0);
    if ("scrollRestoration" in window.history)
      window.history.scrollRestoration = "manual";
  }, []);

  const safePlay = () => {
    try {
      const p = audioRef.current?.play();
      if (p && typeof p.then === "function") {
        p.then(() => setIsPlaying(true)).catch((e) => {
          console.log("Audio play blocked:", e);
          setIsPlaying(false);
        });
      } else {
        setIsPlaying(true);
      }
    } catch (e) {
      console.log("Audio error:", e);
      setIsPlaying(false);
    }
  };

  const toggleAudio = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      safePlay();
    }
  };

  const enter = () => {
    setHasEntered(true); // open the page first, music is a bonus
    safePlay();
  };

  const weddingDate = new Date(WEDDING_ISO).getTime();

  useEffect(() => {
    document.body.style.overflow = hasEntered ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [hasEntered]);

  const [openFaq, setOpenFaq] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);

  /* Bank */
  const [currency, setCurrency] = useState("NGN");
  const [copied, setCopied] = useState("");
  const copy = (text, key) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(""), 1800);
    });
  };

  const chapters = [
    {
      title: "How We Met",
      body: [
        "It began with a familiar face on a little road to work. A chance encounter brought two old acquaintances together again, and warm greetings blossomed into friendship, laughter, and a love that felt like home.",
        "Somewhere along the way, we found something beautiful—a love worth choosing, a future worth building, and a forever worth sharing.",
        "What began as an ordinary walk became the beginning of our extraordinary journey.",
        "Forever starts with us.",
      ],
      label: "First Photo",
      duo: [
        { name: "Franca", image: "/images/story/how_we_met_2.jpeg" },
        { name: "Abanum", image: "/images/story/how_we_met_1.jpeg" },
      ],
    },
    {
      title: "Growing Together",
      body: [
        "Our love story is one of growth, shared dreams, and inspiring each other to achieve more.",
        "Through our shared passion for Occupational Safety and Health, Abanum, a NEBOSH Scholar and holder of the International General Certificate, became a source of guidance and encouragement in my professional journey. His support inspired me to keep pursuing my dreams, and in 2026, I won the NEBOSH L’Oréal International Bursary: Enabling Women in Health and Safety. This milestone reminds me of the beauty of having someone who believes in my potential.",
        "Together, we have learned that love means more than sharing beautiful moments; it means supporting each other’s dreams, celebrating every victory, and growing together.",
        "Together, we are building a love story rooted in purpose, possibility, and shared success.",
      ],
      label: "Together",
      photos: [
        {
          label: "Growing Together",
          image: "/images/story/growing_together_2.jpeg",
        },
        { label: "Together", image: "/images/story/growing_together_1.jpeg" },
      ],
    },
    {
      title: "A Beginning Called Forever",
      body: [
        "Somewhere along the way, we stopped imagining a future apart and began dreaming of all we could become together. Forever no longer felt like a distant dream; it felt like home.",
        "As we begin this new chapter, we choose to love, support, and grow with each other through every season of life. We look forward to building a home filled with laughter, understanding, shared dreams, and beautiful memories.",
        "Ours may not be a perfect love story, but it is real—rooted in friendship, guided by purpose, and strengthened by the daily choice to choose each other.",
        "Today, tomorrow, and always, it will be us.",
      ],
      label: "Forever",
      image: "/images/story/a_beginning_called_forever.jpeg",
      pos: "object-[50%_60%]",
    },
  ];

  const memories = [
    { label: "", image: "/images/gallery/gallery_1.jpeg" },
    { label: "", image: "/images/gallery/gallery_2.jpeg" },
    { label: "", image: "/images/gallery/gallery_3.jpeg" },
    { label: "", image: "/images/gallery/gallery_4.jpeg" },
    { label: "", image: "/images/gallery/gallery_5.jpeg" },
    { label: "", image: "/images/gallery/gallery_6.jpeg" },
  ];

  const faqs = [
    {
      q: "Who can attend the wedding talk at the Kingdom Hall?",
      a: "Everyone is welcome to attend the wedding talk at the Kingdom Hall.",
    },
    {
      q: "Will there be a reception after the wedding talk?",
      a: "Yes, there will be a small get-together afterwards for close friends and family, strictly by invitation.",
    },
    {
      q: "Can I attend the reception without an invitation?",
      a: "The reception is by invitation only. We kindly ask everyone to respect this arrangement.",
    },
    {
      q: "How can I get an invitation to the reception?",
      a: "If you would like to attend the reception kindly leave us a message for the invitation code.",
    },
    {
      q: "Does attending the Kingdom Hall wedding talk mean I am invited to the reception?",
      a: "No. The wedding talk and the reception are separate arrangements. Everyone is welcome at the Kingdom Hall, while the reception is reserved for invited guests.",
    },
  ];

  const colors = [
    { name: "Gold", hex: "#c9a24b" },
    { name: "Olive Green", hex: "#6f7d3a" },
    { name: "Lilac", hex: "#b79fd9" },
    { name: "Burgundy", hex: "#800020" },
    { name: "White", hex: "#ffffff" },
  ];

  const quoteWords = QUOTE_TEXT.split(" ");

  const fade = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.7 },
  };

  return (
    <div className="min-h-screen bg-wedding-ivory text-wedding-ink overflow-x-hidden relative font-body">
      <audio ref={audioRef} loop src="/audio/count-on-you.mp3" />

      {/* ENTRY SCREEN */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-70 flex flex-col items-center justify-between text-center px-6 py-14 overflow-hidden"
          >
            <EntryBackdrop />
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="relative flex flex-col items-center"
            >
              <Blossom className="w-12 h-12 mb-4" color="#f6e3a1" />
              <span className="text-base text-white/90 font-display italic drop-shadow">
                You're invited to the wedding of
              </span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="relative flex flex-col items-center"
            >
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-display mb-2 text-white drop-shadow-lg">
                Franca <span className="gold-text italic">&amp;</span> Abanum
              </h1>
              <p className="text-sm text-white/85 mb-8 tracking-[0.25em] uppercase">
                December 12, 2026
              </p>
              <button
                onClick={enter}
                className="bg-wedding-lilacDeep hover:bg-wedding-lilac text-white px-8 py-3.5 rounded-full font-medium transition shadow-glass flex items-center gap-2 border border-wedding-gold/60"
              >
                <Music2 className="w-4 h-4" /> Open invitation
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MUSIC TOGGLE */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={toggleAudio}
          title="Toggle our song"
          aria-label="Toggle music"
          className="bg-white/80 border border-wedding-gold/60 text-wedding-lilacDeep p-4 rounded-full shadow-glass hover:bg-white transition"
        >
          {isPlaying ? (
            <span className="flex items-end gap-0.5 h-4 w-4">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-1 bg-wedding-lilacDeep rounded-full"
                  animate={{ height: ["30%", "100%", "45%", "80%", "30%"] }}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </span>
          ) : (
            <Music2 className="w-4 h-4" />
          )}
        </button>
      </div>

      <FloatingGift />
      <FloatingWish onClick={() => setComposeOpen(true)} hidden={composeOpen} />

      {/* HERO */}
      <section className="relative min-h-screen overflow-hidden bg-[#2a0f1a] text-white">
        <div className="absolute inset-0 md:left-[42%]">
          <motion.div
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={`${P}/hero.jpg`}
              alt="Franca and Abanum"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 60vw"
              className="object-cover object-[25%_25%]"
            />
          </motion.div>
          <div className="absolute inset-0 bg-linear-to-b from-black/65 via-black/5 to-black/85 md:bg-linear-to-r md:from-[#2a0f1a] md:via-[#2a0f1a]/25 md:to-transparent" />
        </div>
        <BloomDrift count={4} />

        <div className="relative z-20 min-h-screen flex flex-col justify-between md:justify-center md:gap-10 px-6 md:pl-14 lg:pl-24 md:w-1/2 pt-20 pb-10 text-center md:text-left">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="font-display italic text-wedding-goldPale text-lg"
          >
            Together with their families
          </motion.p>

          <div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white drop-shadow-lg mb-2"
            >
              Franca <span className="gold-text italic">&amp;</span> Abanum
            </motion.h1>
            <p className="text-lg md:text-xl text-white/85 font-light mb-8">
              Saturday, December 12, 2026
            </p>

            <div className="md:[&>div]:mx-0 md:[&>div]:mb-0">
              <Countdown target={weddingDate} />
            </div>

            <a
              href="#story"
              className="mt-6 md:mt-10 flex flex-col items-center md:items-start text-wedding-goldPale text-sm"
              aria-label="Read our story"
            >
              <span className="font-display italic">Our story</span>
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                <ChevronDown className="w-5 h-5" />
              </motion.span>
            </a>
          </div>
        </div>
      </section>

      <LoveChapters />

      {/* STORY */}
      <section
        id="story"
        className="relative py-24 px-6 bg-wedding-mist overflow-hidden"
      >
        <BloomScatter count={8} className="opacity-60" />
        <div className="relative max-w-4xl mx-auto">
          <motion.div {...fade} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl mb-4 text-wedding-lilacDeep">
              Where it all began
            </h2>
            <p className="text-wedding-inkSoft max-w-xl mx-auto text-sm md:text-base">
              Every love story is beautiful, but ours is our favourite.
            </p>
          </motion.div>

          <div className="space-y-16 md:space-y-20">
            {chapters.map((c, idx) => {
              const reverse = idx % 2 === 1;
              return (
                <div
                  key={c.title}
                  className="grid md:grid-cols-2 gap-8 md:gap-14 items-center"
                >
                  <motion.div
                    {...fade}
                    className={`space-y-4 ${reverse ? "md:order-2" : ""}`}
                  >
                    <h3 className="text-2xl md:text-3xl text-wedding-lilacDeep">
                      {c.title}
                    </h3>
                    <div className="space-y-4 text-wedding-inkSoft leading-relaxed text-sm md:text-base">
                      {c.body.map((para, pi) => (
                        <p key={pi}>{para}</p>
                      ))}
                    </div>
                  </motion.div>
                  <div className={reverse ? "md:order-1" : ""}>
                    {c.duo ? (
                      <MeetingDuo people={c.duo} />
                    ) : c.photos ? (
                      <PhotoStack photos={c.photos} />
                    ) : (
                      <div className="rounded-4xl p-2 bg-white gold-border relative shadow-glass">
                        <div className="relative w-full aspect-4/5 rounded-3xl overflow-hidden">
                          <SmartImage
                            src={c.image}
                            alt={c.label}
                            label={c.label}
                            className={c.pos || ""}
                            sizes="(max-width: 768px) 100vw, 450px"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-16">
            <BloomRow />
            <p className="mt-4 text-center font-display italic text-wedding-lilacDeep">
              #FA_2026
            </p>
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section
        className="relative py-28 md:py-40 px-6 overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse at 15% 10%, #b79fe8 0%, transparent 50%), radial-gradient(ellipse at 90% 100%, rgba(212,169,55,0.38) 0%, transparent 45%), linear-gradient(to bottom, #6a45a6, #3e2570)",
        }}
      >
        {/* photo behind the quote */}
        <div className="absolute inset-0" aria-hidden="true">
          <Image
            src={`${P}/quote.jpg`}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[50%_45%] opacity-55"
          />
          <div className="absolute inset-0 bg-linear-to-b from-[#3e2570]/80 via-[#3e2570]/50 to-[#2a1750]/85" />
        </div>

        {/* giant slow-turning blossoms for depth */}
        <div
          className="absolute -top-24 -left-24 w-72 h-72 md:w-104 md:h-104 opacity-25 pointer-events-none"
          style={{ animation: "bloom-turn 90s linear infinite" }}
        >
          <Blossom className="w-full h-full" color="#d9cbee" />
        </div>
        <div
          className="absolute -bottom-28 -right-24 w-72 h-72 md:w-104 md:h-104 opacity-25 pointer-events-none"
          style={{ animation: "bloom-turn 110s linear infinite reverse" }}
        >
          <Blossom className="w-full h-full" color="#f6e3a1" />
        </div>

        {/* glowing concentric rings behind the quote */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="absolute -translate-x-1/2 -translate-y-1/2 w-72 h-72 md:w-120 md:h-120 rounded-full bg-wedding-gold/20 blur-3xl" />
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-76 h-76 md:w-136 md:h-136 rounded-full gold-border opacity-40"
            style={{ animation: "ring-breathe 7s ease-in-out infinite" }}
          />
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-100 h-100 md:w-176 md:h-176 rounded-full gold-border opacity-20"
            style={{ animation: "ring-breathe 9s ease-in-out 1s infinite" }}
          />
        </div>

        {/* twinkling sparkles */}
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute w-3 h-3 gold-fill pointer-events-none [clip-path:polygon(50%_0,60%_40%,100%_50%,60%_60%,50%_100%,40%_60%,0_50%,40%_40%)]"
            style={{
              left: `${(i * 29 + 7) % 94}%`,
              top: `${(i * 43 + 9) % 88}%`,
              animation: `twinkle ${3 + (i % 4)}s ease-in-out ${(i % 5) * 0.6}s infinite`,
            }}
          />
        ))}

        {/* organic wave edges blend into the neighbouring sections; drawn above the flowers so they never spill past the curve */}
        <svg
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 w-full h-10 md:h-16 z-20 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0 0H1440V40C1200 90 960 90 720 50C480 10 240 10 0 50Z"
            fill="#f3edfc"
          />
        </svg>
        <svg
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-10 md:h-16 rotate-180 z-20 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0 0H1440V40C1200 90 960 90 720 50C480 10 240 10 0 50Z"
            fill="#fffdf8"
          />
        </svg>

        <figure className="relative z-10 max-w-2xl mx-auto text-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            aria-hidden="true"
            className="gold-text block font-display text-8xl md:text-9xl leading-none h-12 md:h-16 select-none"
          >
            &ldquo;
          </motion.span>

          <blockquote className="mt-6">
            <motion.p
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.09 } },
              }}
              className="font-display italic text-2xl sm:text-3xl md:text-5xl leading-snug md:leading-tight text-white"
            >
              {quoteWords.map((w, i) => (
                <motion.span
                  key={i}
                  className="inline-block mr-[0.28em]"
                  variants={{
                    hidden: { opacity: 0, y: 14 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
                  }}
                >
                  {w}
                </motion.span>
              ))}
            </motion.p>
            {QUOTE_NOTE && (
              <motion.p
                {...fade}
                className="mt-8 text-sm md:text-base leading-relaxed text-white/85 max-w-md mx-auto"
              >
                {QUOTE_NOTE}
              </motion.p>
            )}
          </blockquote>

          <motion.div
            {...fade}
            className="flex items-center justify-center gap-4 mt-10"
          >
            <span className="h-px w-14 gold-fill" />
            <BloomRow n={3} />
            <span className="h-px w-14 gold-fill" />
          </motion.div>
          {/* <figcaption className="mt-4 font-display italic text-xl gold-text">
            {QUOTE_BY}
          </figcaption> */}
        </figure>
      </section>

      {/* GALLERY */}
      <section className="py-24 px-6 bg-wedding-ivory overflow-hidden">
        <motion.div {...fade} className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl mb-4 text-wedding-lilacDeep">
            Photo gallery
          </h2>
          <p className="text-wedding-inkSoft max-w-xl mx-auto text-sm md:text-base">
            A few of our favourite memories on the way to this one.
          </p>
        </motion.div>
        <ModernGallery items={memories} />
      </section>

      <PhotoBanner
        src={`${P}/venue.jpg`}
        pos="50% 28%"
        eyebrow="Save the date"
        title="Come celebrate with us"
      />

      {/* WHEN & WHERE */}
      <section className="relative py-24 px-6 bg-wedding-mist overflow-hidden">
        <BloomDrift count={4} />
        <motion.div
          {...fade}
          className="relative z-10 max-w-lg mx-auto text-center mb-10"
        >
          <h2 className="text-4xl md:text-5xl text-wedding-lilacDeep mb-4">
            When &amp; where
          </h2>
          <p className="text-wedding-inkSoft text-sm md:text-base leading-relaxed">
            Join us for an afternoon of love, laughter, and celebration with
            family and close friends as we begin forever together.
          </p>
        </motion.div>

        <motion.div
          {...fade}
          className="glass-sheen relative z-10 max-w-lg mx-auto bg-white/80 p-8 md:p-12 rounded-3xl gold-border shadow-glass text-center"
        >
          <Calendar className="w-8 h-8 text-wedding-lilacDeep mx-auto mb-4" />
          <span className="text-sm text-wedding-lilacDeep font-display italic">
            Save the date
          </span>
          <h2 className="text-5xl md:text-6xl gold-text my-3">
            12 · 12 · 2026
          </h2>
          <p className="text-wedding-inkSoft text-sm mb-8">
            Saturday · Kingdom Hall talk at 11:00 AM WAT
          </p>

          <div className="bg-wedding-ivory rounded-2xl p-5 mb-8 text-wedding-ink">
            <div className="font-display text-lg mb-3 text-wedding-lilacDeep">
              December 2026
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2 text-wedding-lilacDeep/70 font-semibold">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs items-center">
              {/* Dec 1, 2026 is a Tuesday → 2 leading blanks */}
              {[null, null, ...Array.from({ length: 31 }, (_, i) => i + 1)].map(
                (day, i) =>
                  day === null ? (
                    <span key={`b${i}`} />
                  ) : (
                    <span
                      key={day}
                      className={`py-2 rounded-lg flex items-center justify-center ${
                        day === 12
                          ? "bg-wedding-lilac text-white font-bold ring-2 ring-wedding-gold"
                          : "text-wedding-ink/80"
                      }`}
                    >
                      {day === 12 ? (
                        <Heart
                          className="w-4 h-4 fill-current"
                          aria-label="12"
                        />
                      ) : (
                        day
                      )}
                    </span>
                  ),
              )}
            </div>
          </div>

          <div className="text-left bg-wedding-ivory rounded-2xl p-5 mb-4">
            <div className="flex items-start gap-3 mb-4">
              <MapPin className="w-5 h-5 text-wedding-lilacDeep mt-0.5 shrink-0" />
              <div>
                <h3 className="text-lg text-wedding-ink">{VENUE_NAME}</h3>
                <p className="text-sm text-wedding-inkSoft">{VENUE_ADDRESS}</p>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden aspect-4/3 bg-wedding-mist">
              <iframe
                title="Venue map"
                src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          {/* Online option: paste the Zoom link into ZOOM_LINK at the top of the file */}
          <div className="bg-wedding-ivory rounded-2xl p-5 mb-4 text-left">
            <div className="flex items-start gap-3">
              <Video className="w-5 h-5 text-wedding-lilacDeep mt-0.5 shrink-0" />
              <div className="flex-1">
                <h3 className="text-lg text-wedding-ink">Join online</h3>
                {ZOOM_LINK ? (
                  <>
                    <p className="text-sm text-wedding-inkSoft mb-3">
                      Can't make it in person? Join the Kingdom Hall talk on
                      Zoom.
                    </p>
                    <a
                      href={ZOOM_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-wedding-lilacDeep hover:bg-wedding-lilac text-white px-5 py-3 rounded-xl text-sm font-medium transition"
                    >
                      <Video className="w-4 h-4" /> Join on Zoom
                    </a>
                    <p className="text-xs text-wedding-inkSoft mt-3">
                      Meeting ID: {ZOOM_ID}
                      <br />
                      Passcode: {ZOOM_PASSCODE}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-wedding-inkSoft">
                    The Zoom link for the Kingdom Hall talk will be shared here
                    soon.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-wedding-lilacDeep hover:bg-wedding-lilac text-white px-5 py-3.5 rounded-xl text-sm font-medium transition"
            >
              <MapPin className="w-4 h-4" />
              Get Directions
            </a>
            <a
              href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Franca+%26+Abanum+Wedding&dates=20261212T100000Z/20261212T120000Z&details=Join+us+for+our+wedding+celebration!&location=Kingdom+Hall+of+Jehovah%27s+Witnesses"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 gold-fill hover:brightness-110 text-wedding-ink px-5 py-3.5 rounded-xl text-sm font-medium transition"
            >
              <Calendar className="w-4 h-4" />
              Add to Calendar
            </a>
          </div>
        </motion.div>
      </section>

      <PhotoBanner
        src={`${P}/gift.jpg`}
        pos="50% 50%"
        eyebrow="With all our love"
        title="Two hearts, one promise"
        className="h-[45vh] md:h-[60vh]"
        tint="from-black/30 via-black/20 to-black/65"
      />

      {/* GIFT / BANK DETAILS */}
      <section
        id="gift"
        className="relative py-24 px-6 bg-wedding-ivory overflow-hidden"
      >
        <BloomScatter count={7} className="opacity-50" />
        <motion.div
          {...fade}
          className="relative z-10 max-w-md mx-auto text-center"
        >
          <Landmark className="w-8 h-8 text-wedding-gold mx-auto mb-3" />
          <h2 className="text-3xl md:text-4xl mb-3 text-wedding-lilacDeep">
            With love, a gift
          </h2>
          <p className="text-sm text-wedding-inkSoft mb-8">
            Your presence is the greatest gift. If you would like to bless us
            further, choose a currency to see our account details.
          </p>

          <div
            className="inline-flex p-1 rounded-full bg-wedding-mist border border-wedding-lilac/50 mb-6"
            role="tablist"
          >
            {["NGN", "USD"].map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={currency === c}
                onClick={() => setCurrency(c)}
                className={`px-7 py-2 rounded-full text-sm font-medium transition ${
                  currency === c
                    ? "bg-wedding-lilacDeep text-white shadow-glassSoft"
                    : "text-wedding-inkSoft hover:text-wedding-ink"
                }`}
              >
                {c === "NGN" ? "₦ NGN" : "$ USD"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currency}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-3xl gold-border relative shadow-glass divide-y divide-wedding-gold/20 text-left"
            >
              {BANK[currency].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div>
                    <span className="block text-xs text-wedding-inkSoft/80">
                      {label}
                    </span>
                    <span className="font-display text-wedding-ink">
                      {value}
                    </span>
                  </div>
                  <button
                    onClick={() => copy(value, `${currency}-${label}`)}
                    aria-label={`Copy ${label}`}
                    className="p-2 rounded-full text-wedding-lilacDeep hover:bg-wedding-mist transition"
                  >
                    {copied === `${currency}-${label}` ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* DRESS CODE */}
      <section className="relative overflow-hidden py-24 px-6 bg-wedding-mist text-center">
        <motion.div {...fade} className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl mb-4 text-wedding-lilacDeep">
            Dress code &amp; colours
          </h2>
          <p className="text-wedding-inkSoft mb-12">
            We would love to see our guests dressed in our wedding palette.
          </p>
          <div className="flex flex-nowrap justify-center gap-[2vw] sm:gap-5 md:gap-8">
            {colors.map((c) => (
              <motion.div
                key={c.hex}
                whileHover={{ scale: 1.08 }}
                className="flex flex-col items-center w-[15vw] max-w-24"
              >
                <div
                  className="w-full max-w-20 aspect-square rounded-full shadow-glassSoft gold-border relative mb-2"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="text-[2.8vw] sm:text-xs text-center leading-tight text-wedding-inkSoft font-medium">
                  {c.name}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 md:gap-6 max-w-xl mx-auto">
            {[`${P}/dress-1.jpg`, `${P}/dress-2.jpg`].map((src, i) => (
              <motion.div
                key={src}
                initial={{ opacity: 0, y: 30, rotate: i === 0 ? -2 : 2 }}
                whileInView={{ opacity: 1, y: 0, rotate: i === 0 ? -1.5 : 1.5 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.15 }}
                className="relative aspect-3/4 rounded-3xl overflow-hidden gold-border shadow-glass bg-wedding-ivory"
              >
                <SmartImage
                  src={src}
                  alt="Franca and Abanum in burgundy and gold"
                  sizes="(max-width: 768px) 45vw, 280px"
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* FAQ */}
      <section className="relative overflow-hidden py-24 px-6 bg-wedding-ivory">
        <div className="relative z-10 max-w-3xl mx-auto">
          <motion.div {...fade} className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl mb-3 text-wedding-lilacDeep">
              Frequently Asked Questions (FAQs)
            </h2>
            <p className="text-wedding-inkSoft">
              Got questions? We have answers.
            </p>
          </motion.div>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div
                key={i}
                className="bg-white/80 gold-border relative rounded-2xl overflow-hidden shadow-glassSoft"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-6 py-4 font-medium text-wedding-ink flex justify-between items-center gap-4 hover:bg-white transition font-display"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-wedding-lilacDeep transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-6 text-sm text-wedding-inkSoft overflow-hidden"
                    >
                      <p className="pb-4">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Enquiry contacts */}
          <motion.div
            {...fade}
            className="mt-10 bg-white/80 gold-border relative rounded-2xl shadow-glassSoft px-6 py-6 text-center"
          >
            <p className="text-sm text-wedding-inkSoft mb-4">
              For any enquiries, please call or message:
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {CONTACTS.map((num) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="inline-flex items-center justify-center gap-2 bg-wedding-lilacDeep hover:bg-wedding-lilac text-white px-6 py-3 rounded-xl text-sm font-medium transition"
                >
                  <Phone className="w-4 h-4" /> {num}
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* BEST WISHES */}
      <Wishes
        fade={fade}
        composeOpen={composeOpen}
        setComposeOpen={setComposeOpen}
      />

      <MomentsReel />

      <PhotoBanner
        src={`${P}/closing.jpg`}
        pos="50% 28%"
        eyebrow="With love and gratitude"
        title="See you on the 12th"
        // sub="Franca & Abanum"
        className="h-[70vh] md:h-[85vh]"
        tint="from-black/20 via-black/10 to-black/80"
      />

      {/* FOOTER */}
      <footer className="relative overflow-hidden py-12 text-center text-xs text-wedding-inkSoft/70 border-t border-wedding-gold/30 bg-wedding-ivory">
        <BloomRow n={5} className="relative z-10 mb-3" />
        <p className="relative z-10 text-base text-wedding-ink font-display">
          Franca &amp; Abanum
        </p>
      </footer>
    </div>
  );
}
