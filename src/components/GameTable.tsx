import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LogOut,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Clock,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { STATIC_ASSETS } from '../assets/assets';
import {
  BOARD_SYMBOLS,
  BotState,
  createEmptyBets,
  GameMode,
  RoundHistoryEntry,
  RoundPhase,
  SYMBOL_MAP,
  SymbolId,
} from '../types/game';
import {
  computeBotTacticalSwitch,
  createInitialBots,
  pickRandomBotProfile,
  planBotInitialBets,
  rollFairDice,
  settleBotRound,
} from '../data/bots';
import { soundEngine } from '../utils/soundEngine';
import { BambooLeaves } from './BambooLeaves';
import { BoardGrid } from './BoardGrid';
import { DiceBox3D } from './DiceBox3D';
import { BotAvatar, DongHoSymbolArt, GoldCoinIcon } from './DongHoArt';

interface GameTableProps {
  mode: Exclude<GameMode, 'menu'>;
  onExit: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const EMPTY_SELECTIONS: Record<SymbolId, boolean> = {
  nai: false,
  bau: false,
  ga: false,
  ca: false,
  cua: false,
  tom: false,
};

export const GameTable: React.FC<GameTableProps> = ({
  mode,
  onExit,
  isMuted,
  onToggleMute,
  isDark,
  onToggleTheme,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const [roundNumber, setRoundNumber] = useState(1);
  const [phase, setPhase] = useState<RoundPhase>('betting');
  const [dice, setDice] = useState<[SymbolId, SymbolId, SymbolId]>(['nai', 'bau', 'ca']);
  const [rollNonce, setRollNonce] = useState(0);

  const [selectedCells, setSelectedCells] =
    useState<Record<SymbolId, boolean>>(EMPTY_SELECTIONS);

  const [dealerGold, setDealerGold] = useState(3000);
  const [dealerNetDelta, setDealerNetDelta] = useState<number | null>(null);
  const [bots, setBots] = useState<BotState[]>(() =>
    mode === 'bot' ? createInitialBots() : [],
  );
  const [betTimeLeft, setBetTimeLeft] = useState(15);
  const [shakeTimeLeft, setShakeTimeLeft] = useState(5);
  const [history, setHistory] = useState<RoundHistoryEntry[]>([]);
  const [tableNotice, setTableNotice] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const botsRef = useRef(bots);
  botsRef.current = bots;
  const historyRef = useRef(history);
  historyRef.current = history;
  const dealerGoldRef = useRef(dealerGold);
  dealerGoldRef.current = dealerGold;
  const diceRef = useRef(dice);
  diceRef.current = dice;
  const roundRef = useRef(roundNumber);
  roundRef.current = roundNumber;

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    soundEngine.unlockAndPlayBg();
    return () => {
      clearAllTimers();
      soundEngine.stopShakeSound();
    };
  }, [clearAllTimers]);

  const triggerBotAutoShake = useCallback(() => {
    const nextDice = rollFairDice();
    setDice(nextDice);
    diceRef.current = nextDice;
    setRollNonce((n) => n + 1);
    setPhase('shaking');
    setShakeTimeLeft(5);
    setBots((prev) =>
      prev.map((b) => ({
        ...b,
        statusText:
          Object.values(b.bets).reduce((s, v) => s + v, 0) > 0
            ? `Chốt ${Object.values(b.bets).reduce((s, v) => s + v, 0)} vàng`
            : 'Chờ khui',
      })),
    );

    soundEngine.startShakeSound(5000);

    let remaining = 5;
    const shakeInterval = window.setInterval(() => {
      remaining -= 1;
      setShakeTimeLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        window.clearInterval(shakeInterval);
      }
    }, 1000);
    timersRef.current.push(shakeInterval);

    addTimeout(() => {
      window.clearInterval(shakeInterval);
      soundEngine.stopShakeSound();
      setPhase('ready_to_open');
    }, 5000);
  }, [addTimeout]);

  const startBotBettingRound = useCallback(() => {
    clearAllTimers();
    setPhase('betting');
    setBetTimeLeft(15);
    setDealerNetDelta(null);

    [0, 1, 2].forEach((seatIdx) => {
      addTimeout(() => {
        setBots((prev) => {
          const currentBot = prev[seatIdx];
          if (!currentBot) return prev;
          const plan = planBotInitialBets(currentBot, historyRef.current, prev);
          const spent = BOARD_SYMBOLS.reduce((sum, s) => sum + plan[s.id], 0);
          if (spent > 0) {
            soundEngine.playCoinPlace();
          }
          const next = prev.map((b, i) =>
            i === seatIdx
              ? {
                  ...b,
                  gold: b.gold - spent,
                  bets: plan,
                  statusText: spent > 0 ? `Đặt ${spent} vàng` : 'Giữ vốn',
                }
              : b,
          );
          botsRef.current = next;
          return next;
        });
      }, 900 + seatIdx * 1150);
    });

    [0, 1, 2].forEach((seatIdx) => {
      const switchTime = 5600 + seatIdx * 2400 + Math.floor(Math.random() * 800);
      addTimeout(() => {
        setBots((prev) => {
          const currentBot = prev[seatIdx];
          if (!currentBot || Math.random() > 0.72) return prev;
          const switchRes = computeBotTacticalSwitch(
            currentBot,
            historyRef.current,
            prev,
          );
          if (!switchRes) return prev;

          if (switchRes.withdrewFrom) {
            soundEngine.playCoinWithdraw();
            window.setTimeout(() => soundEngine.playCoinPlace(), 130);
          } else {
            soundEngine.playCoinPlace();
          }

          const next = prev.map((b, i) =>
            i === seatIdx
              ? {
                  ...b,
                  gold: switchRes.newGold,
                  bets: switchRes.newBets,
                  statusText: switchRes.message,
                }
              : b,
          );
          botsRef.current = next;
          return next;
        });
      }, switchTime);
    });

    let left = 15;
    const countdown = window.setInterval(() => {
      left -= 1;
      setBetTimeLeft(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(countdown);
      }
    }, 1000);
    timersRef.current.push(countdown);

    addTimeout(() => {
      window.clearInterval(countdown);
      setBetTimeLeft(0);
      triggerBotAutoShake();
    }, 15000);
  }, [addTimeout, clearAllTimers, triggerBotAutoShake]);

  useEffect(() => {
    if (mode === 'bot') {
      startBotBettingRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const handleToggleFamilyCell = (id: SymbolId) => {
    if (mode !== 'family') return;
    if (phase === 'opening' || phase === 'revealed') return;
    soundEngine.unlock();
    setSelectedCells((prev) => {
      const nextVal = !prev[id];
      soundEngine.playTing(nextVal);
      return { ...prev, [id]: nextVal };
    });
  };

  const handleFamilyShake = () => {
    if (mode !== 'family') return;
    if (phase === 'opening' || phase === 'revealed') return;
    clearAllTimers();
    soundEngine.unlock();

    const nextDice = rollFairDice();
    setDice(nextDice);
    diceRef.current = nextDice;
    setRollNonce((n) => n + 1);
    setPhase('shaking');
    soundEngine.startShakeSound(2400);

    addTimeout(() => {
      soundEngine.stopShakeSound();
      setPhase('ready_to_open');
    }, 2400);
  };

  const handleKhui = () => {
    if (phase !== 'ready_to_open') return;
    clearAllTimers();
    soundEngine.unlock();
    soundEngine.stopShakeSound();
    soundEngine.playOpenSuspenseAndVictoryOverlay();
    setPhase('opening');

    addTimeout(() => {
      setPhase('revealed');
      const rolled = diceRef.current;

      if (mode === 'bot') {
        const summary = settleBotRound(
          botsRef.current,
          dealerGoldRef.current,
          rolled,
        );
        setBots(summary.updatedBots);
        botsRef.current = summary.updatedBots;
        setDealerGold(summary.newDealerGold);
        dealerGoldRef.current = summary.newDealerGold;
        setDealerNetDelta(summary.dealerNetDelta);
        setHistory((prev) => [
          ...prev,
          { round: roundRef.current, dice: rolled },
        ]);

        if (summary.dealerReplenished) {
          setTableNotice('Hết vốn! Hoàn lại 3.000 vàng để tiếp tục chơi vui.');
        } else {
          setTableNotice(null);
        }

        soundEngine.playRevealFanfare(summary.dealerNetDelta >= 0);
      } else {
        const anyHit = rolled.some((d) => selectedCells[d]);
        soundEngine.playRevealFanfare(anyHit);
      }
    }, 3000);
  };

  const handleNewRound = () => {
    if (phase !== 'revealed') return;
    clearAllTimers();
    setRoundNumber((r) => r + 1);
    setTableNotice(null);

    if (mode === 'family') {
      setSelectedCells(EMPTY_SELECTIONS);
      setPhase('betting');
    } else {
      const activeIds = botsRef.current.map((b) => b.profile.id);
      const replacedNames: string[] = [];

      const nextBots: BotState[] = botsRef.current.map((bot) => {
        if (bot.gold < 10) {
          const newProfile = pickRandomBotProfile(activeIds);
          activeIds.push(newProfile.id);
          replacedNames.push(`${bot.profile.name} → ${newProfile.name}`);
          return {
            seatIndex: bot.seatIndex,
            profile: newProfile,
            gold: 1000,
            bets: createEmptyBets(),
            lastNetDelta: null,
            statusText: 'Vừa vào bàn (1.000)',
          };
        }
        return {
          ...bot,
          bets: createEmptyBets(),
          lastNetDelta: null,
          statusText: 'Đang suy nghĩ...',
        };
      });

      if (replacedNames.length > 0) {
        setTableNotice(`Người mới vào bàn: ${replacedNames.join(', ')}`);
      }

      setBots(nextBots);
      botsRef.current = nextBots;
      startBotBettingRound();
    }
  };

  const handleExit = () => {
    clearAllTimers();
    soundEngine.stopShakeSound();
    onExit();
  };

  const selectedCount = BOARD_SYMBOLS.filter((s) => selectedCells[s.id]).length;
  const familyMatchedCount =
    phase === 'revealed'
      ? dice.filter((d) => selectedCells[d]).length
      : 0;

  return (
    <div className="relative h-dvh w-full overflow-hidden flex flex-col bg-[#E8D5B0] dark:bg-[#160D08] text-[#231914] dark:text-[#F6ECD6] transition-colors duration-200">
      {/* Static Bundled Children Courtyard Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={STATIC_ASSETS.childrenCourtyardImg}
          alt="Các bé nam nữ ngồi xung quanh chiếu hội"
          className="w-full h-full object-cover opacity-45 dark:opacity-45"
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 50% 50%, rgba(30,17,10,0.48) 0%, rgba(16,9,5,0.9) 92%)'
              : 'radial-gradient(circle at 50% 50%, rgba(246,236,214,0.48) 0%, rgba(218,187,134,0.88) 92%)',
          }}
        />
      </div>

      <BambooLeaves count={18} />

      {/* Top Bar: App Name — Trần Cường DEV — Fullscreen / Light-Dark / Audio / Exit */}
      <header className="relative z-20 shrink-0 w-full border-b border-[#231914]/20 dark:border-[#D98A1A]/35 bg-[#F6ECD6]/95 dark:bg-[#231914]/95 text-[#231914] dark:text-[#F6ECD6]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-5 py-1.5 flex items-center justify-between gap-2">
          {/* Left: App Title + Mode */}
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="font-display font-bold text-sm sm:text-lg text-[#B92B27] dark:text-[#FFD24C] whitespace-nowrap">
              Bầu Cua Dân Gian
            </h1>
            <span className="hidden lg:inline text-xs text-[#5C412E] dark:text-[#EBD6AD] whitespace-nowrap">
              · {mode === 'family' ? 'Gia Đình' : `Bot (Ván ${roundNumber})`}
            </span>
          </div>

          {/* Center: Trần Cường DEV + Bot Gold/Timer */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <span className="font-display font-bold text-xs sm:text-sm text-[#5A3306] dark:text-[#F6ECD6] tracking-wide whitespace-nowrap">
              Trần Cường DEV
            </span>

            {mode === 'bot' && (
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] border border-[#D98A1A]/70">
                  <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-mono-num font-bold text-xs text-[#8C530A] dark:text-[#FFD24C]">
                    {dealerGold.toLocaleString('vi-VN')}
                  </span>
                  {dealerNetDelta !== null && (
                    <span
                      className={`font-mono-num text-[10px] font-bold ${
                        dealerNetDelta >= 0
                          ? 'text-[#2D6E2E] dark:text-[#7BE07B]'
                          : 'text-[#B92B27] dark:text-[#FF857A]'
                      }`}
                    >
                      {dealerNetDelta >= 0 ? `+${dealerNetDelta}` : dealerNetDelta}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                  <Clock className="w-3.5 h-3.5 text-[#B92B27] dark:text-[#FFD24C]" />
                  {phase === 'betting' && <span>{betTimeLeft}s</span>}
                  {phase === 'shaking' && <span>Lắc {shakeTimeLeft}s</span>}
                  {phase === 'ready_to_open' && (
                    <span className="text-[#B92B27] dark:text-[#FFD24C]">Khui!</span>
                  )}
                  {phase === 'opening' && (
                    <span className="text-[#B92B27] dark:text-[#FFD24C]">Mở...</span>
                  )}
                  {phase === 'revealed' && (
                    <span className="text-[#2D6E2E] dark:text-[#7BE07B]">Xong</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Controls: Fullscreen next to Light/Dark, Audio, Exit */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] hover:brightness-105 text-[#231914] dark:text-[#F6ECD6] border border-[#231914]/30 dark:border-[#D98A1A]/40 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Phóng toàn màn hình'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5 text-[#B92B27] dark:text-[#FFD24C]" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 text-[#5A3306] dark:text-[#FFD24C]" />
              )}
              <span className="hidden xl:inline">
                {isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] hover:brightness-105 text-[#231914] dark:text-[#F6ECD6] border border-[#231914]/30 dark:border-[#D98A1A]/40 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#FFD24C]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#5A3306]" />
              )}
              <span className="hidden xl:inline">{isDark ? 'Sáng' : 'Tối'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] hover:brightness-105 text-[#231914] dark:text-[#F6ECD6] border border-[#231914]/30 dark:border-[#D98A1A]/40 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#B92B27] dark:text-[#FF857A]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#3A6B35] dark:text-[#7BE07B]" />
              )}
              <span className="hidden xl:inline">{isMuted ? 'Tắt' : 'Nhạc'}</span>
            </button>

            <button
              type="button"
              onClick={handleExit}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#B92B27] hover:bg-[#9E221F] text-[#FFF5E0] border border-[#231914] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Thoát</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Zero-Scroll Play Stage */}
      <main className="relative z-20 flex-1 min-h-0 w-full max-w-7xl mx-auto px-2 sm:px-4 py-1.5 sm:py-2.5 flex flex-col min-[560px]:flex-row gap-2 sm:gap-4 items-stretch">
        {/* LEFT COLUMN: Fixed-height Top Strip + Board + Fixed-height Result Frame (ZERO JUMP) */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-1.5 sm:gap-2">
          {/* Top Strip (Fixed height so board never shifts) */}
          {mode === 'bot' ? (
            <div className="shrink-0 grid grid-cols-3 gap-1.5 sm:gap-2.5">
              {bots.map((bot) => {
                const totalRoundBet = BOARD_SYMBOLS.reduce(
                  (s, sym) => s + bot.bets[sym.id],
                  0,
                );
                return (
                  <div
                    key={bot.seatIndex}
                    className="giay-diep-surface rounded-lg sm:rounded-xl border border-[#231914] dark:border-[#C78F36]/75 px-2 py-1 sm:px-2.5 sm:py-1.5 shadow flex items-center gap-1.5 sm:gap-2 min-w-0"
                  >
                    <BotAvatar
                      profile={bot.profile}
                      className="w-7 h-7 sm:w-9 sm:h-9 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-[11px] sm:text-xs truncate">
                          {bot.profile.name}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-mono-num text-[10px] sm:text-xs font-bold text-[#8C530A] dark:text-[#FFD24C] shrink-0">
                          <GoldCoinIcon className="w-3 h-3" />
                          {bot.gold.toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[11px]">
                        <span className="text-[#5C412E] dark:text-[#D9C29B] truncate">
                          {bot.statusText}
                        </span>
                        {phase === 'revealed' &&
                        bot.lastNetDelta !== null &&
                        bot.lastNetDelta !== 0 ? (
                          <span
                            className={`font-mono-num font-bold shrink-0 ${
                              bot.lastNetDelta > 0
                                ? 'text-[#2D6E2E] dark:text-[#7BE07B]'
                                : 'text-[#B92B27] dark:text-[#FF857A]'
                            }`}
                          >
                            {bot.lastNetDelta > 0
                              ? `+${bot.lastNetDelta}`
                              : bot.lastNetDelta}
                          </span>
                        ) : totalRoundBet > 0 ? (
                          <span className="font-mono-num font-semibold text-[#B92B27] dark:text-[#FF9E8A] shrink-0">
                            {totalRoundBet}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="shrink-0 h-8 sm:h-9 giay-diep-surface rounded-lg sm:rounded-xl border border-[#231914] dark:border-[#C78F36]/75 px-2.5 sm:px-3.5 shadow flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              <div className="font-semibold truncate">
                {phase === 'betting' &&
                  'Chạm vào các ô để đặt cửa (tùy ý 1 đến 6 ô).'}
                {phase === 'shaking' &&
                  'Đang lắc xí ngầu — vẫn đổi ô cược bình thường!'}
                {phase === 'ready_to_open' &&
                  'Xí ngầu đã lắc xong — nhấn Khui để mở hộp!'}
                {phase === 'opening' &&
                  'Đang khui hộp từ từ (3s)...'}
                {phase === 'revealed' &&
                  (familyMatchedCount > 0
                    ? `Chúc mừng! Trúng ${familyMatchedCount} mặt đã chọn.`
                    : 'Đã mở hộp! Nhấn Ván Mới để chơi tiếp.')}
              </div>
              <span className="font-mono-num font-bold text-[#B92B27] dark:text-[#FFD24C] whitespace-nowrap shrink-0">
                Chọn: {selectedCount}/6
              </span>
            </div>
          )}

          {/* 6-Cell Scalloped Folk Board */}
          <div className="flex-1 min-h-0 min-w-0">
            <BoardGrid
              mode={mode}
              phase={phase}
              selectedCells={selectedCells}
              onToggleCell={handleToggleFamilyCell}
              bots={bots}
              revealedDice={dice}
            />
          </div>

          {/* Persistent Fixed-Height Result Frame — rendered from the start so layout NEVER shifts */}
          <div className="shrink-0 h-9 sm:h-11 giay-diep-surface rounded-lg sm:rounded-xl border border-[#231914] dark:border-[#C78F36]/75 px-2.5 sm:px-3.5 shadow flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B92B27] dark:text-[#FFD24C] shrink-0" />
              <span className="font-display font-bold text-xs sm:text-sm whitespace-nowrap">
                Kết quả:
              </span>
              {tableNotice ? (
                <span className="text-[10px] sm:text-xs font-semibold text-[#B92B27] dark:text-[#FFD24C] truncate">
                  {tableNotice}
                </span>
              ) : phase !== 'revealed' ? (
                <span className="text-[10px] sm:text-xs text-[#5C412E] dark:text-[#D9C29B] truncate">
                  {phase === 'opening'
                    ? 'Đang mở hộp...'
                    : phase === 'ready_to_open'
                      ? 'Sẵn sàng khui hộp'
                      : 'Chờ mở hộp'}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {phase === 'revealed'
                ? dice.map((symId, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1 bg-[#FFF8E8] dark:bg-[#311E13] border border-[#231914] dark:border-[#C78F36]/80 rounded px-1.5 py-0.5 shadow-sm"
                    >
                      <div className="w-5 h-5 sm:w-6 sm:h-6">
                        <DongHoSymbolArt symbol={symId} className="w-full h-full" />
                      </div>
                      <span className="font-display font-bold text-[11px] sm:text-xs">
                        {SYMBOL_MAP[symId].name}
                      </span>
                    </div>
                  ))
                : [0, 1, 2].map((slot) => (
                    <div
                      key={slot}
                      className="flex items-center justify-center w-14 sm:w-16 h-6 sm:h-7 bg-[#E7D4AF]/60 dark:bg-[#311E13]/80 border border-dashed border-[#5A3306]/45 dark:border-[#C78F36]/45 rounded text-xs font-bold text-[#6B4A35] dark:text-[#C8AF84]"
                    >
                      ?
                    </div>
                  ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 3D Paper Box & Dice Stage + Vertical Action Buttons */}
        <div className="shrink-0 w-full min-[560px]:w-[35%] min-[560px]:min-w-[215px] min-[560px]:max-w-[380px] min-h-0 flex flex-col gap-1.5 sm:gap-2.5 justify-between">
          <div className="flex-1 min-h-0 rounded-xl sm:rounded-2xl bg-[#381E12]/90 dark:bg-[#22120A]/95 border-2 border-[#C78F36]/80 shadow-xl p-1 sm:p-2 overflow-hidden">
            <div className="w-full h-full rounded-lg sm:rounded-xl bg-gradient-to-b from-[#4F2D1B]/85 to-[#2D180E]/90 border border-[#D98A1A]/35 overflow-hidden">
              <DiceBox3D dice={dice} phase={phase} rollNonce={rollNonce} />
            </div>
          </div>

          <div className="shrink-0 giay-diep-surface rounded-xl sm:rounded-2xl border-2 border-[#231914] dark:border-[#C78F36]/80 p-2 sm:p-3 shadow-xl flex flex-col gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleFamilyShake}
              disabled={
                mode === 'bot' ||
                phase === 'opening' ||
                phase === 'revealed'
              }
              className={[
                'w-full py-1.5 sm:py-2.5 px-3 rounded-lg sm:rounded-xl font-display font-bold text-sm sm:text-base border-2 border-[#231914] transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5',
                mode === 'bot' && phase === 'shaking'
                  ? 'running-light-border bg-[#B92B27] text-[#FFF5E0] shadow-lg'
                  : mode === 'family' &&
                      (phase === 'betting' ||
                        phase === 'shaking' ||
                        phase === 'ready_to_open')
                    ? 'bg-[#B92B27] hover:bg-[#9E221F] active:scale-[0.98] text-[#FFF5E0] shadow-md'
                    : 'bg-[#C9BCA3] dark:bg-[#3A2B20] text-[#6E604E] dark:text-[#9D8871] opacity-75 cursor-not-allowed',
              ].join(' ')}
            >
              <span>
                {mode === 'bot' && phase === 'betting'
                  ? `Chờ Bot cược (${betTimeLeft}s)`
                  : mode === 'bot' && phase === 'shaking'
                    ? `Đang Lắc (${shakeTimeLeft}s)`
                    : 'Lắc Xí Ngầu'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleKhui}
              disabled={phase !== 'ready_to_open'}
              className={[
                'w-full py-1.5 sm:py-2.5 px-3 rounded-lg sm:rounded-xl font-display font-bold text-sm sm:text-base border-2 border-[#231914] transition-all whitespace-nowrap flex items-center justify-center gap-1.5',
                phase === 'ready_to_open'
                  ? 'cta-flash-ready bg-[#D98A1A] hover:bg-[#C27812] active:scale-[0.98] text-[#231914] cursor-pointer'
                  : phase === 'opening'
                    ? 'bg-[#F2C14E] text-[#231914] cursor-wait'
                    : 'bg-[#C9BCA3] dark:bg-[#3A2B20] text-[#6E604E] dark:text-[#9D8871] opacity-70 cursor-not-allowed',
              ].join(' ')}
            >
              <span>{phase === 'opening' ? 'Đang Khui (3s)...' : 'Khui'}</span>
            </button>

            <button
              type="button"
              onClick={handleNewRound}
              disabled={phase !== 'revealed'}
              className={[
                'w-full py-1.5 sm:py-2.5 px-3 rounded-lg sm:rounded-xl font-display font-bold text-sm sm:text-base border-2 border-[#231914] transition-all whitespace-nowrap flex items-center justify-center gap-1.5',
                phase === 'revealed'
                  ? 'bg-[#3A6B35] hover:bg-[#2F592B] active:scale-[0.98] text-[#FFF5E0] cursor-pointer shadow-md'
                  : 'bg-[#C9BCA3] dark:bg-[#3A2B20] text-[#6E604E] dark:text-[#9D8871] opacity-65 cursor-not-allowed',
              ].join(' ')}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ván Mới</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
