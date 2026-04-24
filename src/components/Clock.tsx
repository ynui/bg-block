import type { PlayerClock } from '../types';

interface ClockProps {
  player: PlayerClock;
  playerNumber: 1 | 2;
  isActive: boolean;
  formatTime: (seconds: number) => string;
}

export function Clock({ player, playerNumber, isActive, formatTime }: ClockProps) {
  const showDelay = isActive && player.isInDelay && player.delayRemaining > 0;
  const totalSecs = Math.floor(player.timeRemaining / 10);
  const isLow = totalSecs <= 60 && totalSecs > 30;
  const isCritical = totalSecs <= 30;

  return (
    <div className={`player ${isActive ? 'player--active' : 'player--inactive'}`}>
      <div className="player__name">Player {playerNumber}</div>
      <div className={`player__time ${isCritical ? 'player__time--critical' : isLow ? 'player__time--low' : ''}`}>
        {formatTime(player.timeRemaining)}
      </div>
      <div className={`player__delay ${showDelay ? '' : 'player__delay--hidden'}`}>
        {showDelay ? `${player.delayRemaining}s` : ''}
      </div>
    </div>
  );
}