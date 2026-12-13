---
id: 22
type: blog
title: Why Is the Price Green When the Chart Is Red?
slug: building-infinitimarkets
date: 2026-12-13
summary: Building InfinitiMarkets taught me how much a stock chart depends on when you open the app. Here’s how I handled quotes, streamed trades, and the first empty chart.
tags: [Software Architecture, React, TypeScript, WebSockets]
coverImage: assets/img/og/infinitimarkets.jpg
active: true
---

Imagine a stock closed yesterday at $100. You open your watchlist at lunch and the first trade you see is $105. By the time you finish your sandwich, the stock is at $103.

The price badge is green. The chart is red.

Both are right. The stock is up 3% since yesterday’s close and down about 1.9% since you opened the page.

That little example gets at the most interesting part of building **InfinitiMarkets**. A percentage needs a starting point. On a phone, it’s surprisingly easy to put two different starting points an inch apart.

[Try InfinitiMarkets](https://infinitilogicsolutions.github.io/markets/)

## I Started With One Ticker

I like how quickly I can pull up a stock in Robinhood. I wanted that same quick lookup for the part I usually do next. How recent is that price? Did the company announce anything? Where’s the filing?

I built a read-only dashboard in React and TypeScript. The selected ticker drives the quote, chart, and research brief. On a wide screen the watchlist sits beside them. On my phone the ticker search stays at the top so I can go straight to a company.

## The First Quote Arrives Alone

When I select a ticker, the app asks Finnhub for a snapshot. That gives me the latest price, the previous close, the opening price, and the day’s high and low. It also gives me a timestamp, which I display in Eastern Time.

Those numbers are enough to calculate the green badge. They leave one question unanswered. **Did the stock hit its high before or after it hit its low?**

I could draw a line through the open, high, low, and latest price. The line would look convincing. I’d have invented the order of the trades.

So the chart starts empty.

## What the Browser Actually Saw

After the snapshot, the app opens a WebSocket connection to Finnhub. It subscribes to the selected ticker and the watchlist, then uses trades for the selected symbol to draw the session chart.

The first trade gives me a point. The second gives me a line. I keep up to 500 recent trades, so the left edge moves as older points drop out. On a busy stock, that window might cover very little time.

That’s why the label **Session trades** matters. The line shows what arrived while I was watching. The badge keeps yesterday’s close as its reference, even as the chart moves on.

If I want to see what happened at the opening bell after arriving at lunch, I need history. An optional Twelve Data connection supplies it. The one-day view requests 78 five-minute bars, enough for a typical six-and-a-half-hour U.S. trading session. The longer views use wider intervals.

## Switching Tickers Mid-Request

Suppose I open NVDA and immediately switch to AAPL. The Apple quote comes back first. A second later, NVIDIA’s headlines arrive.

Without a little housekeeping, I could end up reading about one company under another company’s price. That’s a much harder error to spot than a blank chart.

When the selection changes, I cancel the old requests, close the previous socket, and clear the session points. The app also checks whether a request was canceled before putting the result on screen. The chart and the news start fresh together.

## A Headline Is a Lead

Say the chart jumps at 10:15 a.m. and an article appears at 10:40. The article might be reporting an announcement from 10:00. Or the reporter might be trying to explain the same jump I’m looking at.

I kept the research brief simple. It shows the move against the previous close, recent headlines with their sources and timestamps, and a link to search SEC filings. I can open the release and check the sequence myself.

That’s also the first improvement I’d make to the chart. I’d like to mark the time of the original announcement and the time of the first article separately. Sometimes the most useful thing a chart can show is the gap between those two dots.

[Open InfinitiMarkets](https://infinitilogicsolutions.github.io/markets/) or [view the project and setup guide](https://infinitilogicsolutions.github.io/posts/infinitimarkets.html).
