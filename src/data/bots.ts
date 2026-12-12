import {
  AgeGroup,
  BetMap,
  BOARD_SYMBOLS,
  BotProfile,
  BotState,
  createEmptyBets,
  RoundHistoryEntry,
  SymbolId,
} from '../types/game';

const SHIRT_COLORS = [
  '#B92B27',
  '#1E5B7A',
  '#3A6B35',
  '#D98A1A',
  '#7B3E26',
  '#5D4B7A',
  '#A63A50',
  '#2E6F5E',
];

const SKIN_TONES = ['#F7D5B4', '#F1C79E', '#E8B88C', '#FADEC1'];

const HEADWEAR_BY_AGE: Record<AgeGroup, BotProfile['headwear'][]> = {
  child: ['none', 'bun', 'ribbon'],
  teen: ['none', 'ribbon', 'non_la'],
  young_adult: ['none', 'non_la', 'khan_dong', 'ribbon'],
  middle_aged: ['khan_dong', 'non_la', 'none', 'bun'],
  elder: ['khan_dong', 'bun', 'non_la'],
};

const PERSONALITIES: BotProfile['personality'][] = [
  'analytical',
  'trend_follower',
  'contrarian',
];

const RAW_ROSTER: Array<{ name: string; gender: 'M' | 'F'; ageGroup: AgeGroup }> = [
  // 1-10: Trẻ em (Children)
  { name: 'Bé Na', gender: 'F', ageGroup: 'child' },
  { name: 'Cu Tí', gender: 'M', ageGroup: 'child' },
  { name: 'Bé Sóc', gender: 'F', ageGroup: 'child' },
  { name: 'Cu Bờm', gender: 'M', ageGroup: 'child' },
  { name: 'Bé Bông', gender: 'F', ageGroup: 'child' },
  { name: 'Bé Mít', gender: 'M', ageGroup: 'child' },
  { name: 'Bé Kem', gender: 'F', ageGroup: 'child' },
  { name: 'Cu Khoai', gender: 'M', ageGroup: 'child' },
  { name: 'Bé Su', gender: 'F', ageGroup: 'child' },
  { name: 'Bé Cò', gender: 'M', ageGroup: 'child' },

  // 11-20: Thiếu niên (Teens)
  { name: 'Minh Khang', gender: 'M', ageGroup: 'teen' },
  { name: 'Thảo Vy', gender: 'F', ageGroup: 'teen' },
  { name: 'Gia Huy', gender: 'M', ageGroup: 'teen' },
  { name: 'Bảo Ngọc', gender: 'F', ageGroup: 'teen' },
  { name: 'Quốc Bảo', gender: 'M', ageGroup: 'teen' },
  { name: 'Khánh Linh', gender: 'F', ageGroup: 'teen' },
  { name: 'Tuấn Kiệt', gender: 'M', ageGroup: 'teen' },
  { name: 'Phương Anh', gender: 'F', ageGroup: 'teen' },
  { name: 'Hoàng Nam', gender: 'M', ageGroup: 'teen' },
  { name: 'Yến Nhi', gender: 'F', ageGroup: 'teen' },

  // 21-30: Thanh niên (Young Adults)
  { name: 'Anh Tuấn', gender: 'M', ageGroup: 'young_adult' },
  { name: 'Chị Lan', gender: 'F', ageGroup: 'young_adult' },
  { name: 'Đức Minh', gender: 'M', ageGroup: 'young_adult' },
  { name: 'Ngọc Mai', gender: 'F', ageGroup: 'young_adult' },
  { name: 'Quang Hải', gender: 'M', ageGroup: 'young_adult' },
  { name: 'Thu Hà', gender: 'F', ageGroup: 'young_adult' },
  { name: 'Trung Kiên', gender: 'M', ageGroup: 'young_adult' },
  { name: 'Thanh Thảo', gender: 'F', ageGroup: 'young_adult' },
  { name: 'Văn Long', gender: 'M', ageGroup: 'young_adult' },
  { name: 'Hương Giang', gender: 'F', ageGroup: 'young_adult' },

  // 31-40: Trung niên (Middle-Aged)
  { name: 'Chú Hùng', gender: 'M', ageGroup: 'middle_aged' },
  { name: 'Cô Hạnh', gender: 'F', ageGroup: 'middle_aged' },
  { name: 'Bác Ba', gender: 'M', ageGroup: 'middle_aged' },
  { name: 'Dì Năm', gender: 'F', ageGroup: 'middle_aged' },
  { name: 'Chú Tám', gender: 'M', ageGroup: 'middle_aged' },
  { name: 'Cô Út', gender: 'F', ageGroup: 'middle_aged' },
  { name: 'Bác Bình', gender: 'M', ageGroup: 'middle_aged' },
  { name: 'Cô Hoa', gender: 'F', ageGroup: 'middle_aged' },
  { name: 'Chú Thắng', gender: 'M', ageGroup: 'middle_aged' },
  { name: 'Dì Bảy', gender: 'F', ageGroup: 'middle_aged' },

  // 41-50: Cao niên (Elders)
  { name: 'Ông Sáu', gender: 'M', ageGroup: 'elder' },
  { name: 'Bà Tư', gender: 'F', ageGroup: 'elder' },
  { name: 'Ông Hai', gender: 'M', ageGroup: 'elder' },
  { name: 'Bà Mười', gender: 'F', ageGroup: 'elder' },
  { name: 'Cụ Bảy', gender: 'M', ageGroup: 'elder' },
  { name: 'Bà Cúc', gender: 'F', ageGroup: 'elder' },
  { name: 'Ông Chín', gender: 'M', ageGroup: 'elder' },
  { name: 'Bà Tám', gender: 'F', ageGroup: 'elder' },
  { name: 'Cụ Khải', gender: 'M', ageGroup: 'elder' },
  { name: 'Bà Sen', gender: 'F', ageGroup: 'elder' },
];

export const BOT_PROFILES: BotProfile[] = RAW_ROSTER.map((entry, idx) => {
  const headwearPool = HEADWEAR_BY_AGE[entry.ageGroup];
  return {
    id: idx + 1,
    name: entry.name,
    gender: entry.gender,
    ageGroup: entry.ageGroup,
    shirtColor: SHIRT_COLORS[(idx * 3 + 1) % SHIRT_COLORS.length],
    headwear: headwearPool[idx % headwearPool.length],
    skinTone: SKIN_TONES[idx % SKIN_TONES.length],
    personality: PERSONALITIES[idx % PERSONALITIES.length],
  };
});

export function pickRandomBotProfile(excludeIds: number[]): BotProfile {
  const available = BOT_PROFILES.filter((p) => !excludeIds.includes(p.id));
  const pool = available.length > 0 ? available : BOT_PROFILES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function createInitialBots(): BotState[] {
  const chosenIds: number[] = [];
  return [0, 1, 2].map((seatIndex) => {
    const profile = pickRandomBotProfile(chosenIds);
    chosenIds.push(profile.id);
    return {
      seatIndex,
      profile,
      gold: 1000,
      bets: createEmptyBets(),
      lastNetDelta: null,
      statusText: 'Đang quan sát bàn...',
    };
  });
}

// Roll 3 fair random dice
export function rollFairDice(): [SymbolId, SymbolId, SymbolId] {
  const ids = BOARD_SYMBOLS.map((s) => s.id);
  return [
    ids[Math.floor(Math.random() * ids.length)],
    ids[Math.floor(Math.random() * ids.length)],
    ids[Math.floor(Math.random() * ids.length)],
  ];
}

// Smart utility score for each symbol based on recent history, momentum, and table crowding
function scoreSymbols(
  bot: BotState,
  history: RoundHistoryEntry[],
  allBots: BotState[],
): Record<SymbolId, number> {
  const recent = history.slice(-10);
  const lastRound = history[history.length - 1];
  const counts: Record<SymbolId, number> = {
    nai: 0,
    bau: 0,
    ga: 0,
    ca: 0,
    cua: 0,
    tom: 0,
  };
  const lastSeenGap: Record<SymbolId, number> = {
    nai: recent.length + 1,
    bau: recent.length + 1,
    ga: recent.length + 1,
    ca: recent.length + 1,
    cua: recent.length + 1,
    tom: recent.length + 1,
  };

  recent.forEach((entry, idx) => {
    const distFromEnd = recent.length - idx;
    entry.dice.forEach((d) => {
      counts[d] += 1;
      if (distFromEnd < lastSeenGap[d]) {
        lastSeenGap[d] = distFromEnd;
      }
    });
  });

  // Check crowd pressure from other bots
  const tableLoad: Record<SymbolId, number> = createEmptyBets();
  allBots.forEach((other) => {
    if (other.seatIndex === bot.seatIndex) return;
    BOARD_SYMBOLS.forEach((s) => {
      tableLoad[s.id] += other.bets[s.id];
    });
  });

  const scores = createEmptyBets();
  BOARD_SYMBOLS.forEach(({ id }) => {
    let score = 50 + Math.random() * 14;
    const freq = counts[id];
    const gap = lastSeenGap[id];
    const crowd = tableLoad[id];

    // Check if symbol appeared multiple times in very last round (double/triple momentum)
    const lastRoundHits = lastRound
      ? lastRound.dice.filter((d) => d === id).length
      : 0;

    if (bot.profile.personality === 'analytical') {
      // Mean reversion + balanced frequency edge
      score += gap * 5.5;
      score -= freq * 2.2;
      if (lastRoundHits >= 2) score += 8;
      score -= crowd * 0.08;
    } else if (bot.profile.personality === 'trend_follower') {
      // Hot hand + follow winning clusters
      score += freq * 4.8;
      score += lastRoundHits * 11;
      score += Math.min(crowd * 0.12, 18);
    } else {
      // Contrarian: targets neglected / uncrowded cells for clean payout swings
      score += gap * 6.5;
      score -= crowd * 0.18;
      if (lastRoundHits === 0) score += 9;
    }

    scores[id] = score;
  });

  return scores;
}

// Compute a smart initial betting plan for a bot:
// 1 to 6 cells, each bet strictly 10..50 vàng (multiples of 10), keeping bankroll discipline
export function planBotInitialBets(
  bot: BotState,
  history: RoundHistoryEntry[],
  allBots: BotState[],
): BetMap {
  const plan = createEmptyBets();
  if (bot.gold < 10) return plan;

  const scores = scoreSymbols(bot, history, allBots);
  const ranked = [...BOARD_SYMBOLS]
    .map((s) => ({ id: s.id, score: scores[s.id] }))
    .sort((a, b) => b.score - a.score);

  // Smart bots mostly pick 1-3 focused cells to avoid house edge dilution,
  // occasionally spreading 4-6 small bets when scores are evenly balanced
  const roll = Math.random();
  const desiredCount =
    roll < 0.3 ? 1 : roll < 0.65 ? 2 : roll < 0.86 ? 3 : roll < 0.94 ? 4 : roll < 0.98 ? 5 : 6;

  // Bankroll budget per round so bots stay competitive and don't recklessly go broke
  const maxRoundSpend = Math.max(
    10,
    Math.min(bot.gold, Math.floor((bot.gold * 0.36) / 10) * 10 || 10),
  );

  let remainingGold = Math.min(bot.gold, maxRoundSpend);
  const chosen = ranked.slice(0, desiredCount);

  chosen.forEach((entry, idx) => {
    if (remainingGold < 10) return;
    // Higher conviction cells get bigger stakes (30-50), secondary hedges get 10-30
    const maxAllowed = Math.min(50, remainingGold);
    const minStake = idx === 0 && maxAllowed >= 20 ? 20 : 10;
    const steps = Math.floor((maxAllowed - minStake) / 10);
    const stake =
      steps > 0
        ? minStake + Math.floor(Math.random() * (steps + 1)) * 10
        : 10;
    plan[entry.id] = Math.min(50, stake);
    remainingGold -= plan[entry.id];
  });

  return plan;
}

// Mid-round tactical reconsideration:
// Bot may withdraw ("thu lại") an existing bet and place a smarter one (or adjust stake)
export function computeBotTacticalSwitch(
  bot: BotState,
  history: RoundHistoryEntry[],
  allBots: BotState[],
): {
  withdrewFrom?: SymbolId;
  placedOn?: SymbolId;
  newBets: BetMap;
  newGold: number;
  message: string;
} | null {
  const activeEntries = BOARD_SYMBOLS.filter((s) => bot.bets[s.id] > 0);
  if (activeEntries.length === 0) return null;

  const scores = scoreSymbols(bot, history, allBots);
  // Find weakest currently-bet cell vs strongest unbet cell
  const sortedActive = [...activeEntries].sort(
    (a, b) => scores[a.id] - scores[b.id],
  );
  const weakest = sortedActive[0];

  const unbet = BOARD_SYMBOLS.filter((s) => bot.bets[s.id] === 0).sort(
    (a, b) => scores[b.id] - scores[a.id],
  );

  const nextBets = { ...bot.bets };
  const refunded = nextBets[weakest.id];
  const availableGold = bot.gold + refunded;

  if (unbet.length > 0 && scores[unbet[0].id] > scores[weakest.id] - 6) {
    // Withdraw from weakest and switch to smarter symbol
    const target = unbet[0];
    nextBets[weakest.id] = 0;

    // Pick 10..50 vàng based on confidence
    const maxStake = Math.min(50, availableGold);
    const candidateStakes = [20, 30, 40, 50].filter((v) => v <= maxStake);
    const newStake =
      candidateStakes.length > 0
        ? candidateStakes[Math.floor(Math.random() * candidateStakes.length)]
        : 10;

    nextBets[target.id] = newStake;
    return {
      withdrewFrom: weakest.id,
      placedOn: target.id,
      newBets: nextBets,
      newGold: availableGold - newStake,
      message: `Thu ${weakest.name}, đổi sang ${target.name}`,
    };
  }

  // Otherwise, if bot has extra gold, reinforce its top cell (up to 50 max)
  const strongest = sortedActive[sortedActive.length - 1];
  if (nextBets[strongest.id] < 50 && bot.gold >= 10) {
    const add = Math.min(50 - nextBets[strongest.id], bot.gold >= 20 ? 20 : 10);
    nextBets[strongest.id] += add;
    return {
      placedOn: strongest.id,
      newBets: nextBets,
      newGold: bot.gold - add,
      message: `Thêm ${add} vàng vào ${strongest.name}`,
    };
  }

  return null;
}

export interface SettlementSummary {
  updatedBots: BotState[];
  dealerNetDelta: number;
  newDealerGold: number;
  dealerReplenished: boolean;
}

export function settleBotRound(
  bots: BotState[],
  currentDealerGold: number,
  dice: [SymbolId, SymbolId, SymbolId],
): SettlementSummary {
  let dealerNetDelta = 0;

  const updatedBots = bots.map((bot) => {
    let returnedToBot = 0;
    let totalStaked = 0;

    BOARD_SYMBOLS.forEach(({ id }) => {
      const stake = bot.bets[id];
      if (stake <= 0) return;
      totalStaked += stake;

      const hits = dice.filter((d) => d === id).length;
      if (hits > 0) {
        // Bot gets original stake back + hits * stake profit; Dealer pays hits * stake
        returnedToBot += stake * (1 + hits);
        dealerNetDelta -= stake * hits;
      } else {
        // Dealer keeps the losing stake
        dealerNetDelta += stake;
      }
    });

    const netBotDelta = returnedToBot - totalStaked;
    const nextGold = bot.gold + returnedToBot;

    let statusText = 'Chờ ván mới';
    if (totalStaked === 0) {
      statusText = 'Không đặt ván này';
    } else if (netBotDelta > 0) {
      statusText = `Thắng +${netBotDelta} vàng`;
    } else if (netBotDelta < 0) {
      statusText = `Thua ${netBotDelta} vàng`;
    } else {
      statusText = 'Hòa vốn';
    }

    return {
      ...bot,
      gold: nextGold,
      lastNetDelta: totalStaked > 0 ? netBotDelta : 0,
      statusText,
    };
  });

  let newDealerGold = currentDealerGold + dealerNetDelta;
  let dealerReplenished = false;
  if (newDealerGold <= 0) {
    newDealerGold = 3000;
    dealerReplenished = true;
  }

  return {
    updatedBots,
    dealerNetDelta,
    newDealerGold,
    dealerReplenished,
  };
}
