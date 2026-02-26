export interface OHLCBar {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

// Seeded random number generator for reproducibility
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateOHLC(
  seed: number,
  bars: number,
  startPrice: number,
  volatility: number = 8,
  trend: number = 0, // -1 down, 0 neutral, 1 up
  startTime?: number
): OHLCBar[] {
  const rand = mulberry32(seed);
  const result: OHLCBar[] = [];
  let price = startPrice;
  const baseTime = startTime ?? Math.floor(Date.now() / 1000) - bars * 300;

  for (let i = 0; i < bars; i++) {
    const trendBias = trend * volatility * 0.15;
    const change = (rand() - 0.5) * volatility * 2 + trendBias;
    const open = price;
    const close = price + change;
    const range = Math.abs(change) + rand() * volatility;
    const high = Math.max(open, close) + rand() * range * 0.6;
    const low = Math.min(open, close) - rand() * range * 0.6;
    const volume = Math.floor(1000 + rand() * 9000);

    result.push({
      time: baseTime + i * 300,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });

    price = close;
  }

  return result;
}

export function generateTrendingOHLC(
  seed: number,
  phases: Array<{ bars: number; trend: number; volatility?: number }>,
  startPrice: number,
  startTime?: number
): OHLCBar[] {
  const rand = mulberry32(seed);
  const result: OHLCBar[] = [];
  let price = startPrice;
  const baseTime = startTime ?? Math.floor(Date.now() / 1000) - 200 * 300;
  let timeIndex = 0;

  for (const phase of phases) {
    const vol = phase.volatility ?? 8;
    for (let i = 0; i < phase.bars; i++) {
      const trendBias = phase.trend * vol * 0.2;
      const change = (rand() - 0.5) * vol * 2 + trendBias;
      const open = price;
      const close = price + change;
      const range = Math.abs(change) + rand() * vol;
      const high = Math.max(open, close) + rand() * range * 0.5;
      const low = Math.min(open, close) - rand() * range * 0.5;

      result.push({
        time: baseTime + timeIndex * 300,
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        volume: Math.floor(1000 + rand() * 9000),
      });

      price = close;
      timeIndex++;
    }
  }

  return result;
}

// Inject a specific candlestick pattern at the end of a series
export function injectPattern(
  bars: OHLCBar[],
  patternType: 'bullish_engulfing' | 'bearish_engulfing' | 'doji' | 'hammer' | 'shooting_star' | 'morning_star' | 'evening_star' | 'inside_bar'
): OHLCBar[] {
  const result = [...bars];
  const last = result[result.length - 1];
  const prev = result[result.length - 2];
  const base = last.close;
  const t = last.time + 300;

  if (patternType === 'bullish_engulfing') {
    result[result.length - 1] = { ...prev, open: base + 5, high: base + 6, low: base - 8, close: base - 2 };
    result.push({ time: t, open: base - 3, high: base + 12, low: base - 5, close: base + 10 });
  } else if (patternType === 'bearish_engulfing') {
    result[result.length - 1] = { ...prev, open: base - 5, high: base + 8, low: base - 6, close: base + 2 };
    result.push({ time: t, open: base + 3, high: base + 5, low: base - 12, close: base - 10 });
  } else if (patternType === 'doji') {
    result.push({ time: t, open: base, high: base + 6, low: base - 6, close: base + 0.5 });
  } else if (patternType === 'hammer') {
    result.push({ time: t, open: base, high: base + 3, low: base - 12, close: base + 2 });
  } else if (patternType === 'shooting_star') {
    result.push({ time: t, open: base, high: base + 14, low: base - 2, close: base - 1 });
  } else if (patternType === 'morning_star') {
    result[result.length - 2] = { ...result[result.length - 2], open: base + 5, high: base + 6, low: base - 2, close: base - 4 };
    result[result.length - 1] = { ...last, open: base - 5, high: base - 3, low: base - 7, close: base - 5 };
    result.push({ time: t, open: base - 4, high: base + 8, low: base - 6, close: base + 6 });
  } else if (patternType === 'evening_star') {
    result[result.length - 2] = { ...result[result.length - 2], open: base - 5, high: base + 2, low: base - 6, close: base + 4 };
    result[result.length - 1] = { ...last, open: base + 5, high: base + 7, low: base + 3, close: base + 5 };
    result.push({ time: t, open: base + 4, high: base + 5, low: base - 8, close: base - 6 });
  } else if (patternType === 'inside_bar') {
    const parentHigh = last.high;
    const parentLow = last.low;
    result.push({ time: t, open: (parentHigh + parentLow) / 2 + 1, high: parentHigh - 3, low: parentLow + 3, close: (parentHigh + parentLow) / 2 - 1 });
  }

  return result;
}
