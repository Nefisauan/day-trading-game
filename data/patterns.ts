export interface CandlePattern {
  id: string;
  name: string;
  direction: 'bullish' | 'bearish' | 'neutral';
  description: string;
  howToTrade: string;
  strength: 'weak' | 'moderate' | 'strong';
  patternType: 'bullish_engulfing' | 'bearish_engulfing' | 'doji' | 'hammer' | 'shooting_star' | 'morning_star' | 'evening_star' | 'inside_bar';
}

export const CANDLE_PATTERNS: CandlePattern[] = [
  {
    id: 'bullish_engulfing',
    name: 'Bullish Engulfing',
    direction: 'bullish',
    patternType: 'bullish_engulfing',
    description: 'A large bullish candle that completely engulfs the prior bearish candle. Shows bulls completely overwhelming bears.',
    howToTrade: 'Look for this at demand zones, order blocks, or after a liquidity sweep of SSL. Enter above the high with stop below the low. Target the nearest BSL.',
    strength: 'strong',
  },
  {
    id: 'bearish_engulfing',
    name: 'Bearish Engulfing',
    direction: 'bearish',
    patternType: 'bearish_engulfing',
    description: 'A large bearish candle that completely engulfs the prior bullish candle. Bears overpowering bulls.',
    howToTrade: 'Seek this at supply zones, bearish order blocks, or after sweeping BSL. Enter below the low with stop above the high. Target the nearest SSL.',
    strength: 'strong',
  },
  {
    id: 'doji',
    name: 'Doji',
    direction: 'neutral',
    patternType: 'doji',
    description: 'A candle with nearly equal open and close — pure indecision. Neither bulls nor bears won the session.',
    howToTrade: 'A doji alone means nothing. In context — at resistance after a rally = potential reversal. At support after a drop = potential reversal. Wait for confirmation candle.',
    strength: 'weak',
  },
  {
    id: 'hammer',
    name: 'Hammer (Bullish Pin Bar)',
    direction: 'bullish',
    patternType: 'hammer',
    description: 'Small body at the top, long lower wick. Bulls aggressively rejected lower prices — they took control.',
    howToTrade: 'At demand zones, FVGs, or after SSL sweep. Enter above the hammer high. Stop below the low. The long wick = the stop-hunt rejection confirming the level holds.',
    strength: 'moderate',
  },
  {
    id: 'shooting_star',
    name: 'Shooting Star (Bearish Pin Bar)',
    direction: 'bearish',
    patternType: 'shooting_star',
    description: 'Small body at the bottom, long upper wick. Bears rejected higher prices — the rally was sold into hard.',
    howToTrade: 'At supply zones, bearish FVGs, or after BSL sweep. Enter below the low. Stop above the high. The wick = liquidity sweep of the highs followed by smart money selling.',
    strength: 'moderate',
  },
  {
    id: 'morning_star',
    name: 'Morning Star',
    direction: 'bullish',
    patternType: 'morning_star',
    description: 'Three-candle reversal: large bearish candle, small indecision candle, large bullish candle. Dawn after darkness.',
    howToTrade: 'Strong reversal at demand zones. Enter on close of the 3rd candle or retest of its midpoint. Stop below the pattern low. High confluence with ICT levels = very high probability.',
    strength: 'strong',
  },
  {
    id: 'evening_star',
    name: 'Evening Star',
    direction: 'bearish',
    patternType: 'evening_star',
    description: 'Three-candle reversal: large bullish candle, small indecision candle, large bearish candle. End of the rally.',
    howToTrade: 'At supply zones or after BSL sweeps. Enter on close of 3rd candle. Stop above pattern high. Especially powerful at HTF resistance with bearish OB confluence.',
    strength: 'strong',
  },
  {
    id: 'inside_bar',
    name: 'Inside Bar (Consolidation)',
    direction: 'neutral',
    patternType: 'inside_bar',
    description: 'The candle is completely within the prior "mother bar." Coiled energy — price is compressing before a breakout.',
    howToTrade: 'Trade the breakout in the direction of the trend. Long if bullish trend: entry above mother bar high, stop below mother bar low. Tight risk with clear invalidation point.',
    strength: 'moderate',
  },
];
