import { CostStatus, ScheduleStatus, TrafficLightColor } from '../constants/evm.constants';
import { ActivityWithEvm } from '../types/evm.types';
import { buildPvEvAcChartModel } from './chart-math';

function makeActivity(
  id: string,
  name: string,
  pv: number,
  ev: number,
  ac: number,
): ActivityWithEvm {
  return {
    id,
    projectId: 'proj-1',
    name,
    bac: 10000,
    plannedProgress: 50,
    actualProgress: 50,
    actualCost: ac,
    evm: {
      bac: 10000,
      pv,
      ev,
      ac,
      cv: ev - ac,
      sv: ev - pv,
      cpi: ac > 0 ? ev / ac : null,
      spi: pv > 0 ? ev / pv : null,
      eac: null,
      vac: null,
      costStatus: CostStatus.ON_BUDGET,
      scheduleStatus: ScheduleStatus.ON_SCHEDULE,
      costInterpretation: '',
      scheduleInterpretation: '',
      cpiLight: TrafficLightColor.GREEN,
      spiLight: TrafficLightColor.GREEN,
    },
    createdAt: '',
    updatedAt: '',
  };
}

describe('buildPvEvAcChartModel', () => {
  it('should compute proportional bar heights and 5 axis ticks for activities', () => {
    const model = buildPvEvAcChartModel([
      makeActivity('1', 'Act A', 10000, 10000, 9000),
      makeActivity('2', 'Act B', 16000, 12000, 15000),
    ]);

    expect(model.maxValue).toBe(17600);
    expect(model.ticks).toHaveLength(5);
    expect(model.points).toHaveLength(2);
    expect(model.points[1].pvHeight).toBeGreaterThan(model.points[1].evHeight);
    expect(model.points[1].acHeight).toBeGreaterThan(model.points[1].evHeight);
  });

  it('should handle empty or all-zero activities safely', () => {
    const emptyModel = buildPvEvAcChartModel([]);
    expect(emptyModel.maxValue).toBe(100);
    expect(emptyModel.points).toHaveLength(0);

    const zeroModel = buildPvEvAcChartModel([makeActivity('1', 'Zero', 0, 0, 0)]);
    expect(zeroModel.points[0].pvHeight).toBe(0);
    expect(zeroModel.points[0].evHeight).toBe(0);
    expect(zeroModel.points[0].acHeight).toBe(0);
  });
});
