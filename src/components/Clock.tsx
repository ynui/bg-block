import type { PlayerClock } from '../types';

interface ClockProps {
  player: PlayerClock;
  playerNumber: 1 | 2;
  isActive: boolean;
  formatTime: (seconds: number) => string;
}

export function Clock({ player, playerNumber, isActive, formatTime }: ClockProps) {
  const showDelay = isActive && player.isInDelay && player.delayRemaining > 0;

  return (
    <div className={`player ${isActive ? 'player--active' : 'player--inactive'}`}>
      <div className="player__name">Player {playerNumber}</div>
      <div className="player__time">{formatTime(player.timeRemaining)}</div>
      <div className={`player__delay ${showDelay ? '' : 'player__delay--hidden'}`}>
        {showDelay ? `${player.delayRemaining}s` : ''}
      </div>
    </div>
  );
}