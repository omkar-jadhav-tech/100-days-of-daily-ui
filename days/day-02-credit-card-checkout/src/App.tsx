import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Eye, Lock, RotateCcw, ShieldCheck } from "lucide-react";
import CreditCardPreview from "./components/CreditCardPreview";
import OrderSummary, { computeTotals, formatMoney } from "./components/OrderSummary";
import PaymentForm, { type PaymentMethod } from "./components/PaymentForm";
import { validateCard, validateField, type CardErrors, type CardFormValues } from "./lib/card";
import { processMockPayment, type MockSuccess } from "./lib/mockPayment";

const EMPTY: CardFormValues = { number: "", name: "", expiry: "", cvv: "" };
const FIELD_IDS: Record<keyof CardFormValues, string> = {
  number: "card-number",
  name: "card-name",
  expiry: "card-expiry",
  cvv: "card-cvv",
};
const FIELD_ORDER: Array<keyof CardFormValues> = ["number", "name", "expiry", "cvv"];

export default function App() {
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [values, setValues] = useState<CardFormValues>(EMPTY);
  const [errors, setErrors] = useState<CardErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CardFormValues, boolean>>>({});
  const [flipped, setFlipped] = useState(false);
  const [qty, setQty] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [declineMessage, setDeclineMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<MockSuccess | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const submittingRef = useRef(false);

  const totals = useMemo(() => computeTotals(qty), [qty]);
  const totalLabel = formatMoney(totals.totalCents);

  useEffect(() => {
    if (receipt) successHeadingRef.current?.focus();
  }, [receipt]);

  function handleChange(field: keyof CardFormValues, raw: string) {
    setValues((prev) => {
      const next = { ...prev, [field]: raw };
      setErrors((e) => {
        let updates: CardErrors = {};
        if (touched[field] || e[field]) updates = { ...updates, [field]: validateField(field, next) };
        // CVV length depends on brand (Amex 4 vs others 3) — revalidate when the number changes.
        if (field === "number" && (touched.cvv || e.cvv)) {
          updates = { ...updates, cvv: validateField("cvv", next) };
        }
        return Object.keys(updates).length ? { ...e, ...updates } : e;
      });
      return next;
    });
    setDeclineMessage(null);
  }

  function handleBlur(field: keyof CardFormValues) {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validateField(field, values) }));
  }

  function handleAutofill() {
    const next: CardFormValues = { number: "4242424242424242", name: "Jane Doe", expiry: "1230", cvv: "123" };
    setValues(next);
    setErrors({});
    setTouched({});
    setDeclineMessage(null);
    setFlipped(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submittingRef.current || processing) return;
    setDeclineMessage(null);

    if (method === "card") {
      const validation = validateCard(values);
      setErrors(validation);
      setTouched({ number: true, name: true, expiry: true, cvv: true });
      const firstInvalid = FIELD_ORDER.find((f) => validation[f]);
      if (firstInvalid) {
        document.getElementById(FIELD_IDS[firstInvalid])?.focus();
        return;
      }
    }

    submittingRef.current = true;
    setProcessing(true);
    setDeclineMessage(null);
    try {
      const result = await processMockPayment({
        cardDigits: values.number,
        amountCents: totals.totalCents,
        method,
      });
      if (result.status === "success") {
        setReceipt(result);
        setValues(EMPTY); // clear PAN + CVV — never retained after success
        setErrors({});
        setTouched({});
        setFlipped(false);
      } else {
        setDeclineMessage(result.message);
        setValues((prev) => ({ ...prev, cvv: "" })); // CVV cleared after every attempt
        setFlipped(false);
        document.getElementById(FIELD_IDS.cvv)?.focus();
      }
    } catch {
      setDeclineMessage("Something went wrong simulating payment. Please try again.");
      setValues((prev) => ({ ...prev, cvv: "" }));
    } finally {
      submittingRef.current = false;
      setProcessing(false);
    }
  }

  function resetCheckout() {
    setReceipt(null);
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setDeclineMessage(null);
    setFlipped(false);
  }

  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans text-slate-900 antialiased">
      <a href="#payment" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-white">
        Skip to payment form
      </a>

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-base font-black tracking-[0.18em] sm:text-lg">
            LUMEN<span className="ml-2 font-semibold tracking-normal text-slate-500">AUDIO</span>
          </p>
          <p className="hidden items-center gap-1.5 text-sm font-medium text-slate-500 sm:flex">
            <Lock className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Secure Checkout
          </p>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 sm:text-sm">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> 256-bit encrypted
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {/* Steps */}
        <ol className="mb-5 flex flex-nowrap items-center gap-1.5 text-xs sm:gap-2 sm:text-sm" aria-label="Checkout progress">
          <li className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1.5 font-medium text-emerald-800 sm:px-3.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /> 1 · Shipping
          </li>
          <li aria-hidden="true" className="h-px w-3 shrink-0 bg-slate-300 sm:w-10" />
          {receipt ? (
            <li className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1.5 font-medium text-emerald-800 sm:px-3.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /> 2 · Payment
            </li>
          ) : (
            <li aria-current="step" className="whitespace-nowrap rounded-full bg-slate-900 px-2.5 py-1.5 font-semibold text-white sm:px-3.5">
              2 · Payment
            </li>
          )}
          <li aria-hidden="true" className="h-px w-3 shrink-0 bg-slate-300 sm:w-10" />
          <li className="whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 font-medium text-slate-500 ring-1 ring-slate-200 sm:px-3.5">3 · Review</li>
        </ol>

        {/* Demo banner */}
        <p className="mb-6 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="note">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Demo checkout.</strong> Use only the fictional test card — never enter a real card number or CVV.
            Nothing is stored, logged or sent; payment is simulated in your browser.
          </span>
        </p>

        {receipt ? (
          <section id="payment" className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12" aria-live="polite">
            <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" aria-hidden="true" />
            <h1 ref={successHeadingRef} tabIndex={-1} className="mt-5 text-3xl font-bold outline-none">
              Payment successful
            </h1>
            <p className="mx-auto mt-3 max-w-md text-slate-600">
              Order <strong className="text-slate-900">#LUM-2026-0481</strong> is confirmed. In a real store a receipt
              would be emailed to you — here everything stays in this tab.
            </p>
            <dl className="mx-auto mt-8 max-w-sm space-y-3 rounded-2xl bg-slate-50 p-5 text-left text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Paid with</dt>
                <dd className="font-semibold">
                  {receipt.brandLabel}
                  {receipt.last4 !== "wallet" ? ` ending in ${receipt.last4}` : ""}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total paid</dt>
                <dd className="font-semibold">{formatMoney(receipt.amountCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Transaction</dt>
                <dd className="font-mono text-xs font-medium">{receipt.transactionId}</dd>
              </div>
            </dl>
            <p className="mt-5 text-xs text-slate-600">
              For your security we never display or retain the full card number or CVV.
            </p>
            <button
              type="button"
              onClick={resetCheckout}
              className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 font-bold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Continue shopping
            </button>
          </section>
        ) : (
          <>
          {/* Compact total first on mobile (full summary follows the form) */}
          <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl bg-[#0b1220] px-5 py-4 text-white lg:hidden" aria-label={`Order total ${totalLabel} including tax`}>
            <p className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                Aria Pro Headphones ×{qty} + Travel Case
              </span>
              <span className="text-xs text-slate-400">Free shipping · incl. tax</span>
            </p>
            <p className="shrink-0 text-lg font-bold">{totalLabel}</p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            {/* Payment card */}
            <section id="payment" aria-labelledby="payment-heading" className="rounded-3xl bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8">
              <h1 id="payment-heading" className="text-2xl font-bold sm:text-[28px]">Payment</h1>
              <p className="mt-1.5 text-sm text-slate-500">
                All transactions are secure and encrypted. Card details are validated instantly and cleared after payment.
              </p>

              {method === "card" && (
              <div className="mx-auto mt-7 w-full max-w-[400px]">
                <CreditCardPreview numberDigits={values.number} name={values.name} expiryDigits={values.expiry} flipped={flipped} />
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    aria-pressed={flipped}
                    disabled={processing}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {flipped ? "Show card front" : "Show card back"}
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] text-slate-600">
                  Move your pointer over the card for a 3-D tilt · focusing CVV flips it.
                </p>
              </div>
              )}

              <div className="mt-7">
                <PaymentForm
                  values={values}
                  errors={errors}
                  method={method}
                  onMethodChange={(m) => {
                    setMethod(m);
                    setDeclineMessage(null);
                    if (m !== "card") {
                      setFlipped(false);
                      setValues((prev) => ({ ...prev, cvv: "" })); // never retain CVV outside card entry
                    }
                  }}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onCvvFocus={() => setFlipped(true)}
                  onCvvBlur={() => setFlipped(false)}
                  onAutofill={handleAutofill}
                  onSubmit={handleSubmit}
                  processing={processing}
                  declineMessage={declineMessage}
                  totalLabel={totalLabel}
                />
              </div>
            </section>

            <div className="lg:sticky lg:top-6">
              <OrderSummary headphonesQty={qty} onQtyChange={setQty} totals={totals} disabled={processing} />
            </div>
          </div>
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <p className="mx-auto max-w-7xl px-4 text-center text-xs text-slate-600 sm:px-6 lg:px-8">
          LUMEN Audio demo · Fictional test data only · No real payment gateway · Card data never leaves this page
        </p>
      </footer>
    </div>
  );
}
