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

