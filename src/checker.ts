import type { RiskFlag, ScanSummary, TokenHolding, WalletReport, WalletSnapshot } from "./types.ts";

const SEVERITY_WEIGHT: Record<RiskFlag["severity"], number> = {
  low: 5,
  medium: 15,
  high: 35,
};

const DORMANT_DAYS = 180;
const DUST_USD = 0.01;
const LARGE_BALANCE_USD = 100000;
const HIGH_RISK_SCORE = 60;
const MEDIUM_RISK_SCORE = 25;

export function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

export function holdingValueUsd(holding: TokenHolding): number {
  return holding.balance * holding.usdPrice;
}

export function holdingsValueUsd(holdings: TokenHolding[]): number {
  let total = 0;
  for (const holding of holdings) {
    total += holdingValueUsd(holding);
  }
  return roundUsd(total);
}

export function evaluateRisks(snapshot: WalletSnapshot): RiskFlag[] {
  const risks: RiskFlag[] = [];
  const nativeValue = snapshot.nativeBalance * snapshot.nativeUsdPrice;

  for (const raw of snapshot.flags) {
    const code = raw.trim().toLowerCase();
    if (code.length === 0) {
      continue;
    }
    if (code === "sanctioned" || code === "drainer" || code === "phishing") {
      risks.push({ code, severity: "high", detail: "External feed marks this address as " + code });
    } else if (code === "mixer" || code === "exchange") {
      risks.push({ code, severity: "medium", detail: "Address is associated with a " + code + " cluster" });
    } else {
      risks.push({ code, severity: "low", detail: "Unclassified flag: " + code });
    }
  }

  for (const holding of snapshot.holdings) {
    if (!holding.verified) {
      risks.push({
        code: "unverified-asset",
        severity: "medium",
        detail: "Holding " + holding.symbol + " is not on the verified asset list",
      });
    }
    if (holding.balance > 0 && holdingValueUsd(holding) < DUST_USD) {
      risks.push({
        code: "dust-holding",
        severity: "low",
        detail: "Holding " + holding.symbol + " carries dust value",
      });
    }
  }

  if (snapshot.lastActivityDays > DORMANT_DAYS) {
    risks.push({
      code: "dormant",
      severity: "low",
      detail: "No activity for " + snapshot.lastActivityDays + " days",
    });
  }

  if (snapshot.outgoingCount === 0 && nativeValue > 0) {
    risks.push({
      code: "inbound-only",
      severity: "low",
      detail: "Balance arrived but the address never sent funds out",
    });
  }

  if (nativeValue >= LARGE_BALANCE_USD) {
    risks.push({
      code: "large-balance",
      severity: "medium",
      detail: "Native balance exceeds the large-balance threshold",
    });
  }

  return risks;
}

export function riskScore(risks: RiskFlag[]): number {
  let score = 0;
  for (const risk of risks) {
    score += SEVERITY_WEIGHT[risk.severity];
  }
  return Math.min(100, score);
}

export function riskLevel(score: number): "low" | "medium" | "high" {
  if (score >= HIGH_RISK_SCORE) {
    return "high";
  }
  if (score >= MEDIUM_RISK_SCORE) {
    return "medium";
  }
  return "low";
}

export function checkWallet(snapshot: WalletSnapshot): WalletReport {
  const nativeValueUsd = roundUsd(snapshot.nativeBalance * snapshot.nativeUsdPrice);
  const tokenValueUsd = holdingsValueUsd(snapshot.holdings);
  const risks = evaluateRisks(snapshot);
  const score = riskScore(risks);

  return {
    address: snapshot.address,
    label: snapshot.label,
    chain: snapshot.chain,
    nativeBalance: snapshot.nativeBalance,
    nativeValueUsd,
    holdings: snapshot.holdings,
    holdingsValueUsd: tokenValueUsd,
    totalValueUsd: roundUsd(nativeValueUsd + tokenValueUsd),
    tokenCount: snapshot.holdings.length,
    riskScore: score,
    riskLevel: riskLevel(score),
    risks,
    flags: snapshot.flags,
  };
}

export function scanWallets(snapshots: WalletSnapshot[]): ScanSummary {
  const reports = snapshots.map(checkWallet);
  let totalValueUsd = 0;
  let flaggedCount = 0;
  for (const report of reports) {
    totalValueUsd += report.totalValueUsd;
    if (report.risks.length > 0) {
      flaggedCount += 1;
    }
  }
  return {
    walletCount: reports.length,
    totalValueUsd: roundUsd(totalValueUsd),
    flaggedCount,
    reports,
  };
}

export function formatUsd(value: number): string {
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(2);
  const parts = fixed.split(".");
  const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (negative ? "-$" : "$") + whole + "." + parts[1];
}

export function formatReport(report: WalletReport): string[] {
  const lines: string[] = [];
  const title = report.label.length > 0 ? report.label : "wallet";
  lines.push(title + " [" + report.chain + "] " + report.address);
  lines.push(
    "  native: " +
      report.nativeBalance +
      " (" +
      formatUsd(report.nativeValueUsd) +
      "), holdings: " +
      report.tokenCount +
      " (" +
      formatUsd(report.holdingsValueUsd) +
      ")",
  );
  lines.push("  total: " + formatUsd(report.totalValueUsd));
  lines.push("  risk: " + report.riskLevel + " (" + report.riskScore + "/100)");
  if (report.risks.length === 0) {
    lines.push("  flags: none");
  } else {
    for (const risk of report.risks) {
      lines.push("  flag: [" + risk.severity + "] " + risk.code + " - " + risk.detail);
    }
  }
  return lines;
}

export function formatSummary(summary: ScanSummary): string[] {
  const lines: string[] = [];
  lines.push(
    "wallets: " +
      summary.walletCount +
      ", flagged: " +
      summary.flaggedCount +
      ", total: " +
      formatUsd(summary.totalValueUsd),
  );
  for (const report of summary.reports) {
    for (const line of formatReport(report)) {
      lines.push(line);
    }
  }
  return lines;
}
