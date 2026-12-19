const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const count = new Intl.NumberFormat("en-US");

/** Whole dollars for real bills, cents for tiny ones. */
export function usd(amount: number): string {
  const rounded = Math.abs(amount) < 0.005 ? 0 : amount;
  return Math.abs(rounded) >= 100 || rounded === 0 ? whole.format(rounded) : cents.format(rounded);
}

export const number = (value: number) => count.format(value);
export const percent = (share: number) => `${Math.round(share * 100)}%`;
