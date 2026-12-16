import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { CHART_LAYOUT, UI_COLORS } from '../constants/evm.constants';
import { ActivityWithEvm } from '../types/evm.types';
import { buildPvEvAcChartModel } from '../utils/chart-math';
import { formatCompactCurrency, truncateLabel } from '../utils/formatters';

interface PvEvAcBarChartProps {
  activities: ActivityWithEvm[];
}

export function PvEvAcBarChart({ activities }: PvEvAcBarChartProps): React.JSX.Element {
  const model = buildPvEvAcChartModel(activities);
  const baselineY = CHART_LAYOUT.PADDING_TOP + model.plotHeight;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Comparativa PV vs EV vs AC por Actividad</Text>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: UI_COLORS.CHART_PV }]} />
            <Text style={styles.legendText}>PV</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: UI_COLORS.CHART_EV }]} />
            <Text style={styles.legendText}>EV</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: UI_COLORS.CHART_AC }]} />
            <Text style={styles.legendText}>AC</Text>
          </View>
        </View>
      </View>

      {activities.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Agrega actividades para visualizar la comparación gráfica de PV, EV y AC.
          </Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <Svg width={model.svgWidth} height={CHART_LAYOUT.HEIGHT}>
            {model.ticks.map((tickValue) => {
              const ratio = model.maxValue > 0 ? tickValue / model.maxValue : 0;
              const y = baselineY - ratio * model.plotHeight;

              return (
                <G key={`tick-${tickValue}`}>
                  <Line
                    x1={CHART_LAYOUT.PADDING_LEFT}
                    y1={y}
                    x2={model.svgWidth - CHART_LAYOUT.PADDING_RIGHT}
                    y2={y}
                    stroke={UI_COLORS.CHART_GRID}
                    strokeWidth={1}
                  />
                  <SvgText
                    x={CHART_LAYOUT.PADDING_LEFT - 8}
                    y={y + 4}
                    fontSize={10}
                    fill={UI_COLORS.TEXT_MUTED}
                    textAnchor="end"
                  >
                    {formatCompactCurrency(tickValue)}
                  </SvgText>
                </G>
              );
            })}

            {model.points.map((point, index) => {
              const groupX = CHART_LAYOUT.PADDING_LEFT + index * CHART_LAYOUT.GROUP_WIDTH + 12;
              const pvX = groupX;
              const evX = groupX + CHART_LAYOUT.BAR_WIDTH + CHART_LAYOUT.BAR_GAP;
              const acX = evX + CHART_LAYOUT.BAR_WIDTH + CHART_LAYOUT.BAR_GAP;
              const centerX = evX + CHART_LAYOUT.BAR_WIDTH / 2;

              return (
                <G key={point.id}>
                  <Rect
                    x={pvX}
                    y={baselineY - point.pvHeight}
                    width={CHART_LAYOUT.BAR_WIDTH}
                    height={point.pvHeight}
                    rx={3}
                    fill={UI_COLORS.CHART_PV}
                  />
                  <Rect
                    x={evX}
                    y={baselineY - point.evHeight}
                    width={CHART_LAYOUT.BAR_WIDTH}
                    height={point.evHeight}
                    rx={3}
                    fill={UI_COLORS.CHART_EV}
                  />
                  <Rect
                    x={acX}
                    y={baselineY - point.acHeight}
                    width={CHART_LAYOUT.BAR_WIDTH}
                    height={point.acHeight}
                    rx={3}
                    fill={UI_COLORS.CHART_AC}
                  />
                  <SvgText
                    x={centerX}
                    y={baselineY + 18}
                    fontSize={11}
                    fontWeight="600"
                    fill={UI_COLORS.TEXT_SECONDARY}
                    textAnchor="middle"
                  >
                    {truncateLabel(point.label, CHART_LAYOUT.LABEL_MAX_CHARS)}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: UI_COLORS.SURFACE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: UI_COLORS.TEXT_PRIMARY,
  },
  legend: {
    flexDirection: 'row',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: UI_COLORS.TEXT_SECONDARY,
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: UI_COLORS.TEXT_MUTED,
    textAlign: 'center',
  },
});
