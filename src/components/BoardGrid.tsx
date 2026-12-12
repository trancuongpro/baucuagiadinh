import React from 'react';
import { STATIC_ASSETS } from '../assets/assets';
import {
  BOARD_SYMBOLS,
  BotState,
  GameMode,
  RoundPhase,
  SymbolId,
} from '../types/game';
import { GoldCoinIcon } from './DongHoArt';

interface BoardGridProps {
  mode: Exclude<GameMode, 'menu'>;
  phase: RoundPhase;
  selectedCells: Record<SymbolId, boolean>;
  onToggleCell: (id: SymbolId) => void;
  bots: BotState[];
  revealedDice: [SymbolId, SymbolId, SymbolId];
}

export const BoardGrid: React.FC<BoardGridProps> = ({
  mode,
  phase,
  selectedCells,
  onToggleCell,
  bots,
  revealedDice,
}) => {
  const isRevealed = phase === 'revealed';
  const canTapFamily =
    mode === 'family' &&
    (phase === 'betting' || phase === 'shaking' || phase === 'ready_to_open');

  return (
    <div className="w-full h-full flex items-center justify-center min-h-0 min-w-0">
      {/* Aspect-locked folk-art mat so the full 3x2 board fits ANY landscape screen without scrolling */}
      <div
        className="relative aspect-[1440/948] max-h-full max-w-full w-auto h-auto rounded-xl sm:rounded-2xl p-1 sm:p-1.5 bg-[#5A2914] border-2 border-[#C78F36] shadow-2xl overflow-hidden"
      >
        <div className="relative w-full h-full rounded-lg sm:rounded-xl overflow-hidden border border-[#231914]">
          {/* Exact reference Đông Hồ scalloped mat */}
          <img
            src={STATIC_ASSETS.boardMatImg}
            alt="Bàn Bầu Cua Tôm Cá dân gian"
            className="w-full h-full object-fill block select-none"
            draggable={false}
          />

          {/* 3x2 Interactive Cell Hit Zones aligned over the 6 scalloped lobes */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 p-[2.2%] gap-[1.2%]">
            {BOARD_SYMBOLS.map((sym) => {
              const isSelected = mode === 'family' && selectedCells[sym.id];
              const matchCount = isRevealed
                ? revealedDice.filter((d) => d === sym.id).length
                : 0;

              const botContributions =
                mode === 'bot'
                  ? bots
                      .filter((b) => b.bets[sym.id] > 0)
                      .map((b) => ({
                        name: b.profile.name,
                        amount: b.bets[sym.id],
                      }))
                  : [];
              const totalCellGold = botContributions.reduce(
                (sum, c) => sum + c.amount,
                0,
              );
              const totalCoins = Math.floor(totalCellGold / 10);
              const visibleCoins = Math.min(totalCoins, 12);

              const interactiveProps = canTapFamily
                ? {
                    role: 'button' as const,
                    tabIndex: 0,
                    onClick: () => onToggleCell(sym.id),
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onToggleCell(sym.id);
                      }
                    },
                  }
                : {};

              const showSelectionEffect = !isRevealed && isSelected;
              const showResultEffect = isRevealed && matchCount > 0;

              return (
                <div
                  key={sym.id}
                  {...interactiveProps}
                  aria-label={sym.name}
                  aria-pressed={mode === 'family' ? isSelected : undefined}
                  className={[
                    'relative rounded-[22px] sm:rounded-[30px] select-none touch-manipulation flex flex-col justify-between p-1.5 sm:p-2 transition-all duration-150',
                    canTapFamily ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default',
                    showSelectionEffect || showResultEffect
                      ? 'running-light-border bg-[#FFF6C8]/30 shadow-[inset_0_0_24px_rgba(255,212,66,0.65),0_0_18px_rgba(255,204,50,0.6)]'
                      : 'bg-transparent',
                  ].join(' ')}
                >
                  {/* Top corner badges */}
                  <div className="flex items-start justify-between gap-1 z-10 pointer-events-none">
                    <span className="px-1.5 py-0.5 rounded bg-[#231914]/75 text-[#F6ECD6] font-display font-bold text-[10px] sm:text-xs leading-tight shadow-sm">
                      {sym.name}
                    </span>

                    <div className="flex items-center gap-1">
                      {mode === 'family' && !isRevealed && isSelected && (
                        <span className="px-1.5 py-0.5 rounded bg-[#B92B27] text-[#FFF5E0] text-[10px] sm:text-[11px] font-bold leading-tight shadow">
                          Đã chọn
                        </span>
                      )}
                      {showResultEffect && (
                        <span className="px-1.5 py-0.5 rounded bg-[#B92B27] text-[#FFD24C] font-mono-num text-[11px] sm:text-xs font-bold leading-tight shadow border border-[#FFD24C]">
                          {mode === 'family' && isSelected ? `Trúng ×${matchCount}` : `×${matchCount}`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom zone: Bot Mode gold coins (1 đồng vàng = 10 điểm) */}
                  {mode === 'bot' && totalCellGold > 0 && (
                    <div className="z-10 pointer-events-none mt-auto">
                      <div className="bg-[#231914]/90 text-[#FFF5E0] rounded-lg px-1.5 py-0.5 sm:px-2 sm:py-1 border border-[#D98A1A]/80 shadow-md">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex flex-wrap items-center gap-0.5">
                            {Array.from({ length: visibleCoins }).map((_, idx) => (
                              <GoldCoinIcon
                                key={idx}
                                className="w-3 h-3 sm:w-3.5 sm:h-3.5 -ml-0.5 first:ml-0"
                              />
                            ))}
                            {totalCoins > 12 && (
                              <span className="text-[9px] sm:text-[10px] font-bold text-[#FFD24C] ml-0.5">
                                +{totalCoins - 12}
                              </span>
                            )}
                          </div>
                          <span className="font-mono-num text-[10px] sm:text-xs font-bold text-[#FFD24C] whitespace-nowrap shrink-0">
                            {totalCellGold}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
