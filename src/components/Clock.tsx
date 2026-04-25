import type { PlayerClock } from '../types';

interface ClockProps {
  player: PlayerClock;
  playerName: string;
  isActive: boolean;
  formatTime: (seconds: number) => string;
  totalTimeTenths: number;
  totalDelayTenths: number;
  showProgressBar: boolean;
  isWinner?: boolean;
  isGameOver?: boolean;
  isPaused?: boolean;
  onClick?: () => void;
}

export function Clock({ 
  player, 
  playerName, 
  isActive, 
  formatTime, 
  totalTimeTenths,
  totalDelayTenths,
  showProgressBar,
  isWinner, 
  isGameOver,
  isPaused,
  onClick
}: ClockProps) {
  const showDelay = isActive && player.isInDelay && player.delayRemaining > 0;
  const totalSecs = Math.floor(player.timeRemaining / 10);
  const isLow = totalSecs <= 60 && totalSecs > 30;
  const isCritical = totalSecs <= 30;

  const delayProgress = totalDelayTenths > 0 ? (player.delayRemaining / totalDelayTenths) * 100 : 0;
  const timeProgress = totalTimeTenths > 0 ? (player.timeRemaining / totalTimeTenths) * 100 : 0;

  return (
    <div 
      className={`player ${isActive ? 'player--active' : 'player--inactive'} ${isWinner ? 'player--winner' : ''} ${isPaused && onClick ? 'player--clickable' : ''}`}
      onClick={isPaused && onClick ? onClick : undefined}
    >
      <div className="player__name">
        {isGameOver && isWinner ? 'WINNER!' : isGameOver && !isWinner ? 'TIME\'S UP' : playerName}
      </div>

      <div className={`player__time ${isCritical ? 'player__time--critical' : isLow ? 'player__time--low' : ''}`}>
        {isGameOver ? (isWinner ? formatTime(player.timeRemaining) : '0.0') : formatTime(player.timeRemaining)}
      </div>
      <div className={`player__delay ${showDelay ? '' : 'player__delay--hidden'}`}>
        {showDelay ? `${Math.ceil(player.delayRemaining / 10)}s` : ''}
      </div>

      {showProgressBar && (
        <div className="player__progress-container">
          {isActive && !isGameOver && (
            <div className={`player__progress-bar ${player.isInDelay ? 'player__progress-bar--delay' : 'player__progress-bar--time'}`}>
              <div 
                className="player__progress-fill" 
                style={{ width: `${player.isInDelay ? delayProgress : timeProgress}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}