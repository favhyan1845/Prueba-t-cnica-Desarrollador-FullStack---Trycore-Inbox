import {
  COST_INTERPRETATIONS,
  CostStatus,
  EMPTY_PROJECT_COST_INTERPRETATION,
  EMPTY_PROJECT_SCHEDULE_INTERPRETATION,
  SCHEDULE_INTERPRETATIONS,
  ScheduleStatus,
  TrafficLightColor,
  ZERO_PROGRESS_OVER_BUDGET_INTERPRETATION,
} from '@app/shared';
import { EvmCalculatorService } from './evm-calculator.service';

describe('EvmCalculatorService', () => {
  let service: EvmCalculatorService;

  beforeEach(() => {
    service = new EvmCalculatorService();
  });

  describe('calculateActivityMetrics', () => {
    it('Scenario 1: should compute healthy activity metrics (under budget and ahead)', () => {
      const result = service.calculateActivityMetrics({
        bac: 10000,
        plannedProgress: 50,
        actualProgress: 60,
        actualCost: 4800,
      });

      expect(result).toEqual({
        bac: 10000,
        pv: 5000,
        ev: 6000,
        ac: 4800,
        cv: 1200,
        sv: 1000,
        cpi: 1.25,
        spi: 1.2,
        eac: 8000,
        vac: 2000,
        costStatus: CostStatus.UNDER_BUDGET,
        scheduleStatus: ScheduleStatus.AHEAD_OF_SCHEDULE,
        costInterpretation: COST_INTERPRETATIONS[CostStatus.UNDER_BUDGET],
        scheduleInterpretation: SCHEDULE_INTERPRETATIONS[ScheduleStatus.AHEAD_OF_SCHEDULE],
        cpiLight: TrafficLightColor.GREEN,
        spiLight: TrafficLightColor.GREEN,
      });
    });

    it('Scenario 2: should compute troubled activity metrics (over budget and behind)', () => {
      const result = service.calculateActivityMetrics({
        bac: 20000,
        plannedProgress: 60,
        actualProgress: 40,
        actualCost: 12000,
      });

      expect(result.pv).toBe(12000);
      expect(result.ev).toBe(8000);
      expect(result.cv).toBe(-4000);
      expect(result.sv).toBe(-4000);
      expect(result.cpi).toBe(0.6667);
      expect(result.spi).toBe(0.6667);
      expect(result.eac).toBe(30000);
      expect(result.vac).toBe(-10000);
      expect(result.costStatus).toBe(CostStatus.OVER_BUDGET);
      expect(result.scheduleStatus).toBe(ScheduleStatus.BEHIND_SCHEDULE);
      expect(result.cpiLight).toBe(TrafficLightColor.RED);
      expect(result.spiLight).toBe(TrafficLightColor.RED);
    });

    it('should evaluate exact on-budget and on-schedule baseline (CPI = 1, SPI = 1)', () => {
      const result = service.calculateActivityMetrics({
        bac: 10000,
        plannedProgress: 50,
        actualProgress: 50,
        actualCost: 5000,
      });

      expect(result.cv).toBe(0);
      expect(result.sv).toBe(0);
      expect(result.cpi).toBe(1);
      expect(result.spi).toBe(1);
      expect(result.eac).toBe(10000);
      expect(result.vac).toBe(0);
      expect(result.costStatus).toBe(CostStatus.ON_BUDGET);
      expect(result.scheduleStatus).toBe(ScheduleStatus.ON_SCHEDULE);
      expect(result.cpiLight).toBe(TrafficLightColor.GREEN);
      expect(result.spiLight).toBe(TrafficLightColor.GREEN);
    });

    it('Edge Case 4A: should return null CPI, EAC, VAC when AC = 0', () => {
      const result = service.calculateActivityMetrics({
        bac: 5000,
        plannedProgress: 20,
        actualProgress: 10,
        actualCost: 0,
      });

      expect(result.pv).toBe(1000);
      expect(result.ev).toBe(500);
      expect(result.cv).toBe(500);
      expect(result.sv).toBe(-500);
      expect(result.cpi).toBeNull();
      expect(result.spi).toBe(0.5);
      expect(result.eac).toBeNull();
      expect(result.vac).toBeNull();
      expect(result.costStatus).toBe(CostStatus.NO_DATA);
      expect(result.costInterpretation).toBe(COST_INTERPRETATIONS[CostStatus.NO_DATA]);
      expect(result.cpiLight).toBe(TrafficLightColor.GRAY);
      expect(result.spiLight).toBe(TrafficLightColor.RED);
    });

    it('Edge Case 4B: should return null SPI when PV = 0', () => {
      const result = service.calculateActivityMetrics({
        bac: 5000,
        plannedProgress: 0,
        actualProgress: 10,
        actualCost: 400,
      });

      expect(result.pv).toBe(0);
      expect(result.ev).toBe(500);
      expect(result.cv).toBe(100);
      expect(result.sv).toBe(500);
      expect(result.cpi).toBe(1.25);
      expect(result.spi).toBeNull();
      expect(result.eac).toBe(4000);
      expect(result.vac).toBe(1000);
      expect(result.scheduleStatus).toBe(ScheduleStatus.NO_DATA);
      expect(result.scheduleInterpretation).toBe(SCHEDULE_INTERPRETATIONS[ScheduleStatus.NO_DATA]);
      expect(result.spiLight).toBe(TrafficLightColor.GRAY);
    });

    it('Edge Case 4C: should handle 0% actual progress with AC > 0 safely without Infinity EAC', () => {
      const result = service.calculateActivityMetrics({
        bac: 5000,
        plannedProgress: 20,
        actualProgress: 0,
        actualCost: 1000,
      });

      expect(result.pv).toBe(1000);
      expect(result.ev).toBe(0);
      expect(result.cv).toBe(-1000);
      expect(result.sv).toBe(-1000);
      expect(result.cpi).toBe(0);
      expect(result.spi).toBe(0);
      expect(result.eac).toBeNull();
      expect(result.vac).toBeNull();
      expect(result.costStatus).toBe(CostStatus.OVER_BUDGET);
      expect(result.costInterpretation).toBe(ZERO_PROGRESS_OVER_BUDGET_INTERPRETATION);
      expect(result.cpiLight).toBe(TrafficLightColor.RED);
    });

    it('should classify yellow warning zone when 0.90 <= CPI/SPI < 1.0', () => {
      const result = service.calculateActivityMetrics({
        bac: 10000,
        plannedProgress: 100,
        actualProgress: 90,
        actualCost: 9500,
      });

      expect(result.cpi).toBe(0.9474);
      expect(result.spi).toBe(0.9);
      expect(result.cpiLight).toBe(TrafficLightColor.YELLOW);
      expect(result.spiLight).toBe(TrafficLightColor.YELLOW);
    });
  });

  describe('calculateProjectSummary', () => {
    it('Scenario 3: should consolidate totals across 3 activities instead of averaging CPI/SPI', () => {
      const summary = service.calculateProjectSummary([
        { bac: 10000, plannedProgress: 100, actualProgress: 100, actualCost: 9000 },
        { bac: 20000, plannedProgress: 80, actualProgress: 60, actualCost: 15000 },
        { bac: 10000, plannedProgress: 40, actualProgress: 50, actualCost: 4500 },
      ]);

      expect(summary).toEqual({
        bac: 40000,
        pv: 30000,
        ev: 27000,
        ac: 28500,
        cv: -1500,
        sv: -3000,
        cpi: 0.9474,
        spi: 0.9,
        eac: 42222.22,
        vac: -2222.22,
        costStatus: CostStatus.OVER_BUDGET,
        scheduleStatus: ScheduleStatus.BEHIND_SCHEDULE,
        costInterpretation: COST_INTERPRETATIONS[CostStatus.OVER_BUDGET],
        scheduleInterpretation: SCHEDULE_INTERPRETATIONS[ScheduleStatus.BEHIND_SCHEDULE],
        cpiLight: TrafficLightColor.YELLOW,
        spiLight: TrafficLightColor.YELLOW,
        hasActivities: true,
        activityCount: 3,
      });
    });

    it('Edge Case 4D: should return safe empty project summary when project has 0 activities', () => {
      const summary = service.calculateProjectSummary([]);

      expect(summary).toEqual({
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
      });
    });
  });
});
