import React from 'react';
import { Volume2, VolumeX, Users, Bot, Sun, Moon, Maximize2, Minimize2 } from 'lucide-react';
import { STATIC_ASSETS } from '../assets/assets';
import { BambooLeaves } from './BambooLeaves';
import { DongHoSymbolArt, GoldCoinIcon } from './DongHoArt';

interface ModeSelectScreenProps {
  onSelectMode: (mode: 'family' | 'bot') => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({
  onSelectMode,
  isMuted,
  onToggleMute,
  isDark,
  onToggleTheme,
  isFullscreen,
  onToggleFullscreen,
}) => {
  return (
    <div className="relative h-dvh w-full overflow-hidden flex flex-col bg-[#EAD8B1] dark:bg-[#160D08] transition-colors duration-200">
      {/* Static Bundled Tet Banner Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={STATIC_ASSETS.tetBannerImg}
          alt="Tranh dân gian ngày Tết"
          className="w-full h-full object-cover opacity-35 dark:opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 50% 45%, rgba(36,22,14,0.52) 0%, rgba(16,9,5,0.92) 88%)'
              : 'radial-gradient(circle at 50% 45%, rgba(246,236,214,0.55) 0%, rgba(226,198,146,0.9) 88%)',
          }}
        />
      </div>

      {/* Falling Bamboo Leaves */}
      <BambooLeaves count={22} />

      {/* Top Bar: App Name — Trần Cường DEV — Fullscreen / Light-Dark / Audio */}
      <header className="relative z-30 shrink-0 w-full border-b border-[#231914]/20 dark:border-[#D98A1A]/35 bg-[#F6ECD6]/95 dark:bg-[#231914]/95 text-[#231914] dark:text-[#F6ECD6]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-5 py-1.5 flex items-center justify-between gap-2">
          <div className="font-display font-bold text-sm sm:text-lg text-[#B92B27] dark:text-[#FFD24C] whitespace-nowrap">
            Bầu Cua Dân Gian
          </div>

          <div className="font-display font-bold text-xs sm:text-base text-[#5A3306] dark:text-[#F6ECD6] tracking-wide whitespace-nowrap">
            Trần Cường DEV
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] hover:brightness-105 text-[#231914] dark:text-[#F6ECD6] border border-[#231914]/30 dark:border-[#D98A1A]/40 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Phóng toàn màn hình'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5 text-[#B92B27] dark:text-[#FFD24C]" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 text-[#5A3306] dark:text-[#FFD24C]" />
              )}
              <span className="hidden md:inline">
                {isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] hover:brightness-105 text-[#231914] dark:text-[#F6ECD6] border border-[#231914]/30 dark:border-[#D98A1A]/40 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#FFD24C]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#5A3306]" />
              )}
              <span className="hidden md:inline">{isDark ? 'Sáng' : 'Tối'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF8E8] dark:bg-[#3A2416] hover:brightness-105 text-[#231914] dark:text-[#F6ECD6] border border-[#231914]/30 dark:border-[#D98A1A]/40 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#B92B27] dark:text-[#FF857A]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#3A6B35] dark:text-[#7BE07B]" />
              )}
              <span className="hidden md:inline">{isMuted ? 'Tắt' : 'Nhạc'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Zero-Scroll Framed Menu Card */}
      <div className="relative z-20 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4">
        <main className="w-full max-w-4xl max-h-full giay-diep-surface rounded-2xl border-2 sm:border-4 border-[#231914] dark:border-[#C78F36] shadow-[0_20px_50px_rgba(0,0,0,0.55)] p-2 sm:p-4 flex flex-col">
          <div className="rounded-xl border-2 border-[#B92B27] p-2.5 sm:p-5 flex flex-col justify-between gap-2 sm:gap-4 min-h-0">
            <div className="text-center max-w-2xl mx-auto">
              <h1 className="font-display font-bold text-2xl sm:text-4xl lg:text-5xl text-[#231914] dark:text-[#FFD24C] tracking-tight leading-tight text-balance">
                Bầu Cua Tôm Cá
              </h1>

              <p className="mt-1 sm:mt-2 text-xs sm:text-sm lg:text-base text-[#4B3220] dark:text-[#EBD6AD] leading-snug">
                Gia đình bên nhau sum vầy vui chơi nhộn nhịp , chúc mọi người hạnh phúc nhà nhà ấm êm.
              </p>
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:gap-3 max-w-lg w-full mx-auto">
              {(['nai', 'bau', 'ga', 'ca', 'cua', 'tom'] as const).map((id) => (
                <div
                  key={id}
                  className="aspect-square rounded-lg bg-[#F7DBA0] border border-[#231914]/50 dark:border-[#C78F36]/70 p-0.5 sm:p-1 flex items-center justify-center shadow-sm"
                >
                  <DongHoSymbolArt symbol={id} className="w-full h-full" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-2.5 sm:gap-5">
              <button
                type="button"
                onClick={() => onSelectMode('family')}
                className="group text-left rounded-xl bg-[#FFF8E8] dark:bg-[#311E13] hover:brightness-105 border-2 border-[#231914] dark:border-[#C78F36]/80 p-2.5 sm:p-4 shadow-md hover:shadow-xl transition-all duration-150 cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D98A1A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#B92B27] text-[#FFF5E0] border border-[#231914]">
                      <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                    </span>
                    <span className="text-[11px] sm:text-xs font-semibold text-[#3A6B35] dark:text-[#86DC7D]">
                      Không tính tiền · Chạm tự do
                    </span>
                  </div>

                  <h2 className="mt-1.5 sm:mt-2.5 font-display font-bold text-lg sm:text-2xl text-[#231914] dark:text-[#FFD24C] group-hover:text-[#B92B27] dark:group-hover:text-[#FFE38E] transition-colors">
                    Chơi Với Gia Đình
                  </h2>

                  <p className="mt-1 text-[11px] sm:text-sm text-[#5C412E] dark:text-[#E2CCA5] leading-snug line-clamp-2">
                    Chạm chọn tùy ý từ 1 đến 6 ô với hiệu ứng đèn chạy viền và tiếng ting vui tai. Tự do đổi cửa ngay cả khi đang lắc xí ngầu.
                  </p>
                </div>

                <div className="mt-2 sm:mt-3 pt-1.5 border-t border-[#231914]/15 dark:border-[#F6ECD6]/15 flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-xs font-semibold text-[#6B4A35] dark:text-[#C8AF84] truncate">
                    Cảm ứng Android / iOS & Máy tính
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-[#B92B27] text-[#FFF5E0] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0">
                    Vào chơi ngay
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectMode('bot')}
                className="group text-left rounded-xl bg-[#FFF8E8] dark:bg-[#311E13] hover:brightness-105 border-2 border-[#231914] dark:border-[#C78F36]/80 p-2.5 sm:p-4 shadow-md hover:shadow-xl transition-all duration-150 cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D98A1A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#D98A1A] text-[#231914] border border-[#231914]">
                      <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#8C530A] dark:text-[#FFD24C]">
                      <GoldCoinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span>Bạn làm Cái · 3.000 vàng</span>
                    </span>
                  </div>

                  <h2 className="mt-1.5 sm:mt-2.5 font-display font-bold text-lg sm:text-2xl text-[#231914] dark:text-[#FFD24C] group-hover:text-[#B92B27] dark:group-hover:text-[#FFE38E] transition-colors">
                    Chơi Với Bot
                  </h2>

                  <p className="mt-1 text-[11px] sm:text-sm text-[#5C412E] dark:text-[#E2CCA5] leading-snug line-clamp-2">
                    Đấu cùng 3 Bot thông minh từ 50 nhân vật Việt Nam. Bot tự suy luận, thu cược đổi cửa trong 15s trước khi tự động lắc 5s.
                  </p>
                </div>

                <div className="mt-2 sm:mt-3 pt-1.5 border-t border-[#231914]/15 dark:border-[#F6ECD6]/15 flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-xs font-semibold text-[#6B4A35] dark:text-[#C8AF84] truncate">
                    1 đồng vàng = 10 điểm · Hoàn vốn
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-[#231914] dark:bg-[#D98A1A] text-[#FFD24C] dark:text-[#231914] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0">
                    Làm cái ngay
                  </span>
                </div>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
