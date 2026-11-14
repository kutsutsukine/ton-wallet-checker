import { readFileSync } from "node:fs";
import { formatSummary, scanWallets } from "./checker.ts";
import type { WalletSnapshot } from "./types.ts";

const USAGE = [
  "Usage: ton-wallet-checker <snapshot.json> [--json] [--min-risk low|medium|high]",
  "",
  "Reads a local JSON array of wallet snapshots and prints balances, holdings and risk flags.",
  "No network access is performed.",
].join("\n");

const LEVEL_ORDER: Record<string, number> = { low: 0, medium: 1, high: 2 };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("field " + field + " must be a finite number");
  }
  return value;
}

function asString(value: unknown, field: string, fallback?: string): string {
  if (value === undefined && fallback !== undefined) {
    return fallback;
  }
  if (typeof value !== "string") {
    throw new Error("field " + field + " must be a string");
  }
  return value;
}

function parseSnapshot(raw: unknown, index: number): WalletSnapshot {
  if (!isRecord(raw)) {
    throw new Error("snapshot " + index + " must be an object");
  }
  const holdingsRaw = raw.holdings === undefined ? [] : raw.holdings;
  if (!Array.isArray(holdingsRaw)) {
    throw new Error("snapshot " + index + ": holdings must be an array");
  }
  const holdings = holdingsRaw.map((entry, position) => {
    if (!isRecord(entry)) {
      throw new Error("snapshot " + index + ": holding " + position + " must be an object");
    }
    return {
      symbol: asString(entry.symbol, "holdings.symbol"),
      balance: asNumber(entry.balance, "holdings.balance"),
      usdPrice: asNumber(entry.usdPrice, "holdings.usdPrice"),
      verified: entry.verified === undefined ? true : entry.verified === true,
    };
  });
  const flagsRaw = raw.flags === undefined ? [] : raw.flags;
  if (!Array.isArray(flagsRaw)) {
    throw new Error("snapshot " + index + ": flags must be an array");
  }
  const flags = flagsRaw.map((flag, position) => asString(flag, "flags[" + position + "]"));

  return {
    address: asString(raw.address, "address"),
    label: asString(raw.label, "label", ""),
    chain: asString(raw.chain, "chain", "ton"),
    nativeBalance: asNumber(raw.nativeBalance, "nativeBalance"),
    nativeUsdPrice: asNumber(raw.nativeUsdPrice, "nativeUsdPrice"),
    holdings,
    outgoingCount: raw.outgoingCount === undefined ? 0 : asNumber(raw.outgoingCount, "outgoingCount"),
    firstActivityDays: raw.firstActivityDays === undefined ? 0 : asNumber(raw.firstActivityDays, "firstActivityDays"),
    lastActivityDays: raw.lastActivityDays === undefined ? 0 : asNumber(raw.lastActivityDays, "lastActivityDays"),
    flags,
  };
}

function parseSnapshots(text: string): WalletSnapshot[] {
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    throw new Error("snapshot file must contain a JSON array");
  }
  return parsed.map(parseSnapshot);
}

function parseArgs(argv: string[]): { path: string; json: boolean; minRisk: string } {
  let path = "";
  let json = false;
  let minRisk = "low";
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--min-risk") {
      const next = argv[i + 1];
      if (next === undefined || LEVEL_ORDER[next] === undefined) {
        throw new Error("--min-risk expects low, medium or high");
      }
      minRisk = next;
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      process.stdout.write(USAGE + "\n");
      process.exit(0);
    } else if (arg.startsWith("--")) {
      throw new Error("unknown option: " + arg);
    } else if (path.length === 0) {
      path = arg;
    } else {
      throw new Error("unexpected argument: " + arg);
    }
  }
  if (path.length === 0) {
    throw new Error("missing snapshot file path");
  }
  return { path, json, minRisk };
}

function main(argv: string[]): number {
  let options: { path: string; json: boolean; minRisk: string };
  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write((error as Error).message + "\n" + USAGE + "\n");
    return 2;
  }

  let snapshots: WalletSnapshot[];
  try {
    snapshots = parseSnapshots(readFileSync(options.path, "utf8"));
  } catch (error) {
    process.stderr.write("failed to read snapshot: " + (error as Error).message + "\n");
    return 1;
  }

  const summary = scanWallets(snapshots);
  const threshold = LEVEL_ORDER[options.minRisk];
  const filtered = summary.reports.filter((report) => LEVEL_ORDER[report.riskLevel] >= threshold);
  const view = { ...summary, reports: filtered, flaggedCount: filtered.filter((r) => r.risks.length > 0).length };

  if (options.json) {
    process.stdout.write(JSON.stringify(view, null, 2) + "\n");
  } else {
    process.stdout.write(formatSummary(view).join("\n") + "\n");
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
