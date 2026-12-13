---
id: 21
type: project
title: InfinitiMarkets — A Stock Watchlist and Research Dashboard
slug: infinitimarkets
date: 2026-12-13
summary: Look up a U.S. ticker, follow trades, and check company headlines and SEC filings. Try six sample stocks before connecting a market data provider.
tags: [React, TypeScript, WebSockets, GitHub Pages]
coverImage: assets/img/og/infinitimarkets.jpg
active: true
featured: true
---

## Goal

I wanted to type a ticker on my phone, check the price, and go straight to the source of a company announcement. **InfinitiMarkets** keeps the quote, chart, watchlist, and research links on one screen. It works independently of a brokerage account and has no trading controls.

[Open InfinitiMarkets](https://infinitilogicsolutions.github.io/markets/)

## Features

- Search U.S. stocks and ETFs by ticker and save up to 12 symbols on this browser.
- Compare the latest price with the previous close and check the quote time in Eastern Time.
- Review the open, day high, day low, 52-week range, and trailing price-to-earnings ratio when available.
- Follow incoming trades or explore historical charts from one day to one year.
- Read up to six recent company headlines and open the original articles.
- Search SEC filings for the selected company.

## Try It Without a Key

Select **NVDA** in the watchlist. Switch from **1D** to **1M**, then move your finger along the chart to inspect a point. Tap **Watching** to remove the symbol and **Watch** to add it back.

The six demo tickers use real company names and fictional prices. You can explore the controls without signing up for anything.

## Connect Market Data

1. Open **Config** and enter a [Finnhub API key](https://finnhub.io/register) for quotes, streamed trades, company metrics, and news.
2. Optionally add a [Twelve Data key](https://twelvedata.com/) for historical charts.
3. Select **Save & connect**, search for a ticker, and check the timestamp below the price.

With Finnhub alone, the chart starts collecting trades when you select a ticker. It needs two trades to draw a line. If you open the app after the market closes, you may see a quote and an empty chart. A historical chart lets you look back at trading that happened before you opened the page.

## Research a Move

Scroll to **Research brief** and compare the time of a headline with the part of the chart that caught your eye. Open the article to check when the company actually made the announcement. For earnings, try **Search SEC filings** and look for the company's release or quarterly report.

## Privacy and Limits

The watchlist stays in this browser. The app sends data requests directly to the providers you connect. By default, reloading the page clears the keys. **Remember keys on this device** saves them unencrypted in browser storage, where other scripts on the same site can read them. Leave it unchecked on shared devices. **Clear keys** removes the saved copy and returns to demo mode.

The app can cache its interface for offline use. Current quotes and news need a connection. Coverage and delays depend on your data plan.

## Build Story

[Read why the price can be green while the chart is red](https://infinitilogicsolutions.github.io/posts/building-infinitimarkets.html).
