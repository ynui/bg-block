export interface ClockSettings {
  totalTimeMinutes: number;
  delaySeconds: number;
  theme: 'amber' | 'blue' | 'pink';
  showProgressBar: boolean;
  player1: { 
    totalTimeMinutes: number; 
    delaySeconds: number; 
    name: string;
    showProgressBar: boolean;
  };
  player2: { 
    totalTimeMinutes: number; 
    delaySeconds: number; 
    name: string;
    showProgressBar: boolean;
  };
}

export interface PlayerClock {
  timeRemaining: number; // Tenths of a second
  delayRemaining: number; // Tenths of a second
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

export interface PlayerStats {
  totalPlayTimeTenths: number;
  turnCount: number;
  longestTurnTenths: number;
  totalTurnTenths: number;
}

export interface GameStats {
  totalGameTimeTenths: number;
  player1: PlayerStats;
  player2: PlayerStats;
}