export interface KillzoneScenario {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  characteristics: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export const KILLZONE_SCENARIOS: KillzoneScenario[] = [
  {
    id: 'kz1',
    question: 'Price was flat all night, then at 2:15 AM EST there\'s a sharp expansion followed by a significant reversal. Which session is this?',
    options: ['New York AM Session', 'London Open Killzone', 'Asia Session', 'London Close'],
    correct: 1,
    explanation: 'The London Open Killzone (2 AM - 5 AM EST) is when European institutional traders come online. This session frequently creates the "Judas Swing" — a false move that traps traders before the true London direction establishes. The sharpest reversals of the day often form here.',
    characteristics: ['2 AM - 5 AM EST', 'False moves (Judas Swings)', 'Sets up the AM narrative', 'High volatility injection'],
    difficulty: 'easy',
  },
  {
    id: 'kz2',
    question: 'The most volatile and highest volume period of the day for ES/NQ occurs between 9:30 AM and 11:00 AM EST. What is this called?',
    options: ['London Open', 'New York AM Session / NY Open Killzone', 'Power Hour', 'Asia Overlap'],
    correct: 1,
    explanation: 'The New York AM Session (9:30 AM - 11:00 AM EST) is the highest volume, most volatile period. US institutional traders join the market, news releases hit, and the true directional move of the day usually establishes. Most of the day\'s range is created in this window.',
    characteristics: ['9:30 AM - 11:00 AM EST', 'Highest volume of the day', 'True daily direction often sets here', 'News catalysts most impactful here'],
    difficulty: 'easy',
  },
  {
    id: 'kz3',
    question: 'During which session does price often enter a "lunch chop" — low volume, choppy, no directional conviction?',
    options: ['London Open', 'NY AM Session', 'NY Lunch / Midday (11:30 AM - 1:00 PM EST)', 'Asia Session'],
    correct: 2,
    explanation: 'The NY Lunch/Midday period (approx 11:30 AM - 1 PM EST) is the deadest part of the trading day. Volume drops significantly, spreads widen slightly, and price often chops. Many experienced traders simply stop trading during this window. The afternoon session often begins around 1-2 PM EST.',
    characteristics: ['11:30 AM - 1:00 PM EST', 'Low volume', 'Choppy/no trend', 'Avoid trading here', 'Best time for analysis'],
    difficulty: 'medium',
  },
  {
    id: 'kz4',
    question: 'The Asia session establishes the \'Asia Range.\' What happens to this range during London and NY?',
    options: [
      'It expands proportionally in both directions',
      'One side is swept for liquidity before the true move establishes — London/NY target the Asia highs or lows',
      'Price stays within the Asia range all day',
      'The range has no relevance to later sessions',
    ],
    correct: 1,
    explanation: 'The Asia Range (roughly 8 PM - 2 AM EST) creates SSL below its low and BSL above its high. London and NY sessions FREQUENTLY target one side of this range for a liquidity sweep before establishing the true daily direction. A common setup: sweep Asia low in London → long for the NY session.',
    characteristics: ['8 PM - 2 AM EST', 'Establishes BSL/SSL for London+NY', 'Quiet, low volatility', 'Range sets up next session\'s liquidity targets'],
    difficulty: 'medium',
  },
  {
    id: 'kz5',
    question: 'Price is trending strongly up all morning on NQ. At exactly 1:30 PM EST, it reverses sharply and trends down for 2 hours. Which killzone is this?',
    options: ['Asia Open', 'NY AM Continuation', 'London Close Killzone (1 PM - 3 PM EST)', 'Fed Announcement'],
    correct: 2,
    explanation: 'London Close runs approximately 1 PM - 3 PM EST. London traders are closing their positions for the day, which often creates reversals against the morning trend. This is one of the most reliable reversal times of day. The London Close fade (fading the morning trend) is a classic institutional strategy.',
    characteristics: ['1 PM - 3 PM EST', 'London traders closing positions', 'Frequently reverses AM trend', 'One of the cleanest setups of the day'],
    difficulty: 'hard',
  },
  {
    id: 'kz6',
    question: 'During which session does price often respect the Previous Day\'s High (PDH) and Previous Day\'s Low (PDL) most aggressively?',
    options: ['Asia Session', 'London Open Killzone', 'Both London and NY Open, as they seek PDH/PDL as liquidity targets', 'After-hours trading'],
    correct: 2,
    explanation: 'PDH (Previous Day High) and PDL (Previous Day Low) represent key BSL and SSL targets. Both the London Open and NY Open frequently target these levels for liquidity sweeps. They are critical reference levels because there is a concentration of stop orders just above PDH and below PDL.',
    characteristics: ['PDH = Buy-Side Liquidity target', 'PDL = Sell-Side Liquidity target', 'Most respected at London + NY Open', 'If price takes PDH then reverses = likely short day'],
    difficulty: 'hard',
  },
];
