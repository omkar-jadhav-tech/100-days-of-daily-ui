/** Pure, dependency-free card helpers. Digits-only canonical values; formatting is display-only. */

export type Brand = "visa" | "mastercard" | "amex" | "unknown";

export const BRAND_LABEL: Record<Exclude<Brand, "unknown">, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
};

export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function detectBrand(digits: string): Brand {
  const d = digitsOnly(digits);
  if (d.startsWith("4")) return "visa";
  if (/^3[47]/.test(d)) return "amex";
  const two = Number(d.slice(0, 2));
  if (two >= 51 && two <= 55) return "mastercard";
  const four = Number(d.slice(0, 4));
  if (d.length >= 4 && four >= 2221 && four <= 2720) return "mastercard";
  return "unknown";
}

export function brandMaxLength(brand: Brand): number {
  return brand === "amex" ? 15 : 16;
}

export function formatCardNumber(digits: string): string {
  const d = digitsOnly(digits);
  if (detectBrand(d) === "amex") {
    // 4-6-5 grouping
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(" ");
  }
  return d.replace(/(.{4})/g, "$1 ").trim();
}

export function formatExpiry(digits: string): string {
  const d = digitsOnly(digits).slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)} / ${d.slice(2)}`;
}

/** Auto-pad a leading 3-9 month digit: "3" -> "03". */
export function normalizeExpiryInput(raw: string): string {
  let d = digitsOnly(raw);
  if (d.length === 1 && d >= "3") d = `0${d}`;
  return d.slice(0, 4);
}

export function luhnValid(digits: string): boolean {
  const d = digitsOnly(digits);
  if (d.length < 15 || /^0+$/.test(d)) return false;
  let sum = 0;
  let double = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export interface CardFormValues {
  number: string; // digits only
  name: string;
  expiry: string; // digits only, up to 4 (MMYY)
  cvv: string; // digits only
}

export type CardErrors = Partial<Record<keyof CardFormValues, string>>;

export function validateCard(values: CardFormValues): CardErrors {
  const errors: CardErrors = {};
  const brand = detectBrand(values.number);

  // Card number
  if (!values.number) {
    errors.number = "Enter the card number";
  } else if (values.number.length !== brandMaxLength(brand)) {
    errors.number = "Card number is incomplete";
  } else if (brand === "unknown") {
    errors.number = "This card type is not supported — try Visa, Mastercard or Amex";
  } else if (!luhnValid(values.number)) {
    errors.number = "This card number looks invalid";
  }

  // Name
  const name = values.name.trim();
  if (!name) {
    errors.name = "Enter the name on card";
  } else if (name.length < 2 || !/^[\p{L}][\p{L} .'-]*$/u.test(name)) {
    errors.name = "Enter a valid name (letters, spaces, hyphens and apostrophes)";
  }

  // Expiry — valid through the last day of the expiry month
  if (!values.expiry) {
    errors.expiry = "Enter expiry date";
  } else if (values.expiry.length < 4) {
    errors.expiry = "Expiry date is incomplete";
  } else {
    const month = Number(values.expiry.slice(0, 2));
    const year = 2000 + Number(values.expiry.slice(2, 4));
    if (month < 1 || month > 12) {
      errors.expiry = "Invalid month";
    } else {
      const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
      if (endOfMonth < new Date()) errors.expiry = "This card has expired";
    }
  }

  // CVV
  if (!values.cvv) {
    errors.cvv = "Enter the security code";
  } else if (brand === "amex" ? values.cvv.length !== 4 : values.cvv.length !== 3) {
    errors.cvv = brand === "amex" ? "Enter the 4-digit code on your Amex card" : "Invalid security code";
  }

  return errors;
}

export function validateField(
  field: keyof CardFormValues,
  values: CardFormValues,
): string | undefined {
  return validateCard(values)[field];
}
