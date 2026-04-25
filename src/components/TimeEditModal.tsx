import { useState, useEffect } from 'react';

interface TimeEditModalProps {
  isOpen: boolean;
  player: 1 | 2 | null;
  currentTimeTenths: number;
  onClose: () => void;
  onSave: (player: 1 | 2, newTimeMinutes: number) => void;
  playerName: string;
}

export function TimeEditModal({ isOpen, player, currentTimeTenths, onClose, onSave, playerName }: TimeEditModalProps) {
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (isOpen && player) {
      const totalSeconds = currentTimeTenths / 10;
      const mins = Math.floor(totalSeconds / 60);
      const secs = Math.floor(totalSeconds % 60);
      setMinutes(mins);
      setSeconds(secs);
    }
  }, [isOpen, player, currentTimeTenths]);

  if (!isOpen || !player) return null;

  const handleSave = () => {
    const totalMinutes = minutes + seconds / 60;
    onSave(player, totalMinutes);
    onClose();
  };

  const formatTime = (mins: number, secs: number): string => {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Edit Time - {playerName}</h2>
          <button className="modal__close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal__body">
          <div className="form-group">
            <label>Time Remaining</label>
            <div className="time-input-row">
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="99"
                value={minutes}
                onChange={(e) => setMinutes(Math.max(0, Number(e.target.value)))}
                className="time-input"
                placeholder="Minutes"
              />
              <span>:</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="59"
                value={seconds}
                onChange={(e) => setSeconds(Math.max(0, Math.min(59, Number(e.target.value))))}
                className="time-input"
                placeholder="Seconds"
              />
            </div>
            <div className="time-preview">
              Preview: {formatTime(minutes, seconds)}
            </div>
          </div>
        </div>
        <div className="modal__footer">
          <button className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={handleSave}>
            Update Time
          </button>
        </div>
      </div>
    </div>
  );
}