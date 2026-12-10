import { AlertCircle, CreditCard, Loader2, Lock, Smartphone, Sparkles, Wallet } from "lucide-react";
import {
  BRAND_LABEL,
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  normalizeExpiryInput,
  type CardErrors,
  type CardFormValues,
} from "../lib/card";
import { cn } from "../lib/cn";

export type PaymentMethod = "card" | "apple-pay" | "paypal";

interface Props {
  values: CardFormValues;
  errors: CardErrors;
  method: PaymentMethod;
  onMethodChange: (m: PaymentMethod) => void;
  onChange: (field: keyof CardFormValues, rawValue: string) => void;
  onBlur: (field: keyof CardFormValues) => void;
  onCvvFocus: () => void;
  onCvvBlur: () => void;
  onAutofill: () => void;
  onSubmit: (e: React.FormEvent) => void;
  processing: boolean;
  declineMessage: string | null;
  totalLabel: string;
}

const METHODS: Array<{ id: PaymentMethod; label: string; icon: typeof CreditCard }> = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "apple-pay", label: "Apple Pay", icon: Smartphone },
  { id: "paypal", label: "PayPal", icon: Wallet },
];

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600" role="alert">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {message}
    </p>
  );
}

const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 shadow-sm transition",
    "focus:outline-none focus:ring-2 focus:ring-slate-900/90 focus:ring-offset-0",
    hasError ? "border-red-500 focus:ring-red-500/60" : "border-slate-300 hover:border-slate-400",
  );

export default function PaymentForm(props: Props) {
  const { values, errors, method, processing, declineMessage, totalLabel } = props;
  const brand = detectBrand(values.number);
  const brandLabel = brand === "unknown" ? null : BRAND_LABEL[brand];

  const handleNumber = (raw: string) => {
    const d = digitsOnly(raw);
    const b = detectBrand(d);
    props.onChange("number", d.slice(0, b === "amex" ? 15 : 16));
  };

  return (
    <form onSubmit={props.onSubmit} noValidate aria-busy={processing}>
      {/* Payment method */}
      <fieldset>
        <legend className="sr-only">Payment method</legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3" role="radiogroup" aria-label="Payment method">
          {METHODS.map(({ id, label, icon: Icon }) => (
            <label key={id} className="cursor-pointer">
              <input
                type="radio"
                name="payment-method"
                value={id}
                checked={method === id}
                onChange={() => props.onMethodChange(id)} disabled={processing}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-3.5 text-xs font-semibold transition sm:gap-2 sm:px-3 sm:text-sm",
                  "peer-focus-visible:ring-2 peer-focus-visible:ring-slate-900 peer-focus-visible:ring-offset-2",
                  method === id
                    ? "border-slate-900 bg-slate-900 text-white shadow-md"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {method !== "card" ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <Smartphone className="mx-auto h-8 w-8 text-slate-500" aria-hidden="true" />
          <p className="mt-3 font-semibold text-slate-900">
            {method === "apple-pay" ? "Pay with Apple Pay" : "Pay with PayPal"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Demo only — selecting this simulates a wallet approval. No account is contacted and no payment is processed.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {/* Card number */}
          <div>
            <label htmlFor="card-number" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Card number
            </label>
            <div className="relative">
              <input
                id="card-number"
                name="card-number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="4242 4242 4242 4242" disabled={processing}
                value={formatCardNumber(values.number)}
                onChange={(e) => handleNumber(e.target.value)}
                onBlur={() => props.onBlur("number")}
                aria-invalid={Boolean(errors.number)}
                aria-describedby={cn(errors.number ? "card-number-error " : "", "card-number-hint")}
                className={cn(inputClass(Boolean(errors.number)), "pr-24 font-mono tracking-wide")}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1.5 text-xs font-bold text-slate-500" aria-hidden="true">
                {brandLabel ?? <CreditCard className="h-5 w-5 text-slate-400" />}
              </span>
            </div>
            <p id="card-number-hint" className="mt-1.5 text-xs text-slate-500">
              Demo test number — never enter a real card number.
            </p>
            <FieldError id="card-number-error" message={errors.number} />
          </div>

          {/* Name */}
          <div>
            <label htmlFor="card-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Cardholder name
            </label>
            <input
              id="card-name"
              name="card-name"
              type="text"
              autoComplete="cc-name"
              placeholder="Jane Doe" disabled={processing}
              value={values.name}
              onChange={(e) => props.onChange("name", e.target.value)}
              onBlur={() => props.onBlur("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "card-name-error" : undefined}
              className={inputClass(Boolean(errors.name))}
            />
            <FieldError id="card-name-error" message={errors.name} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Expiry */}
            <div>
              <label htmlFor="card-expiry" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Expiry <span className="font-normal text-slate-500">MM / YY</span>
              </label>
              <input
                id="card-expiry"
                name="card-expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="12 / 30" disabled={processing}
                value={formatExpiry(values.expiry)}
                onChange={(e) => props.onChange("expiry", normalizeExpiryInput(e.target.value))}
                onBlur={() => props.onBlur("expiry")}
                aria-invalid={Boolean(errors.expiry)}
                aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
                className={cn(inputClass(Boolean(errors.expiry)), "font-mono")}
              />
              <FieldError id="card-expiry-error" message={errors.expiry} />
            </div>

            {/* CVV */}
            <div>
              <label htmlFor="card-cvv" className="mb-1.5 block text-sm font-semibold text-slate-800">
                Security code <span className="font-normal text-slate-500">CVV</span>
              </label>
              <input
                id="card-cvv"
                name="card-cvv"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder={brand === "amex" ? "1234" : "123"} disabled={processing}
                value={values.cvv}
                onChange={(e) => props.onChange("cvv", digitsOnly(e.target.value).slice(0, 4))}
                onFocus={props.onCvvFocus}
                onBlur={() => { props.onBlur("cvv"); props.onCvvBlur(); }}
                aria-invalid={Boolean(errors.cvv)}
                aria-describedby={cn("card-cvv-hint", errors.cvv ? " card-cvv-error" : "")}
                className={cn(inputClass(Boolean(errors.cvv)), "font-mono")}
              />
              <p id="card-cvv-hint" className="mt-1.5 text-xs text-slate-500">
                {brand === "amex" ? "4 digits on the front of Amex." : "3 digits on the back of your card."} Never stored.
              </p>
              <FieldError id="card-cvv-error" message={errors.cvv} />
            </div>
          </div>

          {/* Test card autofill */}
          <button
            type="button"
            onClick={props.onAutofill} disabled={processing}
            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-left transition hover:border-blue-300 hover:bg-blue-100/70 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-blue-900">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Use test card
              </span>
              <span className="mt-0.5 block font-mono text-xs text-blue-700">4242 4242 4242 4242 · 12/30 · CVV 123</span>
            </span>
            <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white group-hover:bg-blue-700">Autofill</span>
          </button>
          <p className="-mt-3 text-xs text-slate-500">
            Tip: <span className="font-mono">4000 0000 0000 0002</span> simulates a decline. Any other Luhn-valid number gets a demo hint.
          </p>
        </div>
      )}

      {declineMessage && (
        <div className="mt-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-semibold">Payment declined. </span>
            {declineMessage}
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={processing}
        aria-busy={processing}
        className={cn(
          "mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-4 text-base font-bold text-white shadow-lg shadow-slate-900/20 transition",
          "hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900",
          "disabled:cursor-wait disabled:opacity-80",
        )}
      >
        {processing ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Processing securely…
          </>
        ) : (
          <>
            <Lock className="h-5 w-5" aria-hidden="true" />
            {method === "card" ? `Pay ${totalLabel}` : method === "apple-pay" ? `Pay with Apple Pay · ${totalLabel}` : `Pay with PayPal · ${totalLabel}`}
          </>
        )}
      </button>
      <p className="mt-3 text-center text-xs text-slate-500">
        <Lock className="mr-1 inline h-3.5 w-3.5 -translate-y-px" aria-hidden="true" />
        By paying you agree to the demo terms. Your CVV is cleared after every attempt.
      </p>
    </form>
  );
}
