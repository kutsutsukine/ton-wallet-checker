import test from "node:test";
import assert from "node:assert/strict";
import { checkWallet, formatUsd, holdingsValueUsd, scanWallets } from "../src/checker.ts";
import type { WalletSnapshot } from "../src/types.ts";

function sample(overrides: Partial<WalletSnapshot> = {}): WalletSnapshot {
  return {
    address: "EQ-sample-address",
    label: "treasury",
    chain: "ton",
    nativeBalance: 120.5,
    nativeUsdPrice: 5.4,
    holdings: [
      { symbol: "JET", balance: 4000, usdPrice: 0.25, verified: true },
      { symbol: "MEME", balance: 10, usdPrice: 0.0001, verified: false },
    ],
    outgoingCount: 3,
    firstActivityDays: 420,
    lastActivityDays: 12,
    flags: [],
    ...overrides,
  };
}

test("values native balance and token holdings", () => {
  const report = checkWallet(sample());
  assert.equal(report.nativeValueUsd, 650.7);
