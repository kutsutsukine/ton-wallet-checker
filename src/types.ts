export interface TokenHolding {
  symbol: string;
  balance: number;
  usdPrice: number;
  verified: boolean;
}

export interface WalletSnapshot {
  address: string;
  label: string;
  chain: string;
  nativeBalance: number;
  nativeUsdPrice: number;
  holdings: TokenHolding[];
  outgoingCount: number;
  firstActivityDays: number;
  lastActivityDays: number;
  flags: string[];
}

export interface RiskFlag {
  code: string;
  severity: "low" | "medium" | "high";
  detail: string;
