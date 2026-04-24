import { useState } from 'react';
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
};

const MIN_DELAY = 0;
const MAX_DELAY = 30;

export function Settings({ isOpen, onClose, settings, onSave }: SettingsProps) {
  const [totalMinutes, setTotalMinutes] = useState(settings.totalTimeMinutes);
  const [delaySeconds, setDelaySeconds] = useState(settings.delaySeconds);

  if (!isOpen) return null;

  const formatTotalTime = (mins: number): string => {
    const m = Math.floor(mins);
    const s = Math.round((mins - m) * 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSave = () => {
    onSave({
      totalTimeMinutes: totalMinutes,
      delaySeconds: delaySeconds,
    });
    onClose();
  };

  const handleReset = () => {
    setTotalMinutes(DEFAULT_SETTINGS.totalTimeMinutes);
    setDelaySeconds(DEFAULT_SETTINGS.delaySeconds);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Settings</h2>
          <button className="modal__close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal__body">
          <div className="form-group">
            <label>Total Time</label>
            <input
              type="text"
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
          <div className="form-group">
            <label>Delay (seconds)</label>
            <input
              type="number"
              min={MIN_DELAY}
              max={MAX_DELAY}
              value={delaySeconds}
              onChange={(e) => setDelaySeconds(Number(e.target.value))}
              className="time-input"
            />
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