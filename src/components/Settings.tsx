import { useState, useEffect, useCallback } from 'react';
import type { ClockSettings } from '../types';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ClockSettings;
  onSave: (settings: ClockSettings) => void;
  installState: 'available' | 'installed' | 'ios' | 'none';
  onInstall: () => void;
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

export function Settings({ isOpen, onClose, settings, onSave, installState, onInstall }: SettingsProps) {
  const [advanced, setAdvanced] = useState(false);
  const [totalMinutes, setTotalMinutes] = useState(Math.floor(settings.player1.totalTimeMinutes));
  const [totalSeconds, setTotalSeconds] = useState(Math.round((settings.player1.totalTimeMinutes % 1) * 60));
  const [delaySeconds, setDelaySeconds] = useState(settings.player1.delaySeconds);
  const [showProgress, setShowProgress] = useState(settings.showProgressBar);
  const [p1Minutes, setP1Minutes] = useState(Math.floor(settings.player1.totalTimeMinutes));
  const [p1Seconds, setP1Seconds] = useState(Math.round((settings.player1.totalTimeMinutes % 1) * 60));
  const [p1Delay, setP1Delay] = useState(settings.player1.delaySeconds);
  const [p1ShowProgress, setP1ShowProgress] = useState(settings.player1.showProgressBar);
  const [p2Minutes, setP2Minutes] = useState(Math.floor(settings.player2.totalTimeMinutes));
  const [p2Seconds, setP2Seconds] = useState(Math.round((settings.player2.totalTimeMinutes % 1) * 60));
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
      setTotalMinutes(Math.floor(settings.player1.totalTimeMinutes));
      setTotalSeconds(Math.round((settings.player1.totalTimeMinutes % 1) * 60));
      setDelaySeconds(settings.player1.delaySeconds);
      setShowProgress(settings.showProgressBar);
      setP1Minutes(Math.floor(settings.player1.totalTimeMinutes));
      setP1Seconds(Math.round((settings.player1.totalTimeMinutes % 1) * 60));
      setP1Delay(settings.player1.delaySeconds);
      setP1ShowProgress(settings.player1.showProgressBar);
      setP2Minutes(Math.floor(settings.player2.totalTimeMinutes));
      setP2Seconds(Math.round((settings.player2.totalTimeMinutes % 1) * 60));
      setP2Delay(settings.player2.delaySeconds);
      setP2ShowProgress(settings.player2.showProgressBar);
      setP1Name(settings.player1.name);
      setP2Name(settings.player2.name);
      setTheme(settings.theme);
      document.documentElement.setAttribute('data-theme', settings.theme);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = () => {
    const totalTime = advanced ? (p1Minutes + p1Seconds / 60) : (totalMinutes + totalSeconds / 60);
    const newSettings: ClockSettings = advanced
      ? {
          totalTimeMinutes: p1Minutes + p1Seconds / 60,
          delaySeconds: p1Delay,
          theme,
          showProgressBar: p1ShowProgress || p2ShowProgress,
          player1: { totalTimeMinutes: p1Minutes + p1Seconds / 60, delaySeconds: p1Delay, name: p1Name || 'Player 1', showProgressBar: p1ShowProgress },
          player2: { totalTimeMinutes: p2Minutes + p2Seconds / 60, delaySeconds: p2Delay, name: p2Name || 'Player 2', showProgressBar: p2ShowProgress },
        }
      : {
          totalTimeMinutes: totalTime,
          delaySeconds: delaySeconds,
          theme,
          showProgressBar: showProgress,
          player1: { totalTimeMinutes: totalTime, delaySeconds: delaySeconds, name: p1Name || 'Player 1', showProgressBar: showProgress },
          player2: { totalTimeMinutes: totalTime, delaySeconds: delaySeconds, name: p2Name || 'Player 2', showProgressBar: showProgress },
        };
    onSave(newSettings);
    document.documentElement.setAttribute('data-theme', theme);
    onClose();
  };

  const handleReset = () => {
    setTotalMinutes(Math.floor(DEFAULT_SETTINGS.player1.totalTimeMinutes));
    setTotalSeconds(Math.round((DEFAULT_SETTINGS.player1.totalTimeMinutes % 1) * 60));
    setDelaySeconds(DEFAULT_SETTINGS.player1.delaySeconds);
    setShowProgress(DEFAULT_SETTINGS.showProgressBar);
    setP1Minutes(Math.floor(DEFAULT_SETTINGS.player1.totalTimeMinutes));
    setP1Seconds(Math.round((DEFAULT_SETTINGS.player1.totalTimeMinutes % 1) * 60));
    setP1Delay(DEFAULT_SETTINGS.player1.delaySeconds);
    setP1ShowProgress(DEFAULT_SETTINGS.player1.showProgressBar);
    setP2Minutes(Math.floor(DEFAULT_SETTINGS.player2.totalTimeMinutes));
    setP2Seconds(Math.round((DEFAULT_SETTINGS.player2.totalTimeMinutes % 1) * 60));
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
                    className={`preset-btn ${totalMinutes === preset.time && totalSeconds === 0 ? 'preset-btn--active' : ''}`}
                    onClick={() => {
                      setTotalMinutes(preset.time);
                      setTotalSeconds(0);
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
                    value={totalMinutes}
                    onChange={(e) => setTotalMinutes(Number(e.target.value))}
                    className="input-range"
                  />
                  <div className="time-input-row">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="99"
                      value={totalMinutes}
                      onChange={(e) => setTotalMinutes(Math.max(0, Number(e.target.value)))}
                      className="time-input"
                      placeholder="Minutes"
                    />
                    <span>:</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="59"
                      value={totalSeconds}
                      onChange={(e) => setTotalSeconds(Math.max(0, Math.min(59, Number(e.target.value))))}
                      className="time-input"
                      placeholder="Seconds"
                    />
                  </div>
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
            <>
              <div className="form-group form-group--delimiter">
                <label>Player 1 Name</label>
                <input
                  type="text"
                  value={p1Name}
                  onChange={(e) => setP1Name(e.target.value)}
                  className="name-input"
                  placeholder="Player 1"
                />
              </div>

              <div className="form-group">
                <label>Player 1 Total Time</label>
                <div className="input-row">
                  <div className="time-input-row">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="99"
                      value={p1Minutes}
                      onChange={(e) => setP1Minutes(Math.max(0, Number(e.target.value)))}
                      className="time-input"
                      placeholder="Minutes"
                    />
                    <span>:</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="59"
                      value={p1Seconds}
                      onChange={(e) => setP1Seconds(Math.max(0, Math.min(59, Number(e.target.value))))}
                      className="time-input"
                      placeholder="Seconds"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Player 1 Delay</label>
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

              <div className="form-group form-group--toggle">
                <label>Player 1 Progress Bar</label>
                <input
                  type="checkbox"
                  checked={p1ShowProgress}
                  onChange={(e) => setP1ShowProgress(e.target.checked)}
                  className="toggle-input"
                />
              </div>

              <div className="form-group form-group--delimiter">
                <label>Player 2 Name</label>
                <input
                  type="text"
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  className="name-input"
                  placeholder="Player 2"
                />
              </div>

              <div className="form-group">
                <label>Player 2 Total Time</label>
                <div className="input-row">
                  <div className="time-input-row">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="99"
                      value={p2Minutes}
                      onChange={(e) => setP2Minutes(Math.max(0, Number(e.target.value)))}
                      className="time-input"
                      placeholder="Minutes"
                    />
                    <span>:</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="59"
                      value={p2Seconds}
                      onChange={(e) => setP2Seconds(Math.max(0, Math.min(59, Number(e.target.value))))}
                      className="time-input"
                      placeholder="Seconds"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Player 2 Delay</label>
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
                <label>Player 2 Progress Bar</label>
                <input
                  type="checkbox"
                  checked={p2ShowProgress}
                  onChange={(e) => setP2ShowProgress(e.target.checked)}
                  className="toggle-input"
                />
              </div>
            </>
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

          {installState !== 'installed' && installState !== 'none' && (
            <div className="form-group form-group--delimiter">
              <label>Install App</label>
              {installState === 'available' ? (
                <button type="button" className="btn btn--primary btn--install" onClick={onInstall}>
                  Install App
                </button>
              ) : (
                <p className="install-hint">
                  Tap the Share button in Safari, then select &ldquo;Add to Home Screen&rdquo;.
                </p>
              )}
            </div>
          )}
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