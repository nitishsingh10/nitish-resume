import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Monitor,
  X,
} from 'lucide-react';
import DeskScene from './workstation/DeskScene';
import {
  WORKSTATION_THEMES,
  getThemeById,
  resolveTimeAdaptiveTheme,
} from './workstation/themes';
import { TIME_PRESETS, formatHourLabel, getLiveDecimalHour } from './workstation/dayNightCycle';
import { soundEngine } from './workstation/soundEngine';
import PortfolioView from './components/PortfolioView';
import SummaryTaskbar from './components/SummaryTaskbar';
import SummaryModal from './components/SummaryModal';
import SkyTimePopover from './components/SkyTimePopover';
import ResumeSheetModal from './components/ResumeSheetModal';
import HardwareInspectModal from './components/HardwareInspectModal';

const OBJECT_GUIDE = [
  { key: 'Display', desc: 'Click to zoom in & launch Portfolio Website' },
  { key: 'Python Book', desc: 'Click on bookshelf to open python.nitishsingh.in' },
  { key: 'Macro Deck', desc: 'Open Resume Summary Taskbar & Stats' },
  { key: 'Earth Globe', desc: 'Click to spin Earth · Drag to rotate freely' },
  { key: 'Window Sky', desc: 'Live local time cycle with Sun, Stars & Aurora' },
  { key: 'ESP32 Bot', desc: 'Run live PID line-following demo & specs' },
  { key: 'Desk Lamp', desc: 'Toggle warm desk spotlight [L]' },
  { key: 'Keyboard', desc: 'Click or type on your keyboard to play keys' },
  { key: 'Headphones', desc: 'Toggle procedural Lo-Fi studio soundscape' },
  { key: 'Notebook', desc: 'Open printable one-page Resume / CV' },
  { key: 'Mac Studio', desc: 'Inspect compute & engineering toolkit' },
  { key: 'Monstera', desc: 'Click to rustle botanical leaves' },
];

function getInitialViewMode() {
  if (typeof window === 'undefined') return 'desk';
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'portfolio' ? 'portfolio' : 'desk';
}

function App() {
  const [viewMode, setViewMode] = useState(getInitialViewMode);
  const [portfolioMounted, setPortfolioMounted] = useState(() => getInitialViewMode() === 'portfolio');
  const [portfolioVisible, setPortfolioVisible] = useState(() => getInitialViewMode() === 'portfolio');

  const [themeOverrideId, setThemeOverrideId] = useState(null);
  const [skyHourOverride, setSkyHourOverride] = useState(null);
  const [skyTelemetry, setSkyTelemetry] = useState(() => ({
    hour: getLiveDecimalHour(),
    phase: 'Live Local',
    timeLabel: formatHourLabel(getLiveDecimalHour()),
    isNight: false,
  }));

  const [lampOn, setLampOn] = useState(true);
  const [robotRunning, setRobotRunning] = useState(false);
  const [lofiPlaying, setLofiPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const [hoveredObj, setHoveredObj] = useState(null);
  const [toastText, setToastText] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryTab, setSummaryTab] = useState('overview');
  const [skyPopoverOpen, setSkyPopoverOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [bootReady, setBootReady] = useState(false);

  const activeHour = typeof skyHourOverride === 'number' ? skyHourOverride : skyTelemetry.hour;
  const theme = useMemo(
    () =>
      themeOverrideId
        ? { ...getThemeById(themeOverrideId), isAuto: false }
        : resolveTimeAdaptiveTheme(activeHour),
    [themeOverrideId, activeHour],
  );
  const toastTimerRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const externalSceneActionsRef = useRef(null);

  const showToast = useCallback((text) => {
    setToastText(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastText('');
    }, 2900);
  }, []);

  // Keep live local time ticking smoothly even while zoomed into Portfolio mode
  useEffect(() => {
    if (skyHourOverride !== null) return undefined;
    const id = window.setInterval(() => {
      const hr = getLiveDecimalHour();
      setSkyTelemetry((prev) => ({
        ...prev,
        hour: hr,
        timeLabel: formatHourLabel(hr),
      }));
    }, 15000);
    return () => window.clearInterval(id);
  }, [skyHourOverride]);

  useEffect(() => {
    const t = window.setTimeout(() => setBootReady(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = Boolean(theme.isDark);
    root.setAttribute('data-surface', isDark ? 'dark' : 'light');
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--accent-bright', theme.accentBright);
    root.style.setProperty('--accent-deep', theme.accentDeep);
    root.style.setProperty('--accent-soft', `color-mix(in srgb, ${theme.accent} 13%, transparent)`);
    root.style.setProperty('--canvas', theme.canvas || (isDark ? '#0b0f17' : '#f4f6fa'));
    root.style.setProperty('--canvas-tint', theme.canvasTint || (isDark ? '#111622' : '#eaedf4'));
    root.style.setProperty('--surface', theme.surface || (isDark ? '#121824' : '#ffffff'));
    root.style.setProperty('--surface-subtle', theme.surfaceSubtle || (isDark ? '#171f2e' : '#f9fafc'));
    root.style.setProperty('--ink', theme.ink || (isDark ? '#f1f5f9' : '#12141a'));
    root.style.setProperty('--ink-soft', theme.inkSoft || (isDark ? '#cbd5e1' : '#272a33'));
    root.style.setProperty('--muted', theme.muted || (isDark ? '#94a3b8' : '#525866'));
    root.style.setProperty('--subtle', theme.subtle || (isDark ? '#64748b' : '#717887'));
    root.style.setProperty('--line', isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(18, 18, 20, 0.09)');
    root.style.setProperty('--line-strong', isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(18, 18, 20, 0.16)');
    root.style.setProperty(
      '--header-scrolled-bg',
      isDark ? 'rgba(10, 14, 22, 0.88)' : 'rgba(244, 246, 250, 0.9)',
    );
    root.style.setProperty(
      '--section-band-bg',
      isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.6)',
    );
    root.style.setProperty('--cta-solid-bg', isDark ? '#f1f5f9' : '#121214');
    root.style.setProperty('--cta-solid-ink', isDark ? '#0b0f17' : '#ffffff');
    root.style.setProperty('--cta-solid-hover', isDark ? '#ffffff' : '#27272a');
    root.style.setProperty('--hero-bg', theme.heroBg);
  }, [theme]);

  useEffect(() => {
    if (portfolioMounted) {
      document.body.classList.remove('is-desk-locked');
    } else {
      document.body.classList.add('is-desk-locked');
    }
    return () => document.body.classList.remove('is-desk-locked');
  }, [portfolioMounted]);

  const scrollToSection = useCallback((selector) => {
    const target = document.querySelector(selector);
    target?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const enterPortfolio = useCallback((scrollToSelector = null) => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    soundEngine.playBootChime();
    setHoveredObj(null);
    setGuideOpen(false);
    setSkyPopoverOpen(false);
    setInspectTarget(null);
    setViewMode('portfolio');

    transitionTimerRef.current = window.setTimeout(() => {
      setPortfolioMounted(true);
      requestAnimationFrame(() => {
        setPortfolioVisible(true);
        if (scrollToSelector) {
          window.setTimeout(() => {
            const target = document.querySelector(scrollToSelector);
            target?.scrollIntoView({ behavior: 'smooth' });
          }, 120);
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      });
    }, 430);
  }, []);

  const returnToDesk = useCallback(() => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    soundEngine.playSleepWhoosh();
    setPortfolioVisible(false);
    window.scrollTo({ top: 0, behavior: 'auto' });

    transitionTimerRef.current = window.setTimeout(() => {
      setPortfolioMounted(false);
      setViewMode('desk');
    }, 260);
  }, []);

  const openSummary = useCallback((tab = 'overview') => {
    soundEngine.playSoftPop();
    setSkyPopoverOpen(false);
    setGuideOpen(false);
    setSummaryTab(tab);
    setSummaryOpen(true);
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeOverrideId((prev) => {
      soundEngine.playSoftPop();
      if (prev === null) {
        const first = WORKSTATION_THEMES[0];
        showToast(`Theme: ${first.name} (Manual)`);
        return first.id;
      }
      const idx = WORKSTATION_THEMES.findIndex((t) => t.id === prev);
      if (idx === -1 || idx === WORKSTATION_THEMES.length - 1) {
        showToast('Theme: Auto (Time-Synced)');
        return null;
      }
      const next = WORKSTATION_THEMES[idx + 1];
      showToast(`Theme: ${next.name} (Manual)`);
      return next.id;
    });
  }, [showToast]);

  const cycleSkyPreset = useCallback(() => {
    setSkyHourOverride((prev) => {
      const idx =
        prev === null
          ? 0
          : TIME_PRESETS.findIndex((p) => p.hour !== null && Math.abs(p.hour - prev) < 0.35);
      const nextPreset = TIME_PRESETS[(idx + 1) % TIME_PRESETS.length];
      soundEngine.playSoftPop();
      showToast(
        nextPreset.hour === null
          ? 'Sky Time: Synced to Your Local Clock'
          : `Sky Preview: ${nextPreset.label}`,
      );
      return nextPreset.hour;
    });
  }, [showToast]);

  const toggleLamp = useCallback(() => {
    setLampOn((prev) => {
      const next = !prev;
      soundEngine.playLampSwitch(next);
      showToast(next ? 'Desk Lamp ON' : 'Desk Lamp OFF');
      return next;
    });
  }, [showToast]);

  const toggleRobot = useCallback(() => {
    setRobotRunning((prev) => {
      const next = !prev;
      soundEngine.playServoPulse();
      showToast(next ? 'ESP32 BOT-06 · PID Loop Active' : 'ESP32 BOT-06 · Standby');
      return next;
    });
  }, [showToast]);

  const toggleLofi = useCallback(() => {
    setLofiPlaying((prev) => {
      const next = soundEngine.toggleLofiAmbience(!prev);
      showToast(next ? 'Studio Audio · Lo-Fi Ambience ON' : 'Studio Audio · Lo-Fi OFF');
      return next;
    });
  }, [showToast]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (next && lofiPlaying) {
        soundEngine.stopLofi();
        setLofiPlaying(false);
      }
      showToast(next ? 'Audio Muted' : 'Audio Unmuted');
      return next;
    });
  }, [lofiPlaying, showToast]);

  const handleSelectObject = useCallback(
    (id) => {
      switch (id) {
        case 'computer':
          enterPortfolio();
          break;
        case 'streamdeck':
          openSummary('overview');
          break;
        case 'lamp':
          toggleLamp();
          break;
        case 'robot':
          setInspectTarget('robot');
          if (!robotRunning) {
            setRobotRunning(true);
            soundEngine.playServoPulse();
            showToast('ESP32 BOT-06 · PID Loop Active');
          } else {
            soundEngine.playSoftPop();
          }
          break;
        case 'workstation':
          soundEngine.playSoftPop();
          setInspectTarget('workstation');
          break;
        case 'headphones':
        case 'speakerbar':
          toggleLofi();
          break;
        case 'globe':
          showToast('Earth Spinning · Bengaluru, India (12.97°N, 77.59°E)');
          break;
        case 'mug':
          showToast('Glazed Espresso · Shipping Full-Stack & AI');
          break;
        case 'notebook':
          soundEngine.playSoftPop();
          setCvOpen(true);
          break;
        case 'keyboard':
          showToast('75% Mechanical Switches · Type on your keyboard!');
          break;
        case 'plant':
          showToast('Monstera Deliciosa · Fresh oxygen for coding');
          break;
        default:
          if (id.startsWith('book:')) {
            soundEngine.playSoftPop();
            setInspectTarget(id);
            showToast('Shelf Book Selected · python.nitishsingh.in');
          }
          break;
      }
    },
    [enterPortfolio, openSummary, robotRunning, showToast, toggleLamp, toggleLofi],
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === 'z') {
        if (summaryOpen || cvOpen || inspectTarget || guideOpen || skyPopoverOpen) return;
        if (viewMode === 'desk') enterPortfolio();
        else returnToDesk();
      } else if (key === 't') {
        cycleTheme();
      } else if (key === 'n') {
        cycleSkyPreset();
      } else if (key === 'm') {
        toggleMute();
      } else if (key === 'l' && viewMode === 'desk') {
        toggleLamp();
      } else if (key === 'r' && viewMode === 'desk') {
        toggleRobot();
      } else if (e.key === 'Escape') {
        if (summaryOpen) setSummaryOpen(false);
        else if (cvOpen) setCvOpen(false);
        else if (skyPopoverOpen) setSkyPopoverOpen(false);
        else if (inspectTarget) setInspectTarget(null);
        else if (guideOpen) setGuideOpen(false);
        else if (viewMode === 'portfolio') returnToDesk();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    cvOpen,
    cycleSkyPreset,
    cycleTheme,
    enterPortfolio,
    guideOpen,
    inspectTarget,
    returnToDesk,
    skyPopoverOpen,
    summaryOpen,
    toggleLamp,
    toggleMute,
    toggleRobot,
    viewMode,
  ]);

  const registerExternalAction = useCallback((actions) => {
    externalSceneActionsRef.current = actions;
  }, []);

  return (
    <div className="ws-root">
      {/* 3D WebGL Modern Workstation Canvas */}
      <div
        className={`ws-stage-shell${viewMode === 'portfolio' && portfolioVisible ? ' is-hidden' : ''}`}
      >
        <DeskScene
          viewMode={viewMode}
          theme={theme}
          skyHourOverride={skyHourOverride}
          lampOn={lampOn}
          robotRunning={robotRunning}
          lofiPlaying={lofiPlaying}
          summaryOpen={summaryOpen}
          onHoverObject={setHoveredObj}
          onSelectObject={handleSelectObject}
          onRegisterExternalAction={registerExternalAction}
          onSkyTelemetry={setSkyTelemetry}
        />

        {/* Boot loader curtain */}
        <div className={`ws-boot-curtain${bootReady ? ' is-ready' : ''}`} aria-hidden={bootReady}>
          <div className="ws-boot-box">
            <span className="ws-boot-monogram">
              N<span>.</span>
            </span>
            <p>INITIALIZING WORKSTATION</p>
            <div className="ws-boot-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        {/* 3D Desk HUD Overlay */}
        {viewMode === 'desk' && (
          <div className="ws-hud-layer">
            <div className="ws-top-bar">
              <div className="ws-top-left-group">
                <div className="ws-brand-pill">
                  <span className="ws-brand-dot" style={{ background: theme.accentBright }} />
                  <strong>Nitish Singh</strong>
                  <span>· Studio</span>
                </div>

                <button
                  type="button"
                  className="ws-hud-chip"
                  onClick={() => {
                    soundEngine.playSoftPop();
                    setSkyPopoverOpen((o) => !o);
                  }}
                  title="Local sky cycle & preview scrubber [N]"
                >
                  <Clock size={13} />
                  <span>
                    {skyTelemetry.timeLabel} · {skyTelemetry.phase}
                  </span>
                  {skyHourOverride === null && <em className="ws-live-tag">LIVE</em>}
                </button>
              </div>

              <div className="ws-top-actions">
                <button
                  type="button"
                  className="ws-hud-chip is-accent"
                  onClick={() => enterPortfolio()}
                >
                  <Monitor size={14} />
                  <span>Open Portfolio</span>
                  <kbd>Z</kbd>
                </button>
                <button
                  type="button"
                  className="ws-hud-chip"
                  onClick={() => openSummary('overview')}
                >
                  <LayoutDashboard size={14} />
                  <span>Summary</span>
                </button>
                <button
                  type="button"
                  className="ws-hud-chip"
                  onClick={() => {
                    soundEngine.playSoftPop();
                    setCvOpen(true);
                  }}
                >
                  <FileText size={14} />
                  <span>CV</span>
                </button>
                <button
                  type="button"
                  className={`ws-hud-chip${guideOpen ? ' is-lit' : ''}`}
                  onClick={() => setGuideOpen((o) => !o)}
                  aria-label="Interactive objects guide"
                  title="Interactive objects guide"
                >
                  <HelpCircle size={14} />
                </button>
              </div>
            </div>

            <div className="ws-center-cue" aria-live="polite">
              {hoveredObj ? (
                <div className="ws-hover-pill">
                  <strong>{hoveredObj.label}</strong>
                  <span>{hoveredObj.hint}</span>
                </div>
              ) : toastText ? (
                <div className="ws-toast-pill">{toastText}</div>
              ) : (
                <div className="ws-idle-cue">
                  Click the <strong>Studio Display</strong> for full site · Click <strong>Earth</strong> to spin · Use Taskbar below
                </div>
              )}
            </div>

            <HardwareInspectModal
              inspectTarget={inspectTarget}
              robotRunning={robotRunning}
              onToggleRobot={toggleRobot}
              onSelectBook={(bookKey) => setInspectTarget(bookKey)}
              onClose={() => setInspectTarget(null)}
              onOpenPortfolioSection={(hash) => enterPortfolio(hash)}
            />

            <SkyTimePopover
              open={skyPopoverOpen}
              skyTelemetry={skyTelemetry}
              skyHourOverride={skyHourOverride}
              theme={theme}
              autoThemeSynced={themeOverrideId === null}
              onToggleAutoTheme={() => {
                soundEngine.playSoftPop();
                setThemeOverrideId((prev) => {
                  const next = prev === null ? WORKSTATION_THEMES[0].id : null;
                  showToast(
                    next === null
                      ? 'Computer Theme: Auto-Synced to Time'
                      : `Theme Locked: ${WORKSTATION_THEMES[0].name}`,
                  );
                  return next;
                });
              }}
              onSelectHourOverride={(hr) => {
                setSkyHourOverride(hr);
              }}
              onClose={() => setSkyPopoverOpen(false)}
            />

            {guideOpen && (
              <div className="ws-guide-popover" role="dialog" aria-label="Interactive objects guide">
                <div className="ws-guide-head">
                  <strong>Interactive Studio Objects</strong>
                  <button type="button" className="ws-close-btn" onClick={() => setGuideOpen(false)} aria-label="Close guide">
                    <X size={15} />
                  </button>
                </div>
                <ul>
                  {OBJECT_GUIDE.map((item) => (
                    <li key={item.key}>
                      <span>{item.key}</span>
                      <p>{item.desc}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Portfolio Website */}
      {portfolioMounted && (
        <div className={`ws-portfolio-shell${portfolioVisible ? ' is-visible' : ''}`}>
          <PortfolioView theme={theme} />
        </div>
      )}

      {/* React Bits Dock Summary Taskbar (Visible across Desk & Portfolio) */}
      {(viewMode === 'desk' || portfolioVisible) && (
        <SummaryTaskbar
          viewMode={viewMode}
          theme={theme}
          skyTelemetry={skyTelemetry}
          skyPopoverOpen={skyPopoverOpen}
          summaryOpen={summaryOpen}
          lampOn={lampOn}
          robotRunning={robotRunning}
          muted={muted}
          onEnterPortfolio={enterPortfolio}
          onReturnToDesk={returnToDesk}
          onOpenSummary={openSummary}
          onOpenCv={() => {
            soundEngine.playSoftPop();
            setCvOpen(true);
          }}
          onToggleSkyPopover={() => {
            soundEngine.playSoftPop();
            setSkyPopoverOpen((o) => !o);
          }}
          onCycleTheme={cycleTheme}
          onToggleLamp={toggleLamp}
          onToggleRobot={toggleRobot}
          onToggleMute={toggleMute}
          onScrollToSection={scrollToSection}
        />
      )}

      {/* Modals shared across Desk & Portfolio */}
      <SummaryModal
        open={summaryOpen}
        initialTab={summaryTab}
        theme={theme}
        onClose={() => setSummaryOpen(false)}
        onOpenPortfolioSection={viewMode === 'desk' ? (hash) => enterPortfolio(hash) : scrollToSection}
        onOpenCv={() => setCvOpen(true)}
      />

      <ResumeSheetModal
        open={cvOpen}
        onClose={() => setCvOpen(false)}
        onOpenPortfolio={viewMode === 'desk' ? () => enterPortfolio() : null}
      />
    </div>
  );
}

export default App;
