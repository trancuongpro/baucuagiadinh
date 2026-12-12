export type SymbolId = 'nai' | 'bau' | 'ga' | 'ca' | 'cua' | 'tom';

export type GameMode = 'menu' | 'family' | 'bot';

export type RoundPhase =
  | 'betting'
  | 'shaking'
  | 'ready_to_open'
  | 'opening'
  | 'revealed';

export interface SymbolMeta {
  id: SymbolId;
  name: string;
  subtitle: string;
  accentColor: string;
  bgTint: string;
}

// Traditional Vietnamese Bầu Cua mat layout:
// Top row: Nai, Bầu, Gà | Bottom row: Cá, Cua, Tôm
export const BOARD_SYMBOLS: SymbolMeta[] = [
  {
    id: 'nai',
    name: 'Nai',
    subtitle: 'Lộc Xuân',
    accentColor: '#A8551E',
    bgTint: '#F9EBD2',
  },
  {
    id: 'bau',
    name: 'Bầu',
    subtitle: 'Phú Quý',
    accentColor: '#3A6B35',
    bgTint: '#EBF3E3',
  },
  {
    id: 'ga',
    name: 'Gà',
    subtitle: 'Cát Tường',
    accentColor: '#B92B27',
    bgTint: '#FAE8E0',
  },
  {
    id: 'ca',
    name: 'Cá',
    subtitle: 'Dư Dả',
    accentColor: '#1E5B7A',
    bgTint: '#E6F0F4',
  },
  {
    id: 'cua',
    name: 'Cua',
    subtitle: 'Sum Vầy',
    accentColor: '#C4451E',
    bgTint: '#FCEBE2',
  },
  {
    id: 'tom',
    name: 'Tôm',
    subtitle: 'An Khang',
    accentColor: '#B93827',
    bgTint: '#FBE8E4',
  },
];

export const SYMBOL_MAP: Record<SymbolId, SymbolMeta> = BOARD_SYMBOLS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SymbolId, SymbolMeta>,
);

export type AgeGroup = 'child' | 'teen' | 'young_adult' | 'middle_aged' | 'elder';

export interface BotProfile {
  id: number;
  name: string;
  gender: 'M' | 'F';
  ageGroup: AgeGroup;
  shirtColor: string;
  headwear: 'none' | 'khan_dong' | 'non_la' | 'ribbon' | 'bun';
  skinTone: string;
  personality: 'analytical' | 'trend_follower' | 'contrarian';
}

export type BetMap = Record<SymbolId, number>;

export interface BotState {
  seatIndex: number;
  profile: BotProfile;
  gold: number;
  bets: BetMap;
  lastNetDelta: number | null;
  statusText: string;
}

export interface RoundHistoryEntry {
  round: number;
  dice: [SymbolId, SymbolId, SymbolId];
}

export function createEmptyBets(): BetMap {
  return {
    nai: 0,
    bau: 0,
    ga: 0,
    ca: 0,
    cua: 0,
    tom: 0,
  };
}
