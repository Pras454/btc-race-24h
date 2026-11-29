# BTC 24-Hour Race Bot

A paper-trading bot for the make.fun BTC 24-hour race on 1-minute cbBTC/USDC bars.

The strategy holds CBBTC only while the 60-bar EMA of closes sits above the 240-bar EMA, sits in cash otherwise, and exits for good if equity falls 8% from its peak. It is built for the race guardrails: at least 1 trade with maximum drawdown under 25%.

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/Pras454/btc-race-24h/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/Pras454/btc-race-24h/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

Competition: https://make.fun/bounty/btc-race-24h-20261130-0200

Run: `node main.ts`
