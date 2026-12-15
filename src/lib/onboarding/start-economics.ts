import { breakEven, saleEconomics, serviceEconomics } from "@/lib/calc/economics";
import { economicsFromSale, economicsFromService, type ConfirmedEconomics } from "@/lib/calc/assumptions";

// The three money questions on "Confirm your setup" (/plan/start): what a
// typical job or order is worth, roughly how much of it is profit before
// advertising, and — for leads — how many enquiries become paying customers.
//
// Turned into MAIRO's confirmed economics with the same calculators as the
// free tools, so the break-even it judges campaigns against is the owner's own
// arithmetic, never an industry average. All three are optional; anything
// missing or nonsensical gives no economics at all rather than a guess.
// Pure, so scripts/check-start-economics.ts pins it.

export const START_ECONOMICS_TOOL = "setup-answers";

export type StartEconomicsAnswers = {
  basis: "lead" | "sale";
  /** Dollars. */
  value: number | null;
  /** 0–100. */
  marginPct: number | null;
  /** Out of 10 enquiries, how many become paying customers (leads only). */
  customersPerTen: number | null;
};

export function readStartEconomics(form: FormData, basis: "lead" | "sale"): StartEconomicsAnswers {
  const num = (k: string) => {
    const raw = String(form.get(k) ?? "").replace(/[$,%\s]/g, "");
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  return { basis, value: num("jobValue"), marginPct: num("marginPct"), customersPerTen: num("customersPerTen") };
}

export function startEconomics(a: StartEconomicsAnswers, now = new Date()): ConfirmedEconomics | null {
  if (a.value === null || a.marginPct === null || a.value <= 0 || a.value > 1_000_000) return null;
  if (a.marginPct <= 0 || a.marginPct > 100) return null;
  const cost = Math.round(a.value * (1 - a.marginPct / 100) * 100) / 100;
  if (a.basis === "lead") {
    if (a.customersPerTen === null || a.customersPerTen <= 0 || a.customersPerTen > 10) return null;
    const r = serviceEconomics({ jobValue: a.value, jobCost: cost, rates: { mode: "total", leadToSalePct: a.customersPerTen * 10 }, reservePerJob: 0, currentCpl: null });
    return r.ok ? economicsFromService(r.value, a.value, "USD", START_ECONOMICS_TOOL, now) : null;
  }
  const sale = saleEconomics({ price: a.value, productCost: cost, paymentFeePct: 0, paymentFeeFixed: 0 });
  return sale.ok ? economicsFromSale(sale.value, breakEven(sale.value), "USD", START_ECONOMICS_TOOL, now) : null;
}
