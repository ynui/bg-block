import { useState, useEffect, useCallback, useRef } from 'react';
import type { ClockSettings, ClockState, PlayerClock, GameStats } from '../types';

const STORAGE_KEY = 'bkclock-settings';

const DEFAULT_SETTINGS: ClockSettings = {
  totalTimeMinutes: 5,
  delaySeconds: 12,
  theme: 'amber',
  showProgressBar: true,
  player1: { totalTimeMinutes: 5, delaySeconds: 12, name: 'Player 1', showProgressBar: true },
  player2: { totalTimeMinutes: 5, delaySeconds: 12, name: 'Player 2', showProgressBar: true },
};

function loadSettings(): ClockSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.player1) {
        parsed.player1 = { totalTimeMinutes: parsed.totalTimeMinutes, delaySeconds: parsed.delaySeconds, name: 'Player 1', showProgressBar: true };
        parsed.player2 = { totalTimeMinutes: parsed.totalTimeMinutes, delaySeconds: parsed.delaySeconds, name: 'Player 2', showProgressBar: true };
      }
      parsed.player1.name = parsed.player1.name || 'Player 1';
      parsed.player2.name = parsed.player2.name || 'Player 2';
      
      // Default to true if setting doesn't exist
      if (parsed.showProgressBar === undefined) parsed.showProgressBar = true;
      if (parsed.player1.showProgressBar === undefined) parsed.player1.showProgressBar = true;
      if (parsed.player2.showProgressBar === undefined) parsed.player2.showProgressBar = true;

      return parsed;
    }
  } catch { /* ignore parse errors */ }
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: ClockSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch { /* ignore storage errors */ }
}

const createInitialClock = (settings: ClockSettings, player: 1 | 2): PlayerClock => ({
  timeRemaining: (player === 1 ? settings.player1.totalTimeMinutes : settings.player2.totalTimeMinutes) * 60 * 10,
  delayRemaining: (player === 1 ? settings.player1.delaySeconds : settings.player2.delaySeconds) * 10,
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

const createInitialStats = (): GameStats => ({
  totalGameTimeTenths: 0,
  player1: { totalPlayTimeTenths: 0, turnCount: 0, longestTurnTenths: 0, totalTurnTenths: 0 },
  player2: { totalPlayTimeTenths: 0, turnCount: 0, longestTurnTenths: 0, totalTurnTenths: 0 },
});

export function useClock() {
  const [settings, setSettings] = useState<ClockSettings>(() => loadSettings());
  const [state, setState] = useState<ClockState>(() => createInitialState(loadSettings()));
  const [stats, setStats] = useState<GameStats>(createInitialStats);
  const [statsOpen, setStatsOpen] = useState(false);
  const [timeEditModal, setTimeEditModal] = useState<{ isOpen: boolean; player: 1 | 2 | null }>({ isOpen: false, player: null });
  const intervalRef = useRef<number | null>(null);
  const currentTurnTicksRef = useRef(0);
  const activePlayerRef = useRef<1 | 2>(1);
  const turnEndRecordedRef = useRef(false);

  const tick = useCallback(() => {
    setState((prev: ClockState) => {
      const activeKey = prev.activePlayer === 1 ? 'player1' : 'player2';
      const activeClock = prev[activeKey];

      if (prev.isPaused || !prev.isRunning) return prev;

      let newTimeRemaining: number;
      let updatedDelayRemaining: number | undefined;
      let updatedIsInDelay: boolean | undefined;

      if (activeClock.isInDelay) {
        newTimeRemaining = activeClock.timeRemaining;
        updatedDelayRemaining = Math.max(0, activeClock.delayRemaining - 1);
        if (updatedDelayRemaining === 0) {
          updatedIsInDelay = false;
        }
      } else {
        newTimeRemaining = Math.max(0, activeClock.timeRemaining - 1);
        updatedDelayRemaining = activeClock.delayRemaining;
        updatedIsInDelay = false;
      }

      if (newTimeRemaining === 0) {
        const winner = prev.activePlayer === 1 ? 2 : 1;
        const turnDuration = currentTurnTicksRef.current;

        if (turnDuration > 0 && !turnEndRecordedRef.current) {
          turnEndRecordedRef.current = true;
          const finishTurn = (currentStats: GameStats) => {
            const playerStats = currentStats[activeKey];
            return {
              ...currentStats,
              [activeKey]: {
                ...playerStats,
                turnCount: playerStats.turnCount + 1,
                totalTurnTenths: playerStats.totalTurnTenths + turnDuration,
                longestTurnTenths: Math.max(playerStats.longestTurnTenths, turnDuration),
              },
            };
          };
          setStats(finishTurn);
        }

        activePlayerRef.current = winner;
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

const updateStatsIncrement = (currentStats: GameStats) => {
        const playerKey = prev.activePlayer === 1 ? 'player1' : 'player2';
        return {
          ...currentStats,
          [playerKey]: {
            ...currentStats[playerKey],
            totalPlayTimeTenths: currentStats[playerKey].totalPlayTimeTenths + 1,
          },
        };
      };
      currentTurnTicksRef.current += 1;
      setStats(updateStatsIncrement);

      return {
        ...prev,
        [activeKey]: {
          ...activeClock,
          timeRemaining: newTimeRemaining,
          delayRemaining: updatedDelayRemaining ?? activeClock.delayRemaining,
          isInDelay: updatedIsInDelay ?? activeClock.isInDelay,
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
    setState((prev: ClockState) => {
      if (prev.isRunning) return prev;
      const activeKey = prev.activePlayer === 1 ? 'player1' : 'player2';
      const delayToUse = (prev.activePlayer === 1 ? settings.player1.delaySeconds : settings.player2.delaySeconds) * 10;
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
    setState((prev: ClockState) => {
      if (!prev.isRunning || prev.isPaused) return prev;
      const currentPlayer = prev.activePlayer;
      const newActivePlayer = prev.activePlayer === 1 ? 2 : 1;
      const newActiveKey = newActivePlayer === 1 ? 'player1' : 'player2';
      const delayToUse = (newActivePlayer === 1 ? settings.player1.delaySeconds : settings.player2.delaySeconds) * 10;
      const turnDuration = currentTurnTicksRef.current;

if (turnDuration > 0 && !turnEndRecordedRef.current) {
        const playerKey = currentPlayer === 1 ? 'player1' : 'player2';
        turnEndRecordedRef.current = true;
        setStats((currentStats: GameStats) => {
          const playerStats = currentStats[playerKey];
          return {
            ...currentStats,
            [playerKey]: {
              ...playerStats,
              turnCount: playerStats.turnCount + 1,
              totalTurnTenths: playerStats.totalTurnTenths + turnDuration,
              longestTurnTenths: Math.max(playerStats.longestTurnTenths, turnDuration),
            },
          };
        });
      }

      currentTurnTicksRef.current = 0;
      activePlayerRef.current = newActivePlayer;
      turnEndRecordedRef.current = false;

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
    currentTurnTicksRef.current = 0;
    turnEndRecordedRef.current = false;
    setState(createInitialState(settings));
    setStats(createInitialStats());
  }, [settings]);

  const updateSettings = useCallback((newSettings: ClockSettings) => {
    saveSettings(newSettings);
    setSettings(newSettings);
    setState(createInitialState(newSettings));
    setStats(createInitialStats());
  }, []);

  const showStats = useCallback(() => {
    setStatsOpen(true);
  }, []);

  const hideStats = useCallback(() => {
    setStatsOpen(false);
  }, []);

  const openTimeEditModal = useCallback((player: 1 | 2) => {
    setTimeEditModal({ isOpen: true, player });
  }, []);

  const closeTimeEditModal = useCallback(() => {
    setTimeEditModal({ isOpen: false, player: null });
  }, []);

  const updatePlayerTime = useCallback((player: 1 | 2, newTimeMinutes: number) => {
    setState((prev: ClockState) => {
      const playerKey = player === 1 ? 'player1' : 'player2';
      return {
        ...prev,
        [playerKey]: {
          ...prev[playerKey],
          timeRemaining: newTimeMinutes * 60 * 10, // Convert minutes to tenths of seconds
        },
      };
    });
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
    stats,
    statsOpen,
    timeEditModal,
    start,
    pause,
    toggle,
    switchPlayer,
    reset,
    updateSettings,
    formatTime,
    showStats,
    hideStats,
    openTimeEditModal,
    closeTimeEditModal,
    updatePlayerTime,
  };
}