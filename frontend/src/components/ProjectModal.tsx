import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { UI_COLORS } from '../constants/evm.constants';
import { CreateProjectPayload, ProjectDetail } from '../types/evm.types';
import { validateProjectForm } from '../utils/validators';

interface ProjectModalProps {
  visible: boolean;
  editingProject: ProjectDetail | null;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateProjectPayload) => Promise<void>;
}

export function ProjectModal({
  visible,
  editingProject,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: ProjectModalProps): React.JSX.Element {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(editingProject?.name ?? '');
      setDescription(editingProject?.description ?? '');
      setLocalError(null);
    }
  }, [visible, editingProject]);

  const handleSave = async (): Promise<void> => {
    const validation = validateProjectForm({ name, description });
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
          <Text style={styles.title}>{editingProject ? 'Editar Proyecto' : 'Nuevo Proyecto'}</Text>

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Nombre del proyecto *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej: Plataforma Trycore EVM"
            editable={!submitting}
          />

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            placeholder="Alcance breve del proyecto"
            multiline
            numberOfLines={3}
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
    maxWidth: 460,
    backgroundColor: UI_COLORS.SURFACE,
    borderRadius: 14,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: UI_COLORS.TEXT_PRIMARY,
    marginBottom: 14,
  },
  errorBanner: {
    backgroundColor: UI_COLORS.DANGER_LIGHT,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: UI_COLORS.DANGER,
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: UI_COLORS.TEXT_SECONDARY,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: UI_COLORS.TEXT_PRIMARY,
    backgroundColor: UI_COLORS.BACKGROUND,
    marginBottom: 14,
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: UI_COLORS.SURFACE_MUTED,
  },
  cancelBtnText: {
    color: UI_COLORS.TEXT_SECONDARY,
    fontWeight: '600',
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: UI_COLORS.PRIMARY,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: UI_COLORS.SURFACE,
    fontWeight: '700',
  },
});
