import { useState, useEffect, useCallback, useRef } from 'react';
import type { ClockSettings, ClockState, PlayerClock } from '../types';

const STORAGE_KEY = 'bkclock-settings';

const DEFAULT_SETTINGS: ClockSettings = {
  totalTimeMinutes: 5,
  delaySeconds: 12,
  theme: 'amber',
  player1: { totalTimeMinutes: 5, delaySeconds: 12 },
  player2: { totalTimeMinutes: 5, delaySeconds: 12 },
};

function loadSettings(): ClockSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.player1) {
        parsed.player1 = { totalTimeMinutes: parsed.totalTimeMinutes, delaySeconds: parsed.delaySeconds };
        parsed.player2 = { totalTimeMinutes: parsed.totalTimeMinutes, delaySeconds: parsed.delaySeconds };
      }
      return parsed;
    }
  } catch {}
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: ClockSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

const createInitialClock = (settings: ClockSettings, player: 1 | 2): PlayerClock => ({
  timeRemaining: (player === 1 ? settings.player1.totalTimeMinutes : settings.player2.totalTimeMinutes) * 60 * 10,
  delayRemaining: player === 1 ? settings.player1.delaySeconds : settings.player2.delaySeconds,
  isActive: false,
  isInDelay: false,
});

const createInitialState = (settings: ClockSettings): ClockState => ({
  player1: createInitialClock(settings, 1),
  player2: createInitialClock(settings, 2),
  activePlayer: 1,
  isPaused: true,
  isRunning: false,
  winner: null,
});

let tickCount = 0;

export function useClock() {
  const [settings, setSettings] = useState<ClockSettings>(() => loadSettings());
  const [state, setState] = useState<ClockState>(() => createInitialState(loadSettings()));
  const intervalRef = useRef<number | null>(null);

  const tick = useCallback(() => {
    tickCount++;
    const shouldDecrementDelay = tickCount % 10 === 0;

    setState((prev: ClockState) => {
      const activeKey = prev.activePlayer === 1 ? 'player1' : 'player2';
      const activeClock = prev[activeKey];

      if (prev.isPaused || !prev.isRunning) return prev;

      let newTimeRemaining = activeClock.timeRemaining;
      let newDelayRemaining = activeClock.delayRemaining;
      let newIsInDelay = activeClock.isInDelay;

      if (activeClock.isInDelay) {
        if (shouldDecrementDelay) {
          newDelayRemaining = Math.max(0, activeClock.delayRemaining - 1);
          if (newDelayRemaining === 0) {
            newIsInDelay = false;
          }
        }
      } else {
        newTimeRemaining = Math.max(0, activeClock.timeRemaining - 1);
      }

      if (newTimeRemaining === 0) {
        const winner = prev.activePlayer === 1 ? 2 : 1;
        return {
          ...prev,
          [activeKey]: {
            ...activeClock,
            timeRemaining: 0,
            delayRemaining: 0,
            isInDelay: false,
          },
          isPaused: true,
          winner,
        };
      }

      return {
        ...prev,
        [activeKey]: {
          ...activeClock,
          timeRemaining: newTimeRemaining,
          delayRemaining: activeClock.isInDelay ? newDelayRemaining : activeClock.delayRemaining,
          isInDelay: newIsInDelay,
        },
      };
    });
  }, []);

  useEffect(() => {
    intervalRef.current = window.setInterval(tick, 100);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [tick]);

  const start = useCallback(() => {
    tickCount = 0;
    setState((prev: ClockState) => {
      if (prev.isRunning) return prev;
      const activeKey = prev.activePlayer === 1 ? 'player1' : 'player2';
      const delayToUse = prev.activePlayer === 1 ? settings.player1.delaySeconds : settings.player2.delaySeconds;
      return {
        ...prev,
        isPaused: false,
        isRunning: true,
        [activeKey]: {
          ...prev[activeKey],
          isInDelay: true,
          delayRemaining: delayToUse,
        },
      };
    });
  }, [settings.player1.delaySeconds, settings.player2.delaySeconds]);

  const pause = useCallback(() => {
    setState((prev: ClockState) => ({ ...prev, isPaused: true }));
  }, []);

  const toggle = useCallback(() => {
    setState((prev: ClockState) => {
      if (!prev.isRunning) return prev;
      return { ...prev, isPaused: !prev.isPaused };
    });
  }, []);

  const switchPlayer = useCallback(() => {
    tickCount = 0;
    setState((prev: ClockState) => {
      if (!prev.isRunning || prev.isPaused) return prev;
      const newActivePlayer = prev.activePlayer === 1 ? 2 : 1;
      const newActiveKey = newActivePlayer === 1 ? 'player1' : 'player2';
      const delayToUse = newActivePlayer === 1 ? settings.player1.delaySeconds : settings.player2.delaySeconds;
      return {
        ...prev,
        activePlayer: newActivePlayer,
        [newActiveKey]: {
          ...prev[newActiveKey],
          isInDelay: true,
          delayRemaining: delayToUse,
        },
      };
    });
  }, [settings.player1.delaySeconds, settings.player2.delaySeconds]);

  const reset = useCallback(() => {
    tickCount = 0;
    setState(createInitialState(settings));
  }, [settings]);

  const updateSettings = useCallback((newSettings: ClockSettings) => {
    saveSettings(newSettings);
    setSettings(newSettings);
    setState((_prev: ClockState) => ({
      ...createInitialState(newSettings),
    }));
  }, []);

  const formatTime = (tenths: number): string => {
    const secs = tenths / 10;
    if (secs < 60) {
      return secs.toFixed(1);
    }
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${Math.floor(s).toString().padStart(2, '0')}`;
  };

  return {
    state,
    settings,
    start,
    pause,
    toggle,
    switchPlayer,
    reset,
    updateSettings,
    formatTime,
  };
}