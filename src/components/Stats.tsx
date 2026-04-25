import type { GameStats } from '../types';

interface StatsProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  formatTime: (tenths: number) => string;
}

export function Stats({ isOpen, onClose, stats, formatTime }: StatsProps) {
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
        <div className="modal__body">
          <div className="stats-section">
            <h3>Game</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Total Game Time</span>
                <span className="stat-value">{formatTime(totalGameTime)}</span>
              </div>
            </div>
          </div>

          <div className="stats-section">
            <h3>Player 1</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Total Play Time</span>
                <span className="stat-value">{formatTime(stats.player1.totalPlayTimeTenths)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Total Turns</span>
                <span className="stat-value">{stats.player1.turnCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Avg Turn Duration</span>
                <span className="stat-value">{calcAvgTurn(stats.player1)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Longest Turn</span>
                <span className="stat-value">{formatTime(stats.player1.longestTurnTenths)}</span>
              </div>
            </div>
          </div>

          <div className="stats-section">
            <h3>Player 2</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Total Play Time</span>
                <span className="stat-value">{formatTime(stats.player2.totalPlayTimeTenths)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Total Turns</span>
                <span className="stat-value">{stats.player2.turnCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Avg Turn Duration</span>
                <span className="stat-value">{calcAvgTurn(stats.player2)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Longest Turn</span>
                <span className="stat-value">{formatTime(stats.player2.longestTurnTenths)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}