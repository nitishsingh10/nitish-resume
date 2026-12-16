import React, { useEffect } from 'react';
import { Clock, Monitor, RotateCcw, X } from 'lucide-react';
import {
  TIME_PRESETS,
  formatHourLabel,
  getLocalTimeZoneLabel,
} from '../workstation/dayNightCycle';

const SkyTimePopover = ({
  open,
  skyTelemetry,
  skyHourOverride,
  theme,
  autoThemeSynced,
  onToggleAutoTheme,
  onSelectHourOverride,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isLive = skyHourOverride === null;
  const displayHour = isLive ? skyTelemetry.hour : skyHourOverride;
  const tzLabel = getLocalTimeZoneLabel();

  return (
    <div className="ws-sky-popover" role="dialog" aria-label="Dynamic sky and local time controls">
      <div className="ws-sky-head">
        <div>
          <span className="ws-sky-eyebrow">
            <Clock size={12} />
            {isLive ? `LIVE · ${tzLabel}` : 'PREVIEW TIME SCRUBBER'}
          </span>
          <strong>
            {formatHourLabel(displayHour)} · {skyTelemetry.phase}
          </strong>
        </div>
        <button type="button" className="ws-close-btn" onClick={onClose} aria-label="Close time panel">
          <X size={15} />
        </button>
      </div>

      <div className="ws-sky-slider-wrap">
        <input
          type="range"
          min="0"
          max="23.95"
          step="0.05"
          value={displayHour}
          onChange={(e) => onSelectHourOverride(parseFloat(e.target.value))}
          aria-label="Preview time of day"
        />
        <div className="ws-sky-ticks">
          <span>12 AM</span>
          <span>6 AM</span>
          <span>12 PM</span>
          <span>6 PM</span>
          <span>11 PM</span>
        </div>
      </div>

      <div className="ws-sky-presets">
        {TIME_PRESETS.map((preset) => {
          const active =
            preset.hour === null
              ? isLive
              : !isLive && Math.abs(skyHourOverride - preset.hour) < 0.25;
          return (
            <button
              key={preset.id}
              type="button"
              className={`ws-sky-preset-btn${active ? ' is-active' : ''}`}
              onClick={() => onSelectHourOverride(preset.hour)}
            >
              {preset.hour === null && <RotateCcw size={11} />}
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>

      {theme && onToggleAutoTheme && (
        <div className="ws-sky-theme-row">
          <span className="ws-sky-theme-label">
            <Monitor size={12} />
            <span>Computer Theme:</span>
            <strong>{theme.name}</strong>
          </span>
          <button
            type="button"
            className={`ws-sky-sync-toggle${autoThemeSynced ? ' is-on' : ''}`}
            onClick={onToggleAutoTheme}
          >
            {autoThemeSynced ? 'Auto-Sync ON' : 'Manual Override'}
          </button>
        </div>
      )}
    </div>
  );
};

export default SkyTimePopover;
