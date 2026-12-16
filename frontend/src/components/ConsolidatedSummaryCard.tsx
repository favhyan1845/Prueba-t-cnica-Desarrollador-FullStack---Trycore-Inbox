import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { UI_COLORS } from '../constants/evm.constants';
import { ProjectEvmSummary } from '../types/evm.types';
import { formatCurrency } from '../utils/formatters';

interface ConsolidatedSummaryCardProps {
  summary: ProjectEvmSummary;
}

interface KpiItemProps {
  label: string;
  value: string;
  tone?: 'default' | 'positive' | 'negative';
}

function KpiItem({ label, value, tone = 'default' }: KpiItemProps): React.JSX.Element {
  const valueColor =
    tone === 'positive'
      ? UI_COLORS.SUCCESS
      : tone === 'negative'
        ? UI_COLORS.DANGER
        : UI_COLORS.TEXT_PRIMARY;

  return (
    <View style={styles.kpiBox}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

function resolveVarianceTone(value: number | null): 'default' | 'positive' | 'negative' {
  if (value === null || value === 0) {
    return 'default';
  }
  return value > 0 ? 'positive' : 'negative';
}

export function ConsolidatedSummaryCard({
  summary,
}: ConsolidatedSummaryCardProps): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Indicadores Consolidados del Proyecto</Text>
        <Text style={styles.counter}>
          {summary.activityCount} {summary.activityCount === 1 ? 'actividad' : 'actividades'}
        </Text>
      </View>

      <View style={styles.grid}>
        <KpiItem label="BAC (Presupuesto)" value={formatCurrency(summary.bac)} />
        <KpiItem label="PV (Planificado)" value={formatCurrency(summary.pv)} />
        <KpiItem label="EV (Valor Ganado)" value={formatCurrency(summary.ev)} />
        <KpiItem label="AC (Costo Real)" value={formatCurrency(summary.ac)} />
        <KpiItem
          label="CV (Var. Costo)"
          value={formatCurrency(summary.cv)}
          tone={resolveVarianceTone(summary.cv)}
        />
        <KpiItem
          label="SV (Var. Cronograma)"
          value={formatCurrency(summary.sv)}
          tone={resolveVarianceTone(summary.sv)}
        />
        <KpiItem label="EAC (Est. Final)" value={formatCurrency(summary.eac)} />
        <KpiItem
          label="VAC (Var. Final)"
          value={formatCurrency(summary.vac)}
          tone={resolveVarianceTone(summary.vac)}
        />
      </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: UI_COLORS.TEXT_PRIMARY,
  },
  counter: {
    fontSize: 12,
    fontWeight: '600',
    color: UI_COLORS.TEXT_MUTED,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiBox: {
    flexGrow: 1,
    minWidth: 145,
    backgroundColor: UI_COLORS.BACKGROUND,
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: UI_COLORS.TEXT_MUTED,
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '700',
  },
});
