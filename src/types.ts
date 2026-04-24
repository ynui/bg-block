export interface ClockSettings {
  totalTimeMinutes: number;
  delaySeconds: number;
  theme: 'amber' | 'blue' | 'pink';
}

export interface PlayerClock {
  timeRemaining: number;
  delayRemaining: number;
  isActive: boolean;
  isInDelay: boolean;
}

export interface ClockState {
  player1: PlayerClock;
  player2: PlayerClock;
  activePlayer: 1 | 2;
  isPaused: boolean;
  isRunning: boolean;
  winner: 1 | 2 | null;
}