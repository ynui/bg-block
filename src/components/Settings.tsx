import { useState, useEffect, useCallback } from 'react';
import type { ClockSettings } from '../types';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ClockSettings;
  onSave: (settings: ClockSettings) => void;
}

const DEFAULT_SETTINGS: ClockSettings = {
  totalTimeMinutes: 5,
  delaySeconds: 12,
  theme: 'amber',
  player1: { totalTimeMinutes: 5, delaySeconds: 12 },
  player2: { totalTimeMinutes: 5, delaySeconds: 12 },
};

const MIN_DELAY = 0;
const MAX_DELAY = 30;
const THEMES: { value: ClockSettings['theme']; label: string; color: string }[] = [
  { value: 'amber', label: 'Amber', color: '#f59e0b' },
  { value: 'blue', label: 'Blue', color: '#3b82f6' },
  { value: 'pink', label: 'Pink', color: '#ec4899' },
];

export function Settings({ isOpen, onClose, settings, onSave }: SettingsProps) {
  const [advanced, setAdvanced] = useState(false);
  const [totalMinutes, setTotalMinutes] = useState(settings.player1.totalTimeMinutes);
  const [delaySeconds, setDelaySeconds] = useState(settings.player1.delaySeconds);
  const [p1Time, setP1Time] = useState(settings.player1.totalTimeMinutes);
  const [p1Delay, setP1Delay] = useState(settings.player1.delaySeconds);
  const [p2Time, setP2Time] = useState(settings.player2.totalTimeMinutes);
  const [p2Delay, setP2Delay] = useState(settings.player2.delaySeconds);
  const [theme, setTheme] = useState<ClockSettings['theme']>(settings.theme);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === 'f' || e.key === 'F') {
          toggleFullscreen();
        }
      };
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    }
  }, [isOpen, toggleFullscreen]);

  useEffect(() => {
    if (isOpen) {
      setTotalMinutes(settings.player1.totalTimeMinutes);
      setDelaySeconds(settings.player1.delaySeconds);
      setP1Time(settings.player1.totalTimeMinutes);
      setP1Delay(settings.player1.delaySeconds);
      setP2Time(settings.player2.totalTimeMinutes);
      setP2Delay(settings.player2.delaySeconds);
      setTheme(settings.theme);
      document.documentElement.setAttribute('data-theme', settings.theme);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const formatTotalTime = (mins: number): string => {
    const m = Math.floor(mins);
    const s = Math.round((mins - m) * 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSave = () => {
    const newSettings: ClockSettings = advanced
      ? {
          totalTimeMinutes: p1Time,
          delaySeconds: p1Delay,
          theme,
          player1: { totalTimeMinutes: p1Time, delaySeconds: p1Delay },
          player2: { totalTimeMinutes: p2Time, delaySeconds: p2Delay },
        }
      : {
          totalTimeMinutes: totalMinutes,
          delaySeconds: delaySeconds,
          theme,
          player1: { totalTimeMinutes: totalMinutes, delaySeconds: delaySeconds },
          player2: { totalTimeMinutes: totalMinutes, delaySeconds: delaySeconds },
        };
    onSave(newSettings);
    document.documentElement.setAttribute('data-theme', theme);
    onClose();
  };

  const handleReset = () => {
    setTotalMinutes(DEFAULT_SETTINGS.player1.totalTimeMinutes);
    setDelaySeconds(DEFAULT_SETTINGS.player1.delaySeconds);
    setP1Time(DEFAULT_SETTINGS.player1.totalTimeMinutes);
    setP1Delay(DEFAULT_SETTINGS.player1.delaySeconds);
    setP2Time(DEFAULT_SETTINGS.player2.totalTimeMinutes);
    setP2Delay(DEFAULT_SETTINGS.player2.delaySeconds);
    setTheme(DEFAULT_SETTINGS.theme);
    document.documentElement.setAttribute('data-theme', DEFAULT_SETTINGS.theme);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Settings</h2>
          <div className="modal__actions">
            <button className="modal__fullscreen" onClick={toggleFullscreen} title="Fullscreen (F)">
              ⛶
            </button>
            <button className="modal__close" onClick={onClose}>
              ×
            </button>
          </div>
        </div>
        <div className="modal__body">
          <div className="mode-toggle">
            <button
              type="button"
              className={`mode-btn ${!advanced ? 'mode-btn--active' : ''}`}
              onClick={() => setAdvanced(false)}
            >
              Basic
            </button>
            <button
              type="button"
              className={`mode-btn ${advanced ? 'mode-btn--active' : ''}`}
              onClick={() => setAdvanced(true)}
            >
              Advanced
            </button>
          </div>

          {!advanced ? (
            <>
              <div className="form-group">
                <label>Total Time</label>
                <div className="input-row">
                  <input
                    type="range"
                    min="1"
                    max="30"
                    step="1"
                    value={Math.floor(totalMinutes)}
                    onChange={(e) => setTotalMinutes(Number(e.target.value))}
                    className="input-range"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatTotalTime(totalMinutes)}
                    onChange={(e) => {
                      const parts = e.target.value.split(':');
                      if (parts.length === 2) {
                        const m = parseInt(parts[0], 10) || 0;
                        const s = parseInt(parts[1], 10) || 0;
                        setTotalMinutes(m + s / 60);
                      }
                    }}
                    className="time-input"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Delay (seconds)</label>
                <div className="input-row">
                  <input
                    type="range"
                    min={MIN_DELAY}
                    max={MAX_DELAY}
                    value={delaySeconds}
                    onChange={(e) => setDelaySeconds(Number(e.target.value))}
                    className="input-range"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={delaySeconds}
                    onChange={(e) => setDelaySeconds(Number(e.target.value))}
                    className="time-input"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="players-settings">
              <div className="player-settings">
                <h3>Player 1</h3>
                <div className="form-group">
                  <label>Total Time</label>
                  <div className="input-row">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatTotalTime(p1Time)}
                      onChange={(e) => {
                        const parts = e.target.value.split(':');
                        if (parts.length === 2) {
                          setP1Time(parseInt(parts[0], 10) + (parseInt(parts[1], 10) || 0) / 60);
                        }
                      }}
                      className="time-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Delay</label>
                  <div className="input-row">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={p1Delay}
                      onChange={(e) => setP1Delay(Number(e.target.value))}
                      className="time-input"
                    />
                  </div>
                </div>
              </div>
              <div className="player-settings">
                <h3>Player 2</h3>
                <div className="form-group">
                  <label>Total Time</label>
                  <div className="input-row">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatTotalTime(p2Time)}
                      onChange={(e) => {
                        const parts = e.target.value.split(':');
                        if (parts.length === 2) {
                          setP2Time(parseInt(parts[0], 10) + (parseInt(parts[1], 10) || 0) / 60);
                        }
                      }}
                      className="time-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Delay</label>
                  <div className="input-row">
                    <input
                      type="number"
                    inputMode="numeric"
value={p2Delay}
                      onChange={(e) => setP2Delay(Number(e.target.value))}
                      className="time-input"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Theme</label>
            <div className="theme-row">
              {THEMES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`theme-btn ${theme === t.value ? 'theme-btn--active' : ''}`}
                  style={{ backgroundColor: t.color }}
                  onClick={() => {
                    setTheme(t.value);
                    document.documentElement.setAttribute('data-theme', t.value);
                  }}
                  title={t.label}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="modal__footer">
          <button className="btn btn--secondary" onClick={handleReset}>
            Reset Defaults
          </button>
          <button className="btn btn--primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}