export const DEFAULT_API_BASE_URL = 'http://localhost:3000/api';

export const API_BASE_URL: string =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') || DEFAULT_API_BASE_URL;

export enum CostStatus {
  UNDER_BUDGET = 'UNDER_BUDGET',
  ON_BUDGET = 'ON_BUDGET',
  OVER_BUDGET = 'OVER_BUDGET',
  NO_DATA = 'NO_DATA',
}

export enum ScheduleStatus {
  AHEAD_OF_SCHEDULE = 'AHEAD_OF_SCHEDULE',
  ON_SCHEDULE = 'ON_SCHEDULE',
  BEHIND_SCHEDULE = 'BEHIND_SCHEDULE',
  NO_DATA = 'NO_DATA',
}

export enum TrafficLightColor {
  GREEN = 'GREEN',
  YELLOW = 'YELLOW',
  RED = 'RED',
  GRAY = 'GRAY',
}

export const TRAFFIC_LIGHT_PALETTE: Record<
  TrafficLightColor,
  { badgeBg: string; badgeText: string; dot: string; label: string }
> = {
  [TrafficLightColor.GREEN]: {
    badgeBg: '#DCFCE7',
    badgeText: '#166534',
    dot: '#16A34A',
    label: 'Saludable',
  },
  [TrafficLightColor.YELLOW]: {
    badgeBg: '#FEF9C3',
    badgeText: '#854D0E',
    dot: '#CA8A04',
    label: 'Alerta',
  },
  [TrafficLightColor.RED]: {
    badgeBg: '#FEE2E2',
    badgeText: '#991B1B',
    dot: '#DC2626',
    label: 'Crítico',
  },
  [TrafficLightColor.GRAY]: {
    badgeBg: '#F1F5F9',
    badgeText: '#475569',
    dot: '#94A3B8',
    label: 'Sin datos',
  },
};

export const UI_COLORS = {
  BACKGROUND: '#F8FAFC',
  SURFACE: '#FFFFFF',
  SURFACE_MUTED: '#F1F5F9',
  BORDER: '#E2E8F0',
  TEXT_PRIMARY: '#0F172A',
  TEXT_SECONDARY: '#475569',
  TEXT_MUTED: '#64748B',
  PRIMARY: '#1D4ED8',
  PRIMARY_LIGHT: '#DBEAFE',
  DANGER: '#DC2626',
  DANGER_LIGHT: '#FEE2E2',
  SUCCESS: '#16A34A',
  CHART_PV: '#2563EB',
  CHART_EV: '#16A34A',
  CHART_AC: '#EA580C',
  CHART_GRID: '#E2E8F0',
} as const;

export const VALIDATION_LIMITS = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 120,
  DESCRIPTION_MAX_LENGTH: 500,
  PERCENT_MIN: 0,
  PERCENT_MAX: 100,
  AMOUNT_MIN: 0,
} as const;

export const CHART_LAYOUT = {
  HEIGHT: 240,
  PADDING_TOP: 20,
  PADDING_BOTTOM: 44,
  PADDING_LEFT: 56,
  PADDING_RIGHT: 20,
  GROUP_WIDTH: 92,
  BAR_WIDTH: 20,
  BAR_GAP: 5,
  TICK_COUNT: 4,
  LABEL_MAX_CHARS: 12,
} as const;
