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
