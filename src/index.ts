import { readFileSync } from "node:fs";
import { formatSummary, scanWallets } from "./checker.ts";
import type { WalletSnapshot } from "./types.ts";

const USAGE = [
  "Usage: ton-wallet-checker <snapshot.json> [--json] [--min-risk low|medium|high]",
  "",
  "Reads a local JSON array of wallet snapshots and prints balances, holdings and risk flags.",
  "No network access is performed.",
].join("\n");

