import { useCallback, useEffect, useRef, useState } from 'react';
import { GameMode } from './types/game';
import { soundEngine } from './utils/soundEngine';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { GameTable } from './components/GameTable';

interface FullscreenDoc extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElem extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export default function App() {
  const [mode, setMode] = useState<GameMode>('menu');
  const [isMuted, setIsMuted] = useState(false);
  // Dark mode is the default
  const [isDark, setIsDark] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const userExitedFsRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const tryEnterFullscreen = useCallback(async () => {
    const doc = document as FullscreenDoc;
    const el = document.documentElement as FullscreenElem;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) return;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
      // Best-effort landscape orientation lock on mobile browsers that support it
      const orientation = screen.orientation as
        | (ScreenOrientation & { lock?: (o: string) => Promise<void> })
        | undefined;
      if (orientation?.lock) {
        await orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // Browser requires user gesture or does not support Fullscreen API
    }
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const doc = document as FullscreenDoc;
    const isCurrentlyFs = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
    try {
      if (isCurrentlyFs) {
        userExitedFsRef.current = true;
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else {
        userExitedFsRef.current = false;
        await tryEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen toggle errors on restricted contexts
    }
  }, [tryEnterFullscreen]);

  // Sync fullscreen state with browser events
  useEffect(() => {
    const doc = document as FullscreenDoc;
    const syncFs = () => {
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('webkitfullscreenchange', syncFs);
    };
  }, []);

  // Auto-play background music & attempt fullscreen immediately on app entry,
  // with seamless first-gesture fallback if browser blocks unprompted autoplay/fullscreen
  useEffect(() => {
    soundEngine.tryAutoPlayBg();
    void tryEnterFullscreen();

    const handleFirstGesture = () => {
      soundEngine.unlockAndPlayBg();
      if (!userExitedFsRef.current) {
        void tryEnterFullscreen();
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [tryEnterFullscreen]);

  const handleSelectMode = (nextMode: 'family' | 'bot') => {
    soundEngine.unlockAndPlayBg();
    if (!userExitedFsRef.current) {
      void tryEnterFullscreen();
    }
    setMode(nextMode);
  };

  const handleToggleMute = () => {
    soundEngine.unlockAndPlayBg();
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  if (mode === 'menu') {
    return (
      <ModeSelectScreen
        onSelectMode={handleSelectMode}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />
    );
  }

  return (
    <GameTable
      mode={mode}
      onExit={() => setMode('menu')}
      isMuted={isMuted}
      onToggleMute={handleToggleMute}
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
      isFullscreen={isFullscreen}
      onToggleFullscreen={handleToggleFullscreen}
    />
  );
}
