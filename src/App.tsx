import { useState, useCallback, useEffect, useRef } from 'react';
import { Clock } from './components/Clock';
import { Settings } from './components/Settings';
import { Stats } from './components/Stats';
import { TimeEditModal } from './components/TimeEditModal';
import { useClock } from './hooks/useClock';
import { ConfirmModal } from './components/ConfirmModal';

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const clock = useClock();
  const { state, settings, stats, statsOpen, timeEditModal, start, toggle, switchPlayer, reset, updateSettings, formatTime, showStats, hideStats, openTimeEditModal, closeTimeEditModal, updatePlayerTime } = clock;
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    const requestWakeLock = async () => {
      if ('wakeLock' in navigator && state.isRunning && !state.isPaused) {
        try {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        } catch (err) {
          console.error(`${(err as Error).name}, ${(err as Error).message}`);
        }
      }
    };

    const releaseWakeLock = async () => {
      if (wakeLockRef.current) {
        try {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        } catch (err) {
          console.error(`${(err as Error).name}, ${(err as Error).message}`);
        }
      }
    };

    if (state.isRunning && !state.isPaused) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && state.isRunning && !state.isPaused) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [state.isRunning, state.isPaused]);

  const handleTap = useCallback(() => {
    if (state.isRunning && !state.isPaused) {
      switchPlayer();
    }
  }, [state.isRunning, state.isPaused, switchPlayer]);

  const showControlsWhenPaused = state.isPaused && state.isRunning;
  const isTappable = state.isRunning && !state.isPaused;

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  return (
    <div className="app">
      <div
        className={`players ${isTappable ? 'players--tappable' : ''}`}
        onClick={handleTap}
      >
        <Clock
          player={state.player1}
          playerName={settings.player1.name}
          isActive={state.activePlayer === 1}
          formatTime={formatTime}
          totalTimeTenths={settings.player1.totalTimeMinutes * 60 * 10}
          totalDelayTenths={settings.player1.delaySeconds * 10}
          showProgressBar={settings.player1.showProgressBar}
          isWinner={state.winner === 1}
          isGameOver={state.winner !== null}
          isPaused={state.isPaused}
          onClick={state.isPaused ? () => openTimeEditModal(1) : undefined}
        />
        <Clock
          player={state.player2}
          playerName={settings.player2.name}
          isActive={state.activePlayer === 2}
          formatTime={formatTime}
          totalTimeTenths={settings.player2.totalTimeMinutes * 60 * 10}
          totalDelayTenths={settings.player2.delaySeconds * 10}
          showProgressBar={settings.player2.showProgressBar}
          isWinner={state.winner === 2}
          isGameOver={state.winner !== null}
          isPaused={state.isPaused}
          onClick={state.isPaused ? () => openTimeEditModal(2) : undefined}
        />
      </div>

      <div className="controls">
        {!state.isRunning ? (
          <>
            <button
              className="controls__btn"
              onClick={() => setSettingsOpen(true)}
            >
              SETTINGS
            </button>
            <button className="controls__btn controls__btn--primary" onClick={start}>
              START
            </button>
          </>
        ) : (
          <>
            {showControlsWhenPaused && (
              <button
                className="controls__btn controls__btn--danger"
                onClick={() => setEndConfirmOpen(true)}
              >
                END
              </button>
            )}
            {showControlsWhenPaused && (
              <button
                className="controls__btn"
                onClick={toggleFullscreen}
              >
                FULLSCREEN
              </button>
            )}
            {showControlsWhenPaused && (
              <button
                className="controls__btn"
                onClick={showStats}
              >
                STATS
              </button>
            )}
            <button
              className="controls__btn"
              onClick={toggle}
            >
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
        player={timeEditModal.player}
        currentTimeTenths={timeEditModal.player === 1 ? state.player1.timeRemaining : timeEditModal.player === 2 ? state.player2.timeRemaining : 0}
        onClose={closeTimeEditModal}
        onSave={updatePlayerTime}
        playerName={timeEditModal.player === 1 ? settings.player1.name : timeEditModal.player === 2 ? settings.player2.name : ''}
      />

      <ConfirmModal
        isOpen={endConfirmOpen}
        title="End Game"
        message="End the current game? Both clocks and all stats will be reset."
        confirmLabel="End Game"
        danger
        onConfirm={() => {
          reset();
          setEndConfirmOpen(false);
        }}
        onCancel={() => setEndConfirmOpen(false)}
      />
    </div>
  );
}