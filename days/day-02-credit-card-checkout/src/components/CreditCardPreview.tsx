import { useRef } from "react";
import { Wifi } from "lucide-react";
import { BRAND_LABEL, detectBrand, formatExpiry, type Brand } from "../lib/card";
import { cn } from "../lib/cn";

interface Props {
  numberDigits: string;
  name: string;
  expiryDigits: string;
  flipped: boolean;
}

const BRAND_STYLES: Record<Brand, string> = {
  visa: "from-slate-900 via-[#12264a] to-[#1d3a6e]",
  mastercard: "from-zinc-900 via-neutral-800 to-stone-700",
  amex: "from-teal-950 via-[#0b3b3f] to-emerald-800",
  unknown: "from-slate-900 via-[#111827] to-indigo-950",
};

function BrandMark({ brand }: { brand: Brand }) {
  if (brand === "mastercard") {
    return (
      <span className="flex items-center" aria-hidden="true">
        <span className="h-6 w-6 rounded-full bg-red-500/90" />
        <span className="-ml-2.5 h-6 w-6 rounded-full bg-amber-400/90 mix-blend-screen" />
      </span>
    );
  }
  if (brand === "visa") return <span className="text-lg font-black italic tracking-widest">VISA</span>;
  if (brand === "amex") return <span className="rounded-sm bg-white/15 px-2 py-1 text-xs font-black tracking-widest">AMEX</span>;
  return <span className="text-xs font-semibold tracking-[0.2em] text-white/60">CARD</span>;
}

export default function CreditCardPreview({ numberDigits, name, expiryDigits, flipped }: Props) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const brand = detectBrand(numberDigits);
  // Padded display so bullet groups show while typing (formatCardNumber strips non-digits,
  // so build the grouped string manually from the padded digits/bullets).
  const padded = (numberDigits + "•".repeat(16)).slice(0, brand === "amex" ? 15 : 16);
  const shownNumber = brand === "amex"
    ? [padded.slice(0, 4), padded.slice(4, 10), padded.slice(10, 15)].filter(Boolean).join("  ")
    : padded.replace(/(.{4})/g, "$1  ").trim();

  const reducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = tiltRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transition = "transform 60ms linear";
    el.style.transform = `rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 14).toFixed(2)}deg)`;
    el.style.setProperty("--mx", `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((ny + 0.5) * 100).toFixed(1)}%`);
  }

  function onPointerLeave() {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transition = "transform 450ms cubic-bezier(0.22,1,0.36,1)";
    el.style.transform = "rotateX(0deg) rotateY(0deg)";
  }

  const holder = (name.trim() || "Jane Doe").toUpperCase().slice(0, 26);
  const expiryShown = expiryDigits ? formatExpiry(expiryDigits) : "MM / YY";

  return (
    <div className="[perspective:1200px]" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <div ref={tiltRef} className="preserve-3d will-change-transform">
        <div
          className={cn(
            "preserve-3d relative aspect-[1.586/1] w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            flipped && "[transform:rotateY(180deg)]",
          )}
          aria-hidden="true"
        >
          {/* FRONT */}
          <div
            className={cn(
              "backface-hidden absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-2xl shadow-slate-900/30 sm:p-6",
              BRAND_STYLES[brand],
            )}
          >
            <div className="card-glare pointer-events-none absolute inset-0" />
            <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-indigo-500/20 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <span className="text-xs font-bold tracking-[0.25em]">LUMEN&nbsp;PAY</span>
              <span className="flex items-center gap-2">
                <Wifi className="h-4 w-4 rotate-90 text-white/80" />
                <BrandMark brand={brand} />
              </span>
            </div>
            <div className="relative mt-6 h-9 w-12 rounded-md bg-gradient-to-br from-amber-200 via-[#e8c26a] to-amber-500 shadow-inner sm:mt-7">
              <span className="absolute inset-x-1 top-1/2 h-px bg-amber-800/50" />
              <span className="absolute inset-y-1 left-1/2 w-px bg-amber-800/50" />
            </div>
            <p className="relative mt-5 font-mono text-[clamp(1rem,4.5vw,1.35rem)] font-semibold tracking-[0.08em] sm:mt-6">
              {shownNumber}
            </p>
            <div className="relative mt-4 flex items-end justify-between gap-4 sm:mt-5">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-[0.2em] text-white/60">CARD HOLDER</p>
                <p className="truncate text-sm font-medium tracking-wide">{holder}</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-semibold tracking-[0.2em] text-white/60">EXPIRES</p>
                <p className="text-sm font-medium tracking-wide">{expiryShown}</p>
              </div>
            </div>
            <p className="relative mt-3 text-[10px] leading-relaxed text-white/75">
              {brand !== "unknown" ? `${BRAND_LABEL[brand]} · ` : ""}Fictional demo card — never enter a real number
            </p>
          </div>

          {/* BACK */}
          <div
            className={cn(
              "card-back backface-hidden absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-2xl shadow-slate-900/30 sm:p-6",
              BRAND_STYLES[brand],
            )}
          >
            <div className="card-glare pointer-events-none absolute inset-0" />
            <div className="absolute inset-x-0 top-5 h-10 bg-black/70" />
            <div className="relative mt-16 flex items-center gap-3">
              <div className="h-9 flex-1 rounded-sm bg-[repeating-linear-gradient(45deg,#e5e7eb_0_6px,#d1d5db_6px_12px)]" />
              <span className="rounded-sm bg-white px-2 py-1 font-mono text-xs font-bold text-slate-900">•••</span>
            </div>
            <p className="relative mt-4 text-[11px] leading-relaxed text-white/70">
              The 3-digit code on the back (4 digits on Amex front). Never stored, logged or sent anywhere in this demo.
            </p>
            <div className="relative mt-6 flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.25em]">LUMEN&nbsp;PAY</span>
              <BrandMark brand={brand} />
            </div>
            <p className="relative mt-2 font-mono text-xs tracking-widest text-white/50">
              {numberDigits ? `•••• ${numberDigits.slice(-4)}` : "•••• ••••"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
