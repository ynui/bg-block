import type { GameStats, ClockSettings } from '../types';

interface StatsProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  settings: ClockSettings;
  formatTime: (tenths: number) => string;
}

export function Stats({ isOpen, onClose, stats, settings, formatTime }: StatsProps) {
  if (!isOpen) return null;

  const calcAvgTurn = (playerStats: typeof stats.player1): string => {
    if (playerStats.turnCount === 0) return '-';
    const avg = playerStats.totalTurnTenths / playerStats.turnCount;
    return formatTime(Math.round(avg));
  };

  const totalGameTime = stats.player1.totalPlayTimeTenths + stats.player2.totalPlayTimeTenths;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Stats</h2>
          <div className="modal__actions">
            <button className="modal__close" onClick={onClose}>
              ×
            </button>
          </div>
        </div>
        <div className="modal__body stats-body">
          <div className="stats-summary">
            <span className="stats-summary__label">Total Game</span>
            <span className="stats-summary__value">{formatTime(totalGameTime)}</span>
          </div>

          <div className="stats-player">
            <div className="stats-player__header">{settings.player1.name}</div>
            <div className="stats-player__row">
              <span>Play time</span>
              <span>{formatTime(stats.player1.totalPlayTimeTenths)}</span>
            </div>
            <div className="stats-player__row">
              <span>Turns</span>
              <span>{stats.player1.turnCount}</span>
            </div>
            <div className="stats-player__row">
              <span>Avg turn</span>
              <span>{calcAvgTurn(stats.player1)}</span>
            </div>
            <div className="stats-player__row">
              <span>Longest</span>
              <span>{formatTime(stats.player1.longestTurnTenths)}</span>
            </div>
          </div>

          <div className="stats-player">
            <div className="stats-player__header">{settings.player2.name}</div>
            <div className="stats-player__row">
              <span>Play time</span>
              <span>{formatTime(stats.player2.totalPlayTimeTenths)}</span>
            </div>
            <div className="stats-player__row">
              <span>Turns</span>
              <span>{stats.player2.turnCount}</span>
            </div>
            <div className="stats-player__row">
              <span>Avg turn</span>
              <span>{calcAvgTurn(stats.player2)}</span>
            </div>
            <div className="stats-player__row">
              <span>Longest</span>
              <span>{formatTime(stats.player2.longestTurnTenths)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}