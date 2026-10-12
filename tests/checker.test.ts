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
  assert.equal(report.holdingsValueUsd, 1000);
  assert.equal(report.totalValueUsd, 1650.7);
  assert.equal(report.tokenCount, 2);
  assert.equal(holdingsValueUsd(sample().holdings), 1000);
  assert.equal(formatUsd(report.totalValueUsd), "$1,650.70");
});

test("raises risk score for flagged and dormant wallets", () => {
  const clean = checkWallet(sample());
  assert.equal(clean.riskLevel, "low");
  assert.equal(clean.riskScore, 20);
  assert.deepEqual(
    clean.risks.map((risk) => risk.code),
    ["unverified-asset", "dust-holding"],
  );

  const risky = checkWallet(
    sample({
      flags: ["sanctioned", "mixer"],
      lastActivityDays: 400,
      outgoingCount: 0,
      holdings: [{ symbol: "FAKE", balance: 5, usdPrice: 0.5, verified: false }],
    }),
  );
  assert.equal(risky.riskLevel, "high");
  assert.ok(risky.riskScore >= 60);
  const codes = risky.risks.map((risk) => risk.code);
  assert.ok(codes.includes("sanctioned"));
  assert.ok(codes.includes("unverified-asset"));
  assert.ok(codes.includes("dormant"));
  assert.ok(codes.includes("inbound-only"));

  const summary = scanWallets([sample(), sample({ flags: ["phishing"] })]);
  assert.equal(summary.walletCount, 2);
  assert.equal(summary.flaggedCount, 2);
  assert.equal(summary.totalValueUsd, 3301.4);
});
