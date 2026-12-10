import { Headphones, Briefcase, Lock, Minus, Plus, RotateCcw, ShieldCheck, Truck } from "lucide-react";

export const HEADPHONES_PRICE_CENTS = 28900;
export const CASE_PRICE_CENTS = 4900;
export const TAX_RATE = 0.08;

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export interface Totals {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export function computeTotals(headphonesQty: number): Totals {
  const subtotalCents = HEADPHONES_PRICE_CENTS * headphonesQty + CASE_PRICE_CENTS;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}

interface Props {
  headphonesQty: number;
  onQtyChange: (qty: number) => void;
  totals: Totals;
  disabled?: boolean;
}

export default function OrderSummary({ headphonesQty, onQtyChange, totals, disabled }: Props) {
  const itemCount = headphonesQty + 1;
  return (
    <aside aria-labelledby="summary-heading" className="rounded-3xl bg-[#0b1220] p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 id="summary-heading" className="text-xl font-bold">Order summary</h2>
        <span className="text-xs text-slate-400">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <ul className="mt-6 space-y-5">
        <li className="flex gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10" aria-hidden="true">
            <Headphones className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Aria Pro Headphones</p>
            <p className="text-xs text-slate-400">Midnight · Active Noise Cancelling</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-slate-400" id="qty-label">Qty</span>
              <div className="flex items-center rounded-full border border-white/15" role="group" aria-labelledby="qty-label">
                <button
                  type="button"
                  onClick={() => onQtyChange(Math.max(1, headphonesQty - 1))}
                  disabled={disabled || headphonesQty <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{headphonesQty}</span>
                <button
                  type="button"
                  onClick={() => onQtyChange(Math.min(3, headphonesQty + 1))}
                  disabled={disabled || headphonesQty >= 3}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          <p className="font-semibold">{formatMoney(HEADPHONES_PRICE_CENTS * headphonesQty)}</p>
        </li>

        <li className="flex gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10" aria-hidden="true">
            <Briefcase className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Leather Travel Case</p>
            <p className="text-xs text-slate-400">Full-grain leather</p>
            <p className="mt-3 text-xs text-slate-400">Qty 1</p>
          </div>
          <p className="font-semibold">{formatMoney(CASE_PRICE_CENTS)}</p>
        </li>
      </ul>

      <dl className="mt-7 space-y-3 border-t border-white/10 pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-300">Subtotal</dt>
          <dd>{formatMoney(totals.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-300">Shipping</dt>
          <dd className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <Truck className="h-4 w-4" aria-hidden="true" /> Free
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-300">Tax (8%)</dt>
          <dd>{formatMoney(totals.taxCents)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
          <dt className="text-base font-bold">Total</dt>
          <dd className="text-2xl font-bold" aria-live="polite">{formatMoney(totals.totalCents)}</dd>
        </div>
      </dl>

      <div className="mt-6 rounded-2xl bg-white/5 p-4 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <Lock className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Secure 256-bit SSL encrypted payment
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-slate-400">
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" /> 30-day money-back guarantee · Free returns
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> PCI-DSS compliant processors in production
        </p>
      </div>

      <p className="mt-6 text-center text-xs font-bold tracking-widest text-slate-300" aria-label="Accepted cards: Visa, Mastercard and American Express">
        VISA <span className="mx-2 text-slate-600">●</span> Mastercard <span className="mx-2 text-slate-600">●</span> AMEX
      </p>
      <p className="mt-2 text-center text-[11px] text-slate-400">Demo only — no real payment is processed.</p>
    </aside>
  );
}
