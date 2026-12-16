import { CostStatus, ScheduleStatus, TrafficLightColor } from '../constants/evm.constants';

export interface EvmMetrics {
  bac: number;
  pv: number;
  ev: number;
  ac: number;
  cv: number;
  sv: number;
  cpi: number | null;
  spi: number | null;
  eac: number | null;
  vac: number | null;
  costStatus: CostStatus;
  scheduleStatus: ScheduleStatus;
  costInterpretation: string;
  scheduleInterpretation: string;
  cpiLight: TrafficLightColor;
  spiLight: TrafficLightColor;
}

export interface ProjectEvmSummary extends EvmMetrics {
  hasActivities: boolean;
  activityCount: number;
}

export interface ActivityWithEvm {
  id: string;
  projectId: string;
  name: string;
  bac: number;
  plannedProgress: number;
  actualProgress: number;
  actualCost: number;
  evm: EvmMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectListItem {
  id: string;
  name: string;
  description: string;
  evm: ProjectEvmSummary;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  activities: ActivityWithEvm[];
  evm: ProjectEvmSummary;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
}

export interface CreateActivityPayload {
  name: string;
  bac: number;
  plannedProgress: number;
  actualProgress: number;
  actualCost: number;
}

export type UpdateActivityPayload = Partial<CreateActivityPayload>;

export interface DeleteResult {
  deleted: boolean;
  id: string;
}
