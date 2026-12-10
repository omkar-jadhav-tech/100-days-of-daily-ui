import { BRAND_LABEL, detectBrand, digitsOnly, type Brand } from "./card";

/**
 * Simulated in-process payment processor.
 * - No network call, no storage, no logging of PAN/CVV.
 * - Deterministic outcomes so QA is reproducible.
 * - Returns only safe display data: brand + last4 (never full number, never CVV).
 */
export interface MockSuccess {
  status: "success";
  transactionId: string;
  brandLabel: string;
  last4: string;
  amountCents: number;
}

export interface MockDecline {
  status: "declined";
  code: "generic_declined" | "insufficient_funds" | "demo_hint";
  message: string;
}

export type MockResult = MockSuccess | MockDecline;

const SUCCESS_CARDS = new Set([
  "4242424242424242", // Visa test
  "5555555555554444", // Mastercard 51-55 test
  "2223003122003222", // Mastercard 2-series test
  "378282246310005", // Amex test
]);

function delay(ms: number) {
  return new Promise<void>((resolve) => globalThis.setTimeout(resolve, ms));
}

export async function processMockPayment(input: {
  cardDigits: string;
  amountCents: number;
  method: "card" | "apple-pay" | "paypal";
}): Promise<MockResult> {
  await delay(1600);

  if (input.method !== "card") {
    return {
      status: "success",
      transactionId: "txn_demo_wallet_0481",
      brandLabel: input.method === "apple-pay" ? "Apple Pay" : "PayPal",
      last4: "wallet",
      amountCents: input.amountCents,
    };
  }

  const digits = digitsOnly(input.cardDigits);

  if (digits === "4000000000000002") {
    return { status: "declined", code: "generic_declined", message: "Your card was declined. Try the test card 4242 4242 4242 4242." };
  }
  if (digits === "4000000000009995") {
    return { status: "declined", code: "insufficient_funds", message: "Insufficient funds. Try the test card 4242 4242 4242 4242." };
  }
  if (!SUCCESS_CARDS.has(digits)) {
    return { status: "declined", code: "demo_hint", message: "Demo processor: use test card 4242 4242 4242 4242 (12/30, CVV 123) to succeed." };
  }

  const brand: Brand = detectBrand(digits);
  return {
    status: "success",
    transactionId: "txn_demo_0481",
    brandLabel: brand === "unknown" ? "Card" : BRAND_LABEL[brand],
    last4: digits.slice(-4),
    amountCents: input.amountCents,
  };
}
