import { Injectable } from '@nestjs/common';
import {
  COST_INTERPRETATIONS,
  CostStatus,
  EMPTY_PROJECT_COST_INTERPRETATION,
  EMPTY_PROJECT_SCHEDULE_INTERPRETATION,
  EVM_PRECISION,
  EvmActivityInput,
  EvmMetrics,
  ProjectEvmSummary,
  SCHEDULE_INTERPRETATIONS,
  ScheduleStatus,
  TRAFFIC_LIGHT_THRESHOLDS,
  TrafficLightColor,
  ZERO_PROGRESS_OVER_BUDGET_INTERPRETATION,
} from '@app/shared';

interface CostEvaluation {
  status: CostStatus;
  interpretation: string;
  light: TrafficLightColor;
}

interface ScheduleEvaluation {
  status: ScheduleStatus;
  interpretation: string;
  light: TrafficLightColor;
}

@Injectable()
export class EvmCalculatorService {
  calculateActivityMetrics(input: EvmActivityInput): EvmMetrics {
    const pv = this.computePlannedValue(input.bac, input.plannedProgress);
    const ev = this.computeEarnedValue(input.bac, input.actualProgress);

    return this.computeMetricsFromTotals(input.bac, pv, ev, input.actualCost);
  }

  calculateProjectSummary(activities: EvmActivityInput[]): ProjectEvmSummary {
    if (activities.length === 0) {
      return this.buildEmptyProjectSummary();
    }

    const totals = activities.reduce(
      (acc, activity) => ({
        bac: acc.bac + activity.bac,
        pv: acc.pv + this.computePlannedValue(activity.bac, activity.plannedProgress),
        ev: acc.ev + this.computeEarnedValue(activity.bac, activity.actualProgress),
        ac: acc.ac + activity.actualCost,
      }),
      { bac: 0, pv: 0, ev: 0, ac: 0 },
    );

    const metrics = this.computeMetricsFromTotals(
      totals.bac,
      totals.pv,
      totals.ev,
      totals.ac,
    );

    return {
      ...metrics,
      hasActivities: true,
      activityCount: activities.length,
    };
  }

  private computePlannedValue(bac: number, plannedProgress: number): number {
    return (plannedProgress / EVM_PRECISION.PERCENTAGE_DIVISOR) * bac;
  }

  private computeEarnedValue(bac: number, actualProgress: number): number {
    return (actualProgress / EVM_PRECISION.PERCENTAGE_DIVISOR) * bac;
  }

  private computeMetricsFromTotals(bac: number, pv: number, ev: number, ac: number): EvmMetrics {
    const cv = ev - ac;
    const sv = ev - pv;
    const rawCpi = this.calculateRatio(ev, ac);
    const rawSpi = this.calculateRatio(ev, pv);
    const rawEac = this.calculateEac(bac, rawCpi);
    const rawVac = rawEac !== null ? bac - rawEac : null;

    const costEval = this.evaluateCost(rawCpi, ev, ac);
    const scheduleEval = this.evaluateSchedule(rawSpi);

    return {
      bac: this.roundMonetary(bac),
      pv: this.roundMonetary(pv),
      ev: this.roundMonetary(ev),
      ac: this.roundMonetary(ac),
      cv: this.roundMonetary(cv),
      sv: this.roundMonetary(sv),
      cpi: rawCpi !== null ? this.roundIndex(rawCpi) : null,
      spi: rawSpi !== null ? this.roundIndex(rawSpi) : null,
      eac: rawEac !== null ? this.roundMonetary(rawEac) : null,
      vac: rawVac !== null ? this.roundMonetary(rawVac) : null,
      costStatus: costEval.status,
      scheduleStatus: scheduleEval.status,
      costInterpretation: costEval.interpretation,
      scheduleInterpretation: scheduleEval.interpretation,
      cpiLight: costEval.light,
      spiLight: scheduleEval.light,
    };
  }

  private calculateRatio(numerator: number, denominator: number): number | null {
    if (denominator <= 0) {
      return null;
    }
    return numerator / denominator;
  }

  private calculateEac(bac: number, rawCpi: number | null): number | null {
    if (rawCpi === null || rawCpi <= 0) {
      return null;
    }
    return bac / rawCpi;
  }

  private evaluateCost(rawCpi: number | null, ev: number, ac: number): CostEvaluation {
    if (rawCpi === null) {
      return {
        status: CostStatus.NO_DATA,
        interpretation: COST_INTERPRETATIONS[CostStatus.NO_DATA],
        light: TrafficLightColor.GRAY,
      };
    }

    if (ev === 0 && ac > 0) {
      return {
        status: CostStatus.OVER_BUDGET,
        interpretation: ZERO_PROGRESS_OVER_BUDGET_INTERPRETATION,
        light: TrafficLightColor.RED,
      };
    }

    if (rawCpi > EVM_PRECISION.BASE_EFFICIENCY) {
      return {
        status: CostStatus.UNDER_BUDGET,
        interpretation: COST_INTERPRETATIONS[CostStatus.UNDER_BUDGET],
        light: TrafficLightColor.GREEN,
      };
    }

    if (rawCpi === EVM_PRECISION.BASE_EFFICIENCY) {
      return {
        status: CostStatus.ON_BUDGET,
        interpretation: COST_INTERPRETATIONS[CostStatus.ON_BUDGET],
        light: TrafficLightColor.GREEN,
      };
    }

    return {
      status: CostStatus.OVER_BUDGET,
      interpretation: COST_INTERPRETATIONS[CostStatus.OVER_BUDGET],
      light: this.classifyDeficitLight(rawCpi),
    };
  }

  private evaluateSchedule(rawSpi: number | null): ScheduleEvaluation {
    if (rawSpi === null) {
      return {
        status: ScheduleStatus.NO_DATA,
        interpretation: SCHEDULE_INTERPRETATIONS[ScheduleStatus.NO_DATA],
        light: TrafficLightColor.GRAY,
      };
    }

    if (rawSpi > EVM_PRECISION.BASE_EFFICIENCY) {
      return {
        status: ScheduleStatus.AHEAD_OF_SCHEDULE,
        interpretation: SCHEDULE_INTERPRETATIONS[ScheduleStatus.AHEAD_OF_SCHEDULE],
        light: TrafficLightColor.GREEN,
      };
    }

    if (rawSpi === EVM_PRECISION.BASE_EFFICIENCY) {
      return {
        status: ScheduleStatus.ON_SCHEDULE,
        interpretation: SCHEDULE_INTERPRETATIONS[ScheduleStatus.ON_SCHEDULE],
        light: TrafficLightColor.GREEN,
      };
    }

    return {
      status: ScheduleStatus.BEHIND_SCHEDULE,
      interpretation: SCHEDULE_INTERPRETATIONS[ScheduleStatus.BEHIND_SCHEDULE],
      light: this.classifyDeficitLight(rawSpi),
    };
  }

  private classifyDeficitLight(indexValue: number): TrafficLightColor {
    return indexValue >= TRAFFIC_LIGHT_THRESHOLDS.YELLOW_MIN
      ? TrafficLightColor.YELLOW
      : TrafficLightColor.RED;
  }

  private buildEmptyProjectSummary(): ProjectEvmSummary {
    return {
      bac: 0,
      pv: 0,
      ev: 0,
      ac: 0,
      cv: 0,
      sv: 0,
      cpi: null,
      spi: null,
      eac: null,
      vac: null,
      costStatus: CostStatus.NO_DATA,
      scheduleStatus: ScheduleStatus.NO_DATA,
      costInterpretation: EMPTY_PROJECT_COST_INTERPRETATION,
      scheduleInterpretation: EMPTY_PROJECT_SCHEDULE_INTERPRETATION,
      cpiLight: TrafficLightColor.GRAY,
      spiLight: TrafficLightColor.GRAY,
      hasActivities: false,
      activityCount: 0,
    };
  }

  private roundMonetary(value: number): number {
    return this.roundTo(value, EVM_PRECISION.MONETARY_DECIMALS);
  }

  private roundIndex(value: number): number {
    return this.roundTo(value, EVM_PRECISION.INDEX_DECIMALS);
  }

  private roundTo(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
    return Object.is(rounded, -0) ? 0 : rounded;
  }
}
