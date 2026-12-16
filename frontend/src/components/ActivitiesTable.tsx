import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TRAFFIC_LIGHT_PALETTE, TrafficLightColor, UI_COLORS } from '../constants/evm.constants';
import { ActivityWithEvm } from '../types/evm.types';
import { formatCurrency, formatIndex, formatPercentage } from '../utils/formatters';

interface ActivitiesTableProps {
  activities: ActivityWithEvm[];
  onAddPress: () => void;
  onEditPress: (activity: ActivityWithEvm) => void;
  onDeletePress: (activity: ActivityWithEvm) => void;
}

interface IndexPillProps {
  value: number | null;
  light: TrafficLightColor;
}

function IndexPill({ value, light }: IndexPillProps): React.JSX.Element {
  const palette = TRAFFIC_LIGHT_PALETTE[light];
  return (
    <View style={[styles.pill, { backgroundColor: palette.badgeBg }]}>
      <View style={[styles.pillDot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.pillText, { color: palette.badgeText }]}>{formatIndex(value)}</Text>
    </View>
  );
}

export function ActivitiesTable({
  activities,
  onAddPress,
  onEditPress,
  onDeletePress,
}: ActivitiesTableProps): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Actividades e Indicadores EVM</Text>
        <Pressable style={styles.addButton} onPress={onAddPress}>
          <Text style={styles.addButtonText}>+ Nueva Actividad</Text>
        </Pressable>
      </View>

      {activities.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Este proyecto aún no tiene actividades. Crea la primera para calcular los indicadores
            EVM.
          </Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, styles.colName]}>Actividad</Text>
              <Text style={[styles.headerCell, styles.colNum]}>BAC</Text>
              <Text style={[styles.headerCell, styles.colPct]}>% Plan</Text>
              <Text style={[styles.headerCell, styles.colPct]}>% Real</Text>
              <Text style={[styles.headerCell, styles.colNum]}>AC</Text>
              <Text style={[styles.headerCell, styles.colNum]}>PV</Text>
              <Text style={[styles.headerCell, styles.colNum]}>EV</Text>
              <Text style={[styles.headerCell, styles.colNum]}>CV</Text>
              <Text style={[styles.headerCell, styles.colNum]}>SV</Text>
              <Text style={[styles.headerCell, styles.colIndex]}>CPI</Text>
              <Text style={[styles.headerCell, styles.colIndex]}>SPI</Text>
              <Text style={[styles.headerCell, styles.colNum]}>EAC</Text>
              <Text style={[styles.headerCell, styles.colNum]}>VAC</Text>
              <Text style={[styles.headerCell, styles.colActions]}>Acciones</Text>
            </View>

            {activities.map((activity) => (
              <View key={activity.id} style={styles.row}>
                <Text style={[styles.cell, styles.colName, styles.nameText]} numberOfLines={2}>
                  {activity.name}
                </Text>
                <Text style={[styles.cell, styles.colNum]}>{formatCurrency(activity.bac)}</Text>
                <Text style={[styles.cell, styles.colPct]}>
                  {formatPercentage(activity.plannedProgress)}
                </Text>
                <Text style={[styles.cell, styles.colPct]}>
                  {formatPercentage(activity.actualProgress)}
                </Text>
                <Text style={[styles.cell, styles.colNum]}>
                  {formatCurrency(activity.actualCost)}
                </Text>
                <Text style={[styles.cell, styles.colNum]}>{formatCurrency(activity.evm.pv)}</Text>
                <Text style={[styles.cell, styles.colNum]}>{formatCurrency(activity.evm.ev)}</Text>
                <Text
                  style={[
                    styles.cell,
                    styles.colNum,
                    activity.evm.cv < 0 ? styles.negative : styles.positive,
                  ]}
                >
                  {formatCurrency(activity.evm.cv)}
                </Text>
                <Text
                  style={[
                    styles.cell,
                    styles.colNum,
                    activity.evm.sv < 0 ? styles.negative : styles.positive,
                  ]}
                >
                  {formatCurrency(activity.evm.sv)}
                </Text>
                <View style={styles.colIndex}>
                  <IndexPill value={activity.evm.cpi} light={activity.evm.cpiLight} />
                </View>
                <View style={styles.colIndex}>
                  <IndexPill value={activity.evm.spi} light={activity.evm.spiLight} />
                </View>
                <Text style={[styles.cell, styles.colNum]}>{formatCurrency(activity.evm.eac)}</Text>
                <Text
                  style={[
                    styles.cell,
                    styles.colNum,
                    activity.evm.vac !== null && activity.evm.vac < 0
                      ? styles.negative
                      : styles.positive,
                  ]}
                >
                  {formatCurrency(activity.evm.vac)}
                </Text>
                <View style={[styles.colActions, styles.actionsRow]}>
                  <Pressable style={styles.editBtn} onPress={() => onEditPress(activity)}>
                    <Text style={styles.editBtnText}>Editar</Text>
                  </Pressable>
                  <Pressable style={styles.deleteBtn} onPress={() => onDeletePress(activity)}>
                    <Text style={styles.deleteBtnText}>Eliminar</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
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
  addButton: {
    backgroundColor: UI_COLORS.PRIMARY,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: UI_COLORS.SURFACE,
    fontWeight: '700',
    fontSize: 13,
  },
  emptyBox: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: UI_COLORS.TEXT_MUTED,
    textAlign: 'center',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: UI_COLORS.SURFACE_MUTED,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  headerCell: {
    fontSize: 12,
    fontWeight: '700',
    color: UI_COLORS.TEXT_SECONDARY,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: UI_COLORS.BORDER,
    alignItems: 'center',
  },
  cell: {
    fontSize: 12,
    color: UI_COLORS.TEXT_PRIMARY,
  },
  nameText: { fontWeight: '600' },
  colName: { width: 170, paddingRight: 8 },
  colNum: { width: 96, textAlign: 'right', paddingRight: 8 },
  colPct: { width: 64, textAlign: 'right', paddingRight: 8 },
  colIndex: { width: 88, alignItems: 'center', justifyContent: 'center' },
  colActions: { width: 136, paddingLeft: 8 },
  positive: { color: UI_COLORS.SUCCESS, fontWeight: '600' },
  negative: { color: UI_COLORS.DANGER, fontWeight: '600' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 5,
  },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 11, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: 6 },
  editBtn: {
    backgroundColor: UI_COLORS.PRIMARY_LIGHT,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  editBtnText: { fontSize: 11, fontWeight: '700', color: UI_COLORS.PRIMARY },
  deleteBtn: {
    backgroundColor: UI_COLORS.DANGER_LIGHT,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  deleteBtnText: { fontSize: 11, fontWeight: '700', color: UI_COLORS.DANGER },
});
