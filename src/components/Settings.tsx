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
  showProgressBar: true,
  player1: { totalTimeMinutes: 5, delaySeconds: 12, name: 'Player 1', showProgressBar: true },
  player2: { totalTimeMinutes: 5, delaySeconds: 12, name: 'Player 2', showProgressBar: true },
};

const PRESETS: { label: string; time: number; delay: number }[] = [
  { label: 'Blitz', time: 2, delay: 5 },
  { label: 'Standard', time: 5, delay: 12 },
  { label: 'Long', time: 10, delay: 15 },
];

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
  const [showProgress, setShowProgress] = useState(settings.showProgressBar);
  const [p1Time, setP1Time] = useState(settings.player1.totalTimeMinutes);
  const [p1Delay, setP1Delay] = useState(settings.player1.delaySeconds);
  const [p1ShowProgress, setP1ShowProgress] = useState(settings.player1.showProgressBar);
  const [p2Time, setP2Time] = useState(settings.player2.totalTimeMinutes);
  const [p2Delay, setP2Delay] = useState(settings.player2.delaySeconds);
  const [p2ShowProgress, setP2ShowProgress] = useState(settings.player2.showProgressBar);
  const [p1Name, setP1Name] = useState(settings.player1.name);
  const [p2Name, setP2Name] = useState(settings.player2.name);
  const [theme, setTheme] = useState<ClockSettings['theme']>(settings.theme);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  // Reset form state each time modal opens
  useEffect(() => {
    if (isOpen) {
      setTotalMinutes(settings.player1.totalTimeMinutes);
      setDelaySeconds(settings.player1.delaySeconds);
      setShowProgress(settings.showProgressBar);
      setP1Time(settings.player1.totalTimeMinutes);
      setP1Delay(settings.player1.delaySeconds);
      setP1ShowProgress(settings.player1.showProgressBar);
      setP2Time(settings.player2.totalTimeMinutes);
      setP2Delay(settings.player2.delaySeconds);
      setP2ShowProgress(settings.player2.showProgressBar);
      setP1Name(settings.player1.name);
      setP2Name(settings.player2.name);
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
          showProgressBar: p1ShowProgress || p2ShowProgress,
          player1: { totalTimeMinutes: p1Time, delaySeconds: p1Delay, name: p1Name || 'Player 1', showProgressBar: p1ShowProgress },
          player2: { totalTimeMinutes: p2Time, delaySeconds: p2Delay, name: p2Name || 'Player 2', showProgressBar: p2ShowProgress },
        }
      : {
          totalTimeMinutes: totalMinutes,
          delaySeconds: delaySeconds,
          theme,
          showProgressBar: showProgress,
          player1: { totalTimeMinutes: totalMinutes, delaySeconds: delaySeconds, name: p1Name || 'Player 1', showProgressBar: showProgress },
          player2: { totalTimeMinutes: totalMinutes, delaySeconds: delaySeconds, name: p2Name || 'Player 2', showProgressBar: showProgress },
        };
    onSave(newSettings);
    document.documentElement.setAttribute('data-theme', theme);
    onClose();
  };

  const handleReset = () => {
    setTotalMinutes(DEFAULT_SETTINGS.player1.totalTimeMinutes);
    setDelaySeconds(DEFAULT_SETTINGS.player1.delaySeconds);
    setShowProgress(DEFAULT_SETTINGS.showProgressBar);
    setP1Time(DEFAULT_SETTINGS.player1.totalTimeMinutes);
    setP1Delay(DEFAULT_SETTINGS.player1.delaySeconds);
    setP1ShowProgress(DEFAULT_SETTINGS.player1.showProgressBar);
    setP2Time(DEFAULT_SETTINGS.player2.totalTimeMinutes);
    setP2Delay(DEFAULT_SETTINGS.player2.delaySeconds);
    setP2ShowProgress(DEFAULT_SETTINGS.player2.showProgressBar);
    setP1Name(DEFAULT_SETTINGS.player1.name);
    setP2Name(DEFAULT_SETTINGS.player2.name);
    setTheme(DEFAULT_SETTINGS.theme);
    document.documentElement.setAttribute('data-theme', DEFAULT_SETTINGS.theme);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Settings</h2>
          <div className="modal__actions">
            <button className="modal__adv" onClick={() => setAdvanced(!advanced)} title="Advanced">
              ⚙
            </button>
            <button className="modal__fullscreen" onClick={toggleFullscreen} title="Fullscreen (F)">
              ⛶
            </button>
            <button className="modal__close" onClick={onClose}>
              ×
            </button>
          </div>
        </div>
        <div className="modal__body">
          {!advanced ? (
            <>
              <div className="presets">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`preset-btn ${totalMinutes === preset.time && delaySeconds === preset.delay ? 'preset-btn--active' : ''}`}
                    onClick={() => {
                      setTotalMinutes(preset.time);
                      setDelaySeconds(preset.delay);
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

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
              <div className="form-group form-group--delimiter">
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

              <div className="form-group form-group--toggle form-group--delimiter">
                <label>Progress Bar</label>
                <input
                  type="checkbox"
                  checked={showProgress}
                  onChange={(e) => setShowProgress(e.target.checked)}
                  className="toggle-input"
                />
              </div>
            </>
          ) : (
            <div className="players-settings">
              <div className="player-settings">
                <h3>Player 1</h3>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={p1Name}
                    onChange={(e) => setP1Name(e.target.value)}
                    className="name-input"
                    placeholder="Player 1"
                  />
                </div>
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
                <div className="form-group form-group--toggle form-group--delimiter">
                  <label>Progress Bar</label>
                  <input
                    type="checkbox"
                    checked={p1ShowProgress}
                    onChange={(e) => setP1ShowProgress(e.target.checked)}
                    className="toggle-input"
                  />
                </div>
              </div>
              <div className="player-settings">
                <h3>Player 2</h3>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={p2Name}
                    onChange={(e) => setP2Name(e.target.value)}
                    className="name-input"
                    placeholder="Player 2"
                  />
                </div>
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
                <div className="form-group form-group--toggle form-group--delimiter">
                  <label>Progress Bar</label>
                  <input
                    type="checkbox"
                    checked={p2ShowProgress}
                    onChange={(e) => setP2ShowProgress(e.target.checked)}
                    className="toggle-input"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-group form-group--theme">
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