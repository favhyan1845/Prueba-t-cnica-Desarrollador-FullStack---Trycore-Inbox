export const EVM_SERVICE_TOKEN = 'EVM_SERVICE';
export const DEFAULT_EVM_SERVICE_HOST = '127.0.0.1';
export const DEFAULT_EVM_SERVICE_PORT = 4001;
export const DEFAULT_GATEWAY_PORT = 3000;

export const EVM_PATTERNS = {
  PROJECTS_CREATE: 'projects.create',
  PROJECTS_FIND_ALL: 'projects.findAll',
  PROJECTS_FIND_ONE: 'projects.findOne',
  PROJECTS_UPDATE: 'projects.update',
  PROJECTS_DELETE: 'projects.delete',
  ACTIVITIES_CREATE: 'activities.create',
  ACTIVITIES_FIND_BY_PROJECT: 'activities.findByProject',
  ACTIVITIES_UPDATE: 'activities.update',
  ACTIVITIES_DELETE: 'activities.delete',
} as const;

export const EVM_PRECISION = {
  PERCENTAGE_DIVISOR: 100,
  MONETARY_DECIMALS: 2,
  INDEX_DECIMALS: 4,
  BASE_EFFICIENCY: 1,
} as const;

export const TRAFFIC_LIGHT_THRESHOLDS = {
  GREEN_MIN: 1.0,
  YELLOW_MIN: 0.9,
} as const;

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

export const COST_INTERPRETATIONS: Record<CostStatus, string> = {
  [CostStatus.UNDER_BUDGET]: 'Bajo presupuesto (eficiente en costos)',
  [CostStatus.ON_BUDGET]: 'En presupuesto',
  [CostStatus.OVER_BUDGET]: 'Sobre presupuesto (se gasta más de lo que se avanza)',
  [CostStatus.NO_DATA]: 'Sin costo real registrado (AC = 0)',
};

export const ZERO_PROGRESS_OVER_BUDGET_INTERPRETATION =
  'Sobre presupuesto (avance real 0% con costo incurrido; EAC no estimable)';

export const SCHEDULE_INTERPRETATIONS: Record<ScheduleStatus, string> = {
  [ScheduleStatus.AHEAD_OF_SCHEDULE]: 'Adelantado respecto al cronograma',
  [ScheduleStatus.ON_SCHEDULE]: 'En cronograma',
  [ScheduleStatus.BEHIND_SCHEDULE]: 'Atrasado respecto al cronograma',
  [ScheduleStatus.NO_DATA]: 'Sin avance planificado (PV = 0)',
};

export const EMPTY_PROJECT_COST_INTERPRETATION = 'Proyecto sin actividades registradas';
export const EMPTY_PROJECT_SCHEDULE_INTERPRETATION = 'Proyecto sin actividades registradas';

export const RPC_ERROR_STATUS = {
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;
