// What each simulated owner answers to the money questions on "Confirm your
// setup" (/plan/start): the scenario's average job value, margin, and the
// middle of its close-rate range, picked from the options the form offers.
// MAIRO turns those answers into its economics with its own calculator.

import { startEconomics } from "../../src/lib/onboarding/start-economics";

/** The owner's answers to "What a customer is worth" on /plan/start, as MAIRO turns them into economics. */
export function ownerEconomics(s: { goal: string; averageTransactionUsd: number; marginPercent: number; leadToCustomerRates?: number[] }) {
  const rates = s.leadToCustomerRates ?? [];
  const mid = rates.length ? rates[Math.floor(rates.length / 2)] : null;
  return startEconomics({ basis: s.goal === "SALES" ? "sale" : "lead", value: s.averageTransactionUsd, marginPct: s.marginPercent, customersPerTen: mid === null ? null : nearestOption(mid * 10) });
}

/** The closest choice the form offers (1 in 50, 1 in 20, 1–10 of 10); a tie goes to the lower, more cautious one. */
export function nearestOption(perTen: number): number {
  const options = [0.2, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  return options.reduce((best, o) => (Math.abs(o - perTen) < Math.abs(best - perTen) - 1e-9 ? o : best), options[0]);
}

