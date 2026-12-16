import { ApiProperty } from '@nestjs/swagger';
import { CostStatus, ScheduleStatus, TrafficLightColor } from '../constants/evm.constants';

export class EvmMetricsResponseDto {
  @ApiProperty({ example: 20000, description: 'Budget at Completion (BAC)' })
  bac!: number;

  @ApiProperty({ example: 16000, description: 'Planned Value (PV)' })
  pv!: number;

  @ApiProperty({ example: 12000, description: 'Earned Value (EV)' })
  ev!: number;

  @ApiProperty({ example: 15000, description: 'Actual Cost (AC)' })
  ac!: number;

  @ApiProperty({ example: -3000, description: 'Cost Variance (CV = EV - AC)' })
  cv!: number;

  @ApiProperty({ example: -4000, description: 'Schedule Variance (SV = EV - PV)' })
  sv!: number;

  @ApiProperty({
    example: 0.8,
    nullable: true,
    description:
      'Cost Performance Index (CPI = EV / AC). Retorna null cuando AC = 0 o el proyecto no tiene actividades (datos insuficientes; evita confundir ausencia de datos con CPI = 0). Retorna 0 únicamente cuando EV = 0 y AC > 0 (gasto real sin avance).',
  })
  cpi!: number | null;

  @ApiProperty({
    example: 0.75,
    nullable: true,
    description:
      'Schedule Performance Index (SPI = EV / PV). Retorna null cuando PV = 0 o el proyecto no tiene actividades (sin trabajo planificado). Retorna 0 cuando EV = 0 y PV > 0.',
  })
  spi!: number | null;

  @ApiProperty({
    example: 25000,
    nullable: true,
    description:
      'Estimate at Completion (EAC = BAC / CPI). Retorna null cuando CPI es null (AC = 0), cuando CPI = 0 (EV = 0 con AC > 0, división por cero) o cuando el proyecto no tiene actividades.',
  })
  eac!: number | null;

  @ApiProperty({
    example: -5000,
    nullable: true,
    description: 'Variance at Completion (VAC = BAC - EAC). Retorna null cuando EAC es null.',
  })
  vac!: number | null;

  @ApiProperty({
    enum: CostStatus,
    example: CostStatus.OVER_BUDGET,
    description:
      'Estado de costos. NO_DATA cuando AC = 0 o el proyecto no tiene actividades (cpi = null).',
  })
  costStatus!: CostStatus;

  @ApiProperty({
    enum: ScheduleStatus,
    example: ScheduleStatus.BEHIND_SCHEDULE,
    description:
      'Estado de cronograma. NO_DATA cuando PV = 0 o el proyecto no tiene actividades (spi = null).',
  })
  scheduleStatus!: ScheduleStatus;

  @ApiProperty({ example: 'Sobre presupuesto (se gasta más de lo que se avanza)' })
  costInterpretation!: string;

  @ApiProperty({ example: 'Atrasado respecto al cronograma' })
  scheduleInterpretation!: string;

  @ApiProperty({
    enum: TrafficLightColor,
    example: TrafficLightColor.RED,
    description: 'Color del semáforo CPI (GRAY cuando cpi es null por falta de datos).',
  })
  cpiLight!: TrafficLightColor;

  @ApiProperty({
    enum: TrafficLightColor,
    example: TrafficLightColor.RED,
    description: 'Color del semáforo SPI (GRAY cuando spi es null por falta de datos).',
  })
  spiLight!: TrafficLightColor;
}

export class ProjectEvmSummaryResponseDto extends EvmMetricsResponseDto {
  @ApiProperty({ example: true })
  hasActivities!: boolean;

  @ApiProperty({ example: 3 })
  activityCount!: number;
}

export class ActivityResponseDto {
  @ApiProperty({ example: '675f1a2b3c4d5e6f7a8b9c0d' })
  id!: string;

  @ApiProperty({ example: '675f1a2b3c4d5e6f7a8b9c01' })
  projectId!: string;

  @ApiProperty({ example: 'Desarrollo API REST NestJS' })
  name!: string;

  @ApiProperty({ example: 20000 })
  bac!: number;

  @ApiProperty({ example: 80 })
  plannedProgress!: number;

  @ApiProperty({ example: 60 })
  actualProgress!: number;

  @ApiProperty({ example: 15000 })
  actualCost!: number;

  @ApiProperty({ type: EvmMetricsResponseDto })
  evm!: EvmMetricsResponseDto;

  @ApiProperty({ example: '2026-12-15T20:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-15T20:00:00.000Z' })
  updatedAt!: string;
}

export class ProjectListItemResponseDto {
  @ApiProperty({ example: '675f1a2b3c4d5e6f7a8b9c01' })
  id!: string;

  @ApiProperty({ example: 'Plataforma Trycore EVM' })
  name!: string;

  @ApiProperty({ example: 'Sistema de gestión de proyectos EVM' })
  description!: string;

  @ApiProperty({ type: ProjectEvmSummaryResponseDto })
  evm!: ProjectEvmSummaryResponseDto;

  @ApiProperty({ example: '2026-12-15T20:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-15T20:00:00.000Z' })
  updatedAt!: string;
}

export class ProjectDetailResponseDto {
  @ApiProperty({ example: '675f1a2b3c4d5e6f7a8b9c01' })
  id!: string;

  @ApiProperty({ example: 'Plataforma Trycore EVM' })
  name!: string;

  @ApiProperty({ example: 'Sistema de gestión de proyectos EVM' })
  description!: string;

  @ApiProperty({ type: [ActivityResponseDto] })
  activities!: ActivityResponseDto[];

  @ApiProperty({ type: ProjectEvmSummaryResponseDto })
  evm!: ProjectEvmSummaryResponseDto;

  @ApiProperty({ example: '2026-12-15T20:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-15T20:00:00.000Z' })
  updatedAt!: string;
}

export class DeleteResultResponseDto {
  @ApiProperty({ example: true })
  deleted!: boolean;

  @ApiProperty({ example: '675f1a2b3c4d5e6f7a8b9c01' })
  id!: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ example: 'Validation failed' })
  message!: string | string[];

  @ApiProperty({ example: 'Bad Request' })
  error!: string;
}
