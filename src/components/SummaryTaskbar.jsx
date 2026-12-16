import React from 'react';
import {
  Award,
  Code2,
  Cpu,
  FileText,
  FolderGit2,
  GraduationCap,
  LampDesk,
  LayoutDashboard,
  Mail,
  Monitor,
  Moon,
  Palette,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Dock from './reactbits/Dock';

function getSkyIcon(hour) {
  if (hour >= 5.5 && hour < 7.5) return <Sunrise size={18} />;
  if (hour >= 7.5 && hour < 17.2) return <Sun size={18} />;
  if (hour >= 17.2 && hour < 19.2) return <Sunset size={18} />;
  return <Moon size={18} />;
}

const SummaryTaskbar = ({
  viewMode,
  theme,
  skyTelemetry,
  skyPopoverOpen,
  summaryOpen,
  lampOn,
  robotRunning,
  muted,
  onEnterPortfolio,
  onReturnToDesk,
  onOpenSummary,
  onOpenCv,
  onToggleSkyPopover,
  onCycleTheme,
  onToggleLamp,
  onToggleRobot,
  onToggleMute,
  onScrollToSection,
}) => {
  const deskItems = [
    {
      icon: <Monitor size={18} />,
      label: 'Open Portfolio [Z]',
      onClick: () => onEnterPortfolio(),
    },
    {
      icon: <LayoutDashboard size={18} />,
      label: 'Resume Summary',
      active: summaryOpen,
      onClick: () => onOpenSummary('overview'),
    },
    {
      icon: <FolderGit2 size={18} />,
      label: 'Projects Summary',
      badge: 6,
      onClick: () => onOpenSummary('projects'),
    },
    {
      icon: <Code2 size={18} />,
      label: 'Tech Stack Summary',
      onClick: () => onOpenSummary('skills'),
    },
    {
      icon: <FileText size={18} />,
      label: 'Printable CV',
      onClick: onOpenCv,
    },
    { separator: true },
    {
      icon: getSkyIcon(skyTelemetry.hour),
      label: `Sky & Time (${skyTelemetry.timeLabel})`,
      active: skyPopoverOpen,
      onClick: onToggleSkyPopover,
    },
    {
      icon: <Palette size={18} />,
      label: `${theme.isAuto ? 'Auto Theme' : 'Theme'}: ${theme.name} [T]`,
      active: !theme.isAuto,
      onClick: onCycleTheme,
    },
    {
      icon: <LampDesk size={18} />,
      label: `Task Lamp [L]`,
      active: lampOn,
      onClick: onToggleLamp,
    },
    {
      icon: <Cpu size={18} />,
      label: `ESP32 Bot [R]`,
      active: robotRunning,
      onClick: onToggleRobot,
    },
    {
      icon: muted ? <VolumeX size={18} /> : <Volume2 size={18} />,
      label: muted ? 'Unmute Audio [M]' : 'Mute Audio [M]',
      active: !muted,
      onClick: onToggleMute,
    },
  ];

  const portfolioItems = [
    {
      icon: <Monitor size={18} />,
      label: '3D Desk [Z]',
      onClick: onReturnToDesk,
    },
    {
      icon: <LayoutDashboard size={18} />,
      label: 'Summary',
      active: summaryOpen,
      onClick: () => onOpenSummary('overview'),
    },
    {
      icon: <FolderGit2 size={18} />,
      label: 'Projects',
      badge: 6,
      onClick: () => onScrollToSection('#projects'),
    },
    {
      icon: <Code2 size={18} />,
      label: 'Skills',
      onClick: () => onScrollToSection('#skills'),
    },
    {
      icon: <GraduationCap size={18} />,
      label: 'Education',
      badge: '9.3',
      onClick: () => onScrollToSection('#education'),
    },
    {
      icon: <Award size={18} />,
      label: 'Leadership',
      onClick: () => onScrollToSection('#leadership'),
    },
    {
      icon: <Mail size={18} />,
      label: 'Contact',
      onClick: () => onScrollToSection('#contact'),
    },
    { separator: true },
    {
      icon: <Palette size={18} />,
      label: `${theme.isAuto ? 'Auto' : 'Theme'}: ${theme.shortTag} [T]`,
      active: !theme.isAuto,
      onClick: onCycleTheme,
    },
    {
      icon: <FileText size={18} />,
      label: 'Printable CV',
      onClick: onOpenCv,
    },
  ];

  return (
    <div className="ws-taskbar-dock-shell ws-no-print" aria-label="Summary taskbar">
      <Dock
        items={viewMode === 'desk' ? deskItems : portfolioItems}
        theme="dark"
        position="bottom"
        baseItemSize={42}
        magnification={58}
        distance={135}
        panelHeight={58}
        gap={7}
        roundness={0.44}
        accentColor={theme.accentBright}
        badgeColor={theme.accent}
        showIndicators={true}
      />
    </div>
  );
};

export default SummaryTaskbar;
