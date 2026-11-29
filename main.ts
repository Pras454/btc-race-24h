// BTC 24-hour race bot: a slow trend follower on CBBTC with an equity stop.
//
// The race runs 1,440 one-minute bars. One-minute moves average a few bps
// while a full-size round trip costs roughly 26 bps in fees, slippage and
// impact, so fast signals churn themselves to death. This bot holds CBBTC
// only while the 60-bar EMA of closes sits above the 240-bar EMA, sits in
// cash otherwise, and exits everything for good if equity falls 8% from
// its peak. On the published dev window that slow cross caught the
// mid-window rally, dodged the dip before it, and made money after costs.

import { runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const MIN_NOTIONAL = 100_000_000n; // 100 USDC in quote units
const FAST = 60;
const SLOW = 240;
const STOP_DRAWDOWN_BPS = 800n; // 8% from peak equity
const MAX_SLIPPAGE_BPS = 150; // tolerate a 1.5% one-minute jump before skipping a fill

let peakEquity = 0n;
let stopped = false;
let emaFast = 0;
let emaSlow = 0;
let barsSeen = 0;

await runBars({
  onBatch(state, batch) {
    if (state.warmingUp || stopped) return [];
    if (state.equity > peakEquity) peakEquity = state.equity;

    const close = state.close(SYMBOL);
    if (close === null || close <= 0n) return [];
    const px = Number(close);
    if (barsSeen === 0) {
      emaFast = px;
      emaSlow = px;
    } else {
      emaFast += (px - emaFast) * (2 / (FAST + 1));
      emaSlow += (px - emaSlow) * (2 / (SLOW + 1));
    }
    barsSeen += 1;

    const position = state.positions.get(SYMBOL);
    const heldQty = position === undefined ? 0n : position.qty;

    // Equity stop: leave the market for good once equity is 8% under peak.
    if (heldQty > 0n && peakEquity > 0n && state.equity * 10_000n < peakEquity * (10_000n - STOP_DRAWDOWN_BPS)) {
      stopped = true;
      return [{ side: 'sell', symbol: SYMBOL, qty: heldQty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }

    // Trend gate: hold only while the fast EMA is above the slow EMA.
    // Wait for the slow EMA to warm up before the first entry.
    const wantLong = barsSeen >= SLOW && emaFast > emaSlow;
    if (wantLong && heldQty === 0n && state.cash >= MIN_NOTIONAL) {
      return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: state.cash, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    if (!wantLong && heldQty > 0n) {
      return [{ side: 'sell', symbol: SYMBOL, qty: heldQty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }

    return [];
  },
});
