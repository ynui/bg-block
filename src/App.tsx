import { useState, useCallback } from 'react';
import { Clock } from './components/Clock';
import { Settings } from './components/Settings';
import { Stats } from './components/Stats';
import { TimeEditModal } from './components/TimeEditModal';
import { ConfirmModal } from './components/ConfirmModal';
import { useClock } from './hooks/useClock';
import { useWakeLock } from './hooks/useWakeLock';
import { useInstallPrompt } from './hooks/useInstallPrompt';

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const {
    state,
    settings,
    stats,
    statsOpen,
    timeEditModal,
    start,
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
  } = useClock();
  const { installState, install: handleInstall } = useInstallPrompt();

  const isPlaying = state.isRunning && !state.isPaused;
  const showControlsWhenPaused = state.isRunning && state.isPaused;

  useWakeLock(isPlaying);

  const handleTap = useCallback(() => {
    if (isPlaying) switchPlayer();
  }, [isPlaying, switchPlayer]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  const confirmEndGame = useCallback(() => {
    reset();
    setEndConfirmOpen(false);
  }, [reset]);

  const editPlayer = timeEditModal.player;
  const editTimeRemaining =
    editPlayer === 1 ? state.player1.timeRemaining : editPlayer === 2 ? state.player2.timeRemaining : 0;
  const editPlayerName =
    editPlayer === 1 ? settings.player1.name : editPlayer === 2 ? settings.player2.name : '';

  return (
    <div className="app">
      <div
        className={`players ${isPlaying ? 'players--tappable' : ''}`}
        onClick={handleTap}
      >
        {([1, 2] as const).map((n) => {
          const clock = n === 1 ? state.player1 : state.player2;
          const config = n === 1 ? settings.player1 : settings.player2;
          return (
            <Clock
              key={n}
              player={clock}
              playerName={config.name}
              isActive={state.activePlayer === n}
              formatTime={formatTime}
              totalTimeTenths={config.totalTimeMinutes * 60 * 10}
              totalDelayTenths={config.delaySeconds * 10}
              showProgressBar={config.showProgressBar}
              isWinner={state.winner === n}
              isGameOver={state.winner !== null}
              isPaused={state.isPaused}
              onClick={state.isPaused ? () => openTimeEditModal(n) : undefined}
            />
          );
        })}
      </div>

      <div className="controls">
        {!state.isRunning ? (
          <>
            <button className="controls__btn" onClick={() => setSettingsOpen(true)}>
              SETTINGS
            </button>
            <button className="controls__btn controls__btn--primary" onClick={start}>
              START
            </button>
          </>
        ) : (
          <>
            {showControlsWhenPaused && (
              <>
                <button
                  className="controls__btn controls__btn--danger"
                  onClick={() => setEndConfirmOpen(true)}
                >
                  END
                </button>
                <button className="controls__btn" onClick={toggleFullscreen}>
                  FULLSCREEN
                </button>
                <button className="controls__btn" onClick={showStats}>
                  STATS
                </button>
              </>
            )}
            <button className="controls__btn" onClick={toggle}>
              {state.isPaused ? 'RESUME' : 'PAUSE'}
            </button>
          </>
        )}
      </div>

      <Settings
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={updateSettings}
        installState={installState}
        onInstall={handleInstall}
      />

      <Stats
        isOpen={statsOpen}
        onClose={hideStats}
        stats={stats}
        settings={settings}
        formatTime={formatTime}
      />

      <TimeEditModal
        isOpen={timeEditModal.isOpen}
        player={editPlayer}
        currentTimeTenths={editTimeRemaining}
        onClose={closeTimeEditModal}
        onSave={updatePlayerTime}
        playerName={editPlayerName}
      />

      <ConfirmModal
        isOpen={endConfirmOpen}
        title="End Game"
        message="End the current game? Both clocks and all stats will be reset."
        confirmLabel="End Game"
        danger
        onConfirm={confirmEndGame}
        onCancel={() => setEndConfirmOpen(false)}
      />
    </div>
  );
}