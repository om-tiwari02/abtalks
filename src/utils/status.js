export function getDayStatus(dayObj) {
  if (!dayObj) return 'future';
  return dayObj.status || 'future';
}

export const STATUS_MAP = {
  completed: {
    label: 'Completed',
    shortLabel: 'Done',
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.4)',
    iconName: 'Check',
    glow: '0 0 12px rgba(16, 185, 129, 0.3)'
  },
  frozen: {
    label: 'Streak Frozen',
    shortLabel: 'Frozen',
    color: '#38BDF8',
    bgColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: 'rgba(56, 189, 248, 0.4)',
    iconName: 'Snowflake',
    glow: '0 0 12px rgba(56, 189, 248, 0.3)'
  },
  missed: {
    label: 'Missed Day',
    shortLabel: 'Missed',
    color: '#EF4444',
    bgColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
    iconName: 'X',
    glow: '0 0 12px rgba(239, 68, 68, 0.2)'
  },
  today: {
    label: "Today's Task",
    shortLabel: 'Today',
    color: '#FF6B35',
    bgColor: 'rgba(255, 107, 53, 0.18)',
    borderColor: '#FF6B35',
    iconName: 'Flame',
    glow: '0 0 16px rgba(255, 107, 53, 0.5)'
  },
  future: {
    label: 'Locked',
    shortLabel: 'Locked',
    color: '#6B7280',
    bgColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    iconName: 'Lock',
    glow: 'none'
  }
};

export function getStatusMeta(status) {
  return STATUS_MAP[status] || STATUS_MAP.future;
}
