import { CHART_LAYOUT } from '../constants/evm.constants';
import { ActivityWithEvm } from '../types/evm.types';

export interface ChartBarPoint {
  id: string;
  label: string;
  pv: number;
  ev: number;
  ac: number;
  pvHeight: number;
  evHeight: number;
  acHeight: number;
}

export interface ChartScaleResult {
  maxValue: number;
  ticks: number[];
  plotHeight: number;
  svgWidth: number;
  points: ChartBarPoint[];
}

const DEFAULT_MAX_SCALE = 100;
const HEADROOM_MULTIPLIER = 1.1;

export function buildPvEvAcChartModel(activities: ActivityWithEvm[]): ChartScaleResult {
  const plotHeight = CHART_LAYOUT.HEIGHT - CHART_LAYOUT.PADDING_TOP - CHART_LAYOUT.PADDING_BOTTOM;
  const rawMax = activities.reduce(
    (max, item) => Math.max(max, item.evm.pv, item.evm.ev, item.evm.ac),
    0,
  );
  const maxValue = rawMax > 0 ? Math.ceil(rawMax * HEADROOM_MULTIPLIER) : DEFAULT_MAX_SCALE;

  const ticks: number[] = [];
  for (let i = 0; i <= CHART_LAYOUT.TICK_COUNT; i++) {
    ticks.push(Math.round((maxValue / CHART_LAYOUT.TICK_COUNT) * i));
  }

  const points: ChartBarPoint[] = activities.map((activity) => ({
    id: activity.id,
    label: activity.name,
    pv: activity.evm.pv,
    ev: activity.evm.ev,
    ac: activity.evm.ac,
    pvHeight: toBarHeight(activity.evm.pv, maxValue, plotHeight),
    evHeight: toBarHeight(activity.evm.ev, maxValue, plotHeight),
    acHeight: toBarHeight(activity.evm.ac, maxValue, plotHeight),
  }));

  const contentWidth = Math.max(activities.length, 1) * CHART_LAYOUT.GROUP_WIDTH;
  const svgWidth = CHART_LAYOUT.PADDING_LEFT + contentWidth + CHART_LAYOUT.PADDING_RIGHT;

  return {
    maxValue,
    ticks,
    plotHeight,
    svgWidth,
    points,
  };
}

function toBarHeight(value: number, maxValue: number, plotHeight: number): number {
  if (value <= 0 || maxValue <= 0) {
    return 0;
  }
  return Math.max(2, (value / maxValue) * plotHeight);
}
