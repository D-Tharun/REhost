import React, { useEffect, useState } from 'react';
import { Cpu, CheckCircle, XCircle, AlertTriangle, Loader2, Unplug } from 'lucide-react';
import type { ConnectionEvent, ConnectionStatus } from '../hooks/useWebSerial';

interface ConnectionToastProps {
  event: ConnectionEvent | null;
  /** How long the toast stays visible (ms). Default 4000. */
  duration?: number;
}

const statusConfig: Record<ConnectionStatus, {
  icon: React.ElementType;
  bg: string;
  border: string;
  text: string;
  iconColor: string;
  animate?: string;
}> = {
  idle: {
    icon: Cpu,
    bg: 'bg-[#F5F6F0]',
    border: 'border-[#1B0C0C]',
    text: 'text-[#1B0C0C]',
    iconColor: 'text-[#313E17]',
  },
  connecting: {
    icon: Loader2,
    bg: 'bg-[#FFDE42]/20',
    border: 'border-[#FFDE42]',
    text: 'text-[#1B0C0C]',
    iconColor: 'text-[#1B0C0C]',
    animate: 'animate-spin',
  },
  connected: {
    icon: CheckCircle,
    bg: 'bg-[#4C5C2D]/15',
    border: 'border-[#4C5C2D]',
    text: 'text-[#1B0C0C]',
    iconColor: 'text-[#4C5C2D]',
  },
  error: {
    icon: XCircle,
    bg: 'bg-[#FF4757]/10',
    border: 'border-[#FF4757]',
    text: 'text-[#1B0C0C]',
    iconColor: 'text-[#FF4757]',
  },
  disconnected: {
    icon: Unplug,
    bg: 'bg-[#FF4757]/10',
    border: 'border-[#FF4757]',
    text: 'text-[#1B0C0C]',
    iconColor: 'text-[#FF4757]',
  },
};

const statusLabels: Record<ConnectionStatus, string> = {
  idle: 'Disconnected',
  connecting: 'Connecting...',
  connected: '✓ ESP32 Connected',
  error: 'Connection Error',
  disconnected: 'ESP32 Disconnected',
};

export const ConnectionToast: React.FC<ConnectionToastProps> = ({ event, duration = 4000 }) => {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<ConnectionEvent | null>(null);

  useEffect(() => {
    if (!event || event.status === 'idle') return;

    // Show the toast
    setCurrentEvent(event);
    setLeaving(false);
    setVisible(true);

    // For 'connecting' status, keep toast visible (no auto-dismiss)
    if (event.status === 'connecting') return;

    // Auto-dismiss after duration
    const dismissTimer = setTimeout(() => {
      setLeaving(true);
      setTimeout(() => setVisible(false), 300); // 300ms for exit animation
    }, duration);

    return () => clearTimeout(dismissTimer);
  }, [event, duration]);

  if (!visible || !currentEvent) return null;

  const config = statusConfig[currentEvent.status];
  const Icon = config.icon;
  const label = statusLabels[currentEvent.status];

  return (
    <div
      className={`fixed top-20 left-1/2 z-[100] transition-all duration-300 ease-out ${
        leaving
          ? 'opacity-0 -translate-x-1/2 -translate-y-4'
          : 'opacity-100 -translate-x-1/2 translate-y-0'
      }`}
      style={{ pointerEvents: 'none' }}
    >
      <div
        className={`flex items-center gap-3 px-5 py-3 rounded-sm border-2 shadow-[3px_3px_0px_0px_rgba(27,12,12,1)] ${config.bg} ${config.border}`}
        style={{ pointerEvents: 'auto', minWidth: '280px', maxWidth: '480px' }}
      >
        {/* Icon */}
        <div className={`flex-shrink-0 ${config.iconColor} ${config.animate || ''}`}>
          <Icon className="w-5 h-5 stroke-[2.5]" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-display font-extrabold ${config.text}`}>
            {label}
          </div>
          <div className="text-[11px] font-mono font-bold text-[#313E17] truncate">
            {currentEvent.message}
          </div>
        </div>

        {/* Pulsing dot for connected state */}
        {currentEvent.status === 'connected' && (
          <div className="flex-shrink-0 w-2.5 h-2.5 bg-[#4C5C2D] rounded-full animate-pulse" />
        )}
      </div>
    </div>
  );
};
