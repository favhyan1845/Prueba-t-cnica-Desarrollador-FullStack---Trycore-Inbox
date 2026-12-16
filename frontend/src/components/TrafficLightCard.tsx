import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TRAFFIC_LIGHT_PALETTE, TrafficLightColor, UI_COLORS } from '../constants/evm.constants';
import { ProjectEvmSummary } from '../types/evm.types';
import { formatIndex } from '../utils/formatters';

interface TrafficLightCardProps {
  summary: ProjectEvmSummary;
}

interface IndicatorCardProps {
  title: string;
  subtitle: string;
  value: number | null;
  interpretation: string;
  light: TrafficLightColor;
}

function IndicatorPanel({
  title,
  subtitle,
  value,
  interpretation,
  light,
}: IndicatorCardProps): React.JSX.Element {
  const palette = TRAFFIC_LIGHT_PALETTE[light];

  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: palette.badgeBg }]}>
          <View style={[styles.dot, { backgroundColor: palette.dot }]} />
          <Text style={[styles.badgeText, { color: palette.badgeText }]}>{palette.label}</Text>
        </View>
      </View>

      <Text style={styles.indexValue}>{formatIndex(value)}</Text>
      <Text style={styles.interpretation}>{interpretation}</Text>
    </View>
  );
}

export function TrafficLightCard({ summary }: TrafficLightCardProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <IndicatorPanel
        title="CPI — Costos"
        subtitle="EV / AC"
        value={summary.cpi}
        interpretation={summary.costInterpretation}
        light={summary.cpiLight}
      />
      <IndicatorPanel
        title="SPI — Cronograma"
        subtitle="EV / PV"
        value={summary.spi}
        interpretation={summary.scheduleInterpretation}
        light={summary.spiLight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  panel: {
    flex: 1,
    minWidth: 260,
    backgroundColor: UI_COLORS.SURFACE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    padding: 16,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: UI_COLORS.TEXT_PRIMARY,
  },
  subtitle: {
    fontSize: 12,
    color: UI_COLORS.TEXT_MUTED,
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  indexValue: {
    fontSize: 28,
    fontWeight: '800',
    color: UI_COLORS.TEXT_PRIMARY,
    marginBottom: 6,
  },
  interpretation: {
    fontSize: 13,
    color: UI_COLORS.TEXT_SECONDARY,
    lineHeight: 18,
  },
});
