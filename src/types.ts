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
}

export interface WalletReport {
  address: string;
  label: string;
  chain: string;
  nativeBalance: number;
  nativeValueUsd: number;
  holdings: TokenHolding[];
  holdingsValueUsd: number;
  totalValueUsd: number;
  tokenCount: number;
  riskScore: number;
  riskLevel: "low" | "medium" | "high";
  risks: RiskFlag[];
  flags: string[];
}

export interface ScanSummary {
  walletCount: number;
  totalValueUsd: number;
  flaggedCount: number;
  reports: WalletReport[];
}
