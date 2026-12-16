import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { UI_COLORS } from '../constants/evm.constants';
import { ActivityWithEvm, CreateActivityPayload } from '../types/evm.types';
import { validateActivityForm } from '../utils/validators';

interface ActivityModalProps {
  visible: boolean;
  editingActivity: ActivityWithEvm | null;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateActivityPayload) => Promise<void>;
}

export function ActivityModal({
  visible,
  editingActivity,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: ActivityModalProps): React.JSX.Element {
  const [name, setName] = useState('');
  const [bac, setBac] = useState('');
  const [plannedProgress, setPlannedProgress] = useState('');
  const [actualProgress, setActualProgress] = useState('');
  const [actualCost, setActualCost] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(editingActivity?.name ?? '');
      setBac(editingActivity ? String(editingActivity.bac) : '');
      setPlannedProgress(editingActivity ? String(editingActivity.plannedProgress) : '');
      setActualProgress(editingActivity ? String(editingActivity.actualProgress) : '');
      setActualCost(editingActivity ? String(editingActivity.actualCost) : '');
      setLocalError(null);
    }
  }, [visible, editingActivity]);

  const handleSave = async (): Promise<void> => {
    const validation = validateActivityForm({
      name,
      bac,
      plannedProgress,
      actualProgress,
      actualCost,
    });
    if (!validation.valid) {
      setLocalError(validation.error);
      return;
    }

    setLocalError(null);
    await onSubmit(validation.data);
  };

  const errorMessage = localError ?? serverError;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>
              {editingActivity ? 'Editar Actividad' : 'Nueva Actividad'}
            </Text>

            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Nombre de la actividad *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ej: Desarrollo API REST NestJS"
              editable={!submitting}
            />

            <Text style={styles.label}>Presupuesto planificado (BAC) *</Text>
            <TextInput
              style={styles.input}
              value={bac}
              onChangeText={setBac}
              keyboardType="decimal-pad"
              placeholder="Ej: 20000"
              editable={!submitting}
            />

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>% Avance Planificado *</Text>
                <TextInput
                  style={styles.input}
                  value={plannedProgress}
                  onChangeText={setPlannedProgress}
                  keyboardType="decimal-pad"
                  placeholder="0 - 100"
                  editable={!submitting}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>% Avance Real *</Text>
                <TextInput
                  style={styles.input}
                  value={actualProgress}
                  onChangeText={setActualProgress}
                  keyboardType="decimal-pad"
                  placeholder="0 - 100"
                  editable={!submitting}
                />
              </View>
            </View>

            <Text style={styles.label}>Costo real incurrido (AC) *</Text>
            <TextInput
              style={styles.input}
              value={actualCost}
              onChangeText={setActualCost}
              keyboardType="decimal-pad"
              placeholder="Ej: 15000"
              editable={!submitting}
            />

            <View style={styles.actions}>
              <Pressable style={styles.cancelBtn} onPress={onClose} disabled={submitting}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, submitting && styles.disabledBtn]}
                onPress={() => void handleSave()}
                disabled={submitting}
              >
                <Text style={styles.saveBtnText}>{submitting ? 'Guardando...' : 'Guardar'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: UI_COLORS.SURFACE,
    borderRadius: 14,
    padding: 20,
  },
  title: { fontSize: 18, fontWeight: '700', color: UI_COLORS.TEXT_PRIMARY, marginBottom: 14 },
  errorBanner: {
    backgroundColor: UI_COLORS.DANGER_LIGHT,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { color: UI_COLORS.DANGER, fontSize: 13, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '600', color: UI_COLORS.TEXT_SECONDARY, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: UI_COLORS.TEXT_PRIMARY,
    backgroundColor: UI_COLORS.BACKGROUND,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', gap: 10 },
  halfField: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 6 },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: UI_COLORS.SURFACE_MUTED,
  },
  cancelBtnText: { color: UI_COLORS.TEXT_SECONDARY, fontWeight: '600' },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: UI_COLORS.PRIMARY,
  },
  disabledBtn: { opacity: 0.6 },
  saveBtnText: { color: UI_COLORS.SURFACE, fontWeight: '700' },
});
