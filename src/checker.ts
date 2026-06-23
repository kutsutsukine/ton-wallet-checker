import type { RiskFlag, ScanSummary, TokenHolding, WalletReport, WalletSnapshot } from "./types.ts";

const SEVERITY_WEIGHT: Record<RiskFlag["severity"], number> = {
  low: 5,
  medium: 15,
  high: 35,
};

const DORMANT_DAYS = 180;
const DUST_USD = 0.01;
const LARGE_BALANCE_USD = 100000;
