import test from "node:test";
import assert from "node:assert/strict";
import { checkWallet, formatUsd, holdingsValueUsd, scanWallets } from "../src/checker.ts";
import type { WalletSnapshot } from "../src/types.ts";

function sample(overrides: Partial<WalletSnapshot> = {}): WalletSnapshot {
  return {
    address: "EQ-sample-address",
    label: "treasury",
