# Hyperliquid CSV Validation Report

## File
- **Name:** ./data/hyperliquid-trade-history.csv
- **Raw rows:** 272
- **Columns:** time, coin, dir, px, sz, ntl, fee, closedPnl

## Parse Results
- **Parsed trades:** 272
- **Dropped rows:** 0 (invalid timestamps / missing asset)

## Session Reconstruction
- **Sessions built:** 70
- **Open sessions:** 29
- **Closed sessions:** 41

## Assets (9)
- **BTC:** 9 trades, 3 sessions, PnL: $11.48
- **ETH:** 2 trades, 1 sessions, PnL: $4.59
- **GOLD:** 29 trades, 3 sessions, PnL: $-25.60
- **HYPE:** 22 trades, 8 sessions, PnL: $-88.49
- **JUP:** 45 trades, 17 sessions, PnL: $130.70
- **MET:** 85 trades, 22 sessions, PnL: $924.22
- **SOL:** 69 trades, 11 sessions, PnL: $168.26
- **SPCX:** 9 trades, 4 sessions, PnL: $-33.85
- **SPX:** 2 trades, 1 sessions, PnL: $1.71

## Portfolio Metrics
- **Net PnL:** $879.68
- **Win Rate:** 63.4%
- **Profit Factor:** 7.13
- **Max Drawdown:** $-90.60
- **Total Sessions:** 41
- **Total Fees:** $34.89

## Pattern Detectors
- **Asset Bias: MET** [critical]: MET: shorts win 83% vs 33% ($0/mo)

## Parser Changes Made
1. Added `M/D/YYYY - HH:MM:SS` date format parsing
2. Added `ntl` column support (maps to `notional`)
3. Made `hash`, `crossed`, `startPosition` optional
4. Added `Buy`→OpenLong, `Sell`→CloseLong direction mapping
5. Added `Short > Long` → CloseShort mapping
6. Added asset normalization: strip /USDC suffix, (xyz) suffix
7. Added side inference from direction when `side` column absent
8. Made `side` column optional

## Conclusion
**PASS** — Successfully parsed 272 trades from 272 raw CSV rows. 9 assets detected. 70 sessions reconstructed.
