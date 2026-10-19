# Ton Wallet Checker

Offline-first command line tool that reads a local JSON snapshot of wallet data and reports multi-chain balances, token holdings and risk flags. Every calculation happens on your machine: the binary never opens a socket, never queries a block explorer and never phones home. Results are printed as a readable table or as JSON for downstream scripts.

## Download

| OS | Package | Download |
| --- | --- | --- |
| Windows | zip | [Download](../../releases/latest/download/ton-wallet-win-x64.zip) |
| macOS | zip | [Download](../../releases/latest/download/ton-wallet-macos-universal.zip) |
| Linux | tar.gz | [Download](../../releases/latest/download/ton-wallet-linux-x86_64.tar.gz) |

Compatibility: Windows, macOS and Linux.

## Preview

<img src="assets/ton-wallet-windows-e59aa4.webp" width="710" alt="Ton Wallet Checker main window">

The preview shows a scan of three wallets: the native balance, the summed value of token holdings, the total in USD and the risk band computed for each address.

## Features

- Multi-chain balance scan over a local snapshot file, with TON as the default chain.
- Token holdings valuation: each holding is priced and summed into a portfolio total.
- Risk flags with severity levels for sanctioned, drainer and phishing feeds, mixer and exchange clusters, unverified assets, dust holdings, dormant addresses, inbound-only balances and oversized balances.
- Deterministic risk score from 0 to 100 mapped to low, medium and high bands.
- Filtering with `--min-risk` and machine-readable output with `--json`.
- Zero third-party dependencies, no network calls, MIT licensed.

## Getting Started

1. Download the archive for your platform from the table above and unpack it.
2. Run the executable with a snapshot file as the positional argument.
3. Read the report, or pipe the JSON form into another script.

```
ton-wallet-checker wallets.json
ton-wallet-checker wallets.json --min-risk medium
ton-wallet-checker wallets.json --json
```

A snapshot is a JSON array of objects with `address`, `label`, `chain`, `nativeBalance`, `nativeUsdPrice`, `holdings`, `outgoingCount`, `firstActivityDays`, `lastActivityDays` and `flags`. Each holding carries `symbol`, `balance`, `usdPrice` and `verified`.

## Screenshots

| Runtime | Output |
| --- | --- |
| <img src="assets/ton-wallet-linux-55c0b5.webp" width="350" alt="Ton Wallet Checker terminal session"> | <img src="assets/ton-wallet-macos-ca8288.jpg" width="350" alt="Ton Wallet Checker terminal session"> |
| <img src="assets/ton-wallet-view1-f59d30.webp" width="350" alt="Ton Wallet Checker result view"> |  |

## Project Structure

```
ton-wallet-checker/
  package.json        manifest, type module, no dependencies
  tsconfig.json       strict erasable TypeScript settings
  src/index.ts        positional CLI: argument parsing, snapshot loading, output
  src/checker.ts      valuation, risk evaluation, scoring, formatting
  src/types.ts        snapshot, holding, risk and report interfaces
  tests/checker.test.ts  unit tests for valuation and risk scoring
```

Local checks with Node 22 and no installed packages:

```
node --experimental-strip-types --check src/index.ts
node --experimental-strip-types --test
```

## Limitations

- The tool is a checker, not a node client: it does not fetch balances itself, so the snapshot file must be produced by your own offline pipeline.
- USD prices are taken from the snapshot as given; no exchange rate feed is bundled or consulted.
- Risk flags are heuristic and derived from the labels present in the snapshot, so they are advisory rather than a compliance verdict.
- Only the fields described above are read; unknown keys are ignored.

Licensed under the MIT License, see [LICENSE](LICENSE).
