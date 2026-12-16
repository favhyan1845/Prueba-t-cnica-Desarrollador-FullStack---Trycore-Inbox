import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ActivitiesTable } from '../components/ActivitiesTable';
import { ActivityModal } from '../components/ActivityModal';
import { ConsolidatedSummaryCard } from '../components/ConsolidatedSummaryCard';
import { ProjectModal } from '../components/ProjectModal';
import { PvEvAcBarChart } from '../components/PvEvAcBarChart';
import { TrafficLightCard } from '../components/TrafficLightCard';
import { UI_COLORS } from '../constants/evm.constants';
import { evmApiClient } from '../services/api.client';
import {
  ActivityWithEvm,
  CreateActivityPayload,
  CreateProjectPayload,
  ProjectDetail,
  ProjectListItem,
} from '../types/evm.types';

function confirmAction(title: string, message: string, onConfirm: () => void): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: onConfirm },
  ]);
}

export function DashboardScreen(): React.JSX.Element {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [projectDetail, setProjectDetail] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [projectModalVisible, setProjectModalVisible] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDetail | null>(null);
  const [activityModalVisible, setActivityModalVisible] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityWithEvm | null>(null);

  const loadDashboard = useCallback(async (preferredId?: string | null): Promise<void> => {
    try {
      setLoading(true);
      setErrorBanner(null);

      const list = await evmApiClient.listProjects();
      setProjects(list);

      const targetId =
        preferredId && list.some((p) => p.id === preferredId) ? preferredId : (list[0]?.id ?? null);

      setSelectedProjectId(targetId);
      if (targetId) {
        const detail = await evmApiClient.getProject(targetId);
        setProjectDetail(detail);
      } else {
        setProjectDetail(null);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'No se pudo cargar el dashboard';
      setErrorBanner(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(null);
  }, [loadDashboard]);

  const handleSelectProject = async (id: string): Promise<void> => {
    setSelectedProjectId(id);
    try {
      setLoading(true);
      const detail = await evmApiClient.getProject(id);
      setProjectDetail(detail);
    } catch (error: unknown) {
      setErrorBanner(error instanceof Error ? error.message : 'Error al cargar el proyecto');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProject = async (payload: CreateProjectPayload): Promise<void> => {
    try {
      setSubmitting(true);
      setModalError(null);

      const saved = editingProject
        ? await evmApiClient.updateProject(editingProject.id, payload)
        : await evmApiClient.createProject(payload);

      setProjectModalVisible(false);
      await loadDashboard(saved.id);
    } catch (error: unknown) {
      setModalError(error instanceof Error ? error.message : 'No se pudo guardar el proyecto');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = (project: ProjectDetail): void => {
    confirmAction(
      'Eliminar proyecto',
      `¿Seguro que deseas eliminar "${project.name}" y todas sus actividades?`,
      () => {
        void (async () => {
          try {
            setLoading(true);
            await evmApiClient.deleteProject(project.id);
            await loadDashboard(null);
          } catch (error: unknown) {
            setErrorBanner(
              error instanceof Error ? error.message : 'No se pudo eliminar el proyecto',
            );
            setLoading(false);
          }
        })();
      },
    );
  };

  const handleSaveActivity = async (payload: CreateActivityPayload): Promise<void> => {
    if (!selectedProjectId) {
      return;
    }

    try {
      setSubmitting(true);
      setModalError(null);

      if (editingActivity) {
        await evmApiClient.updateActivity(editingActivity.id, payload);
      } else {
        await evmApiClient.createActivity(selectedProjectId, payload);
      }

      setActivityModalVisible(false);
      await loadDashboard(selectedProjectId);
    } catch (error: unknown) {
      setModalError(error instanceof Error ? error.message : 'No se pudo guardar la actividad');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteActivity = (activity: ActivityWithEvm): void => {
    confirmAction('Eliminar actividad', `¿Eliminar la actividad "${activity.name}"?`, () => {
      void (async () => {
        try {
          setLoading(true);
          await evmApiClient.deleteActivity(activity.id);
          await loadDashboard(selectedProjectId);
        } catch (error: unknown) {
          setErrorBanner(
            error instanceof Error ? error.message : 'No se pudo eliminar la actividad',
          );
          setLoading(false);
        }
      })();
    });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.appTitle}>Trycore EVM</Text>
            <Text style={styles.appSubtitle}>Gestión de Proyectos y Valor Ganado (PMI)</Text>
          </View>
          <View style={styles.topActions}>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => void loadDashboard(selectedProjectId)}
            >
              <Text style={styles.secondaryBtnText}>Actualizar</Text>
            </Pressable>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                setEditingProject(null);
                setModalError(null);
                setProjectModalVisible(true);
              }}
            >
              <Text style={styles.primaryBtnText}>+ Nuevo Proyecto</Text>
            </Pressable>
          </View>
        </View>

        {errorBanner ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{errorBanner}</Text>
          </View>
        ) : null}

        {projects.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.projectTabs}
          >
            {projects.map((project) => {
              const active = project.id === selectedProjectId;
              return (
                <Pressable
                  key={project.id}
                  style={[styles.projectChip, active && styles.projectChipActive]}
                  onPress={() => void handleSelectProject(project.id)}
                >
                  <Text style={[styles.projectChipText, active && styles.projectChipTextActive]}>
                    {project.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {loading ? (
          <View style={styles.centeredBox}>
            <ActivityIndicator size="large" color={UI_COLORS.PRIMARY} />
            <Text style={styles.loadingText}>Cargando indicadores EVM...</Text>
          </View>
        ) : !projectDetail ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No hay proyectos registrados</Text>
            <Text style={styles.emptySubtitle}>
              Crea tu primer proyecto para comenzar a registrar actividades y analizar CPI/SPI.
            </Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                setEditingProject(null);
                setModalError(null);
                setProjectModalVisible(true);
              }}
            >
              <Text style={styles.primaryBtnText}>+ Crear Primer Proyecto</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.dashboardBody}>
            <View style={styles.projectHeaderCard}>
              <View style={styles.projectHeaderInfo}>
                <Text style={styles.projectTitle}>{projectDetail.name}</Text>
                {projectDetail.description ? (
                  <Text style={styles.projectDesc}>{projectDetail.description}</Text>
                ) : null}
              </View>
              <View style={styles.projectHeaderActions}>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => {
                    setEditingProject(projectDetail);
                    setModalError(null);
                    setProjectModalVisible(true);
                  }}
                >
                  <Text style={styles.secondaryBtnText}>Editar Proyecto</Text>
                </Pressable>
                <Pressable
                  style={styles.dangerBtn}
                  onPress={() => handleDeleteProject(projectDetail)}
                >
                  <Text style={styles.dangerBtnText}>Eliminar</Text>
                </Pressable>
              </View>
            </View>

            <TrafficLightCard summary={projectDetail.evm} />
            <ConsolidatedSummaryCard summary={projectDetail.evm} />
            <PvEvAcBarChart activities={projectDetail.activities} />
            <ActivitiesTable
              activities={projectDetail.activities}
              onAddPress={() => {
                setEditingActivity(null);
                setModalError(null);
                setActivityModalVisible(true);
              }}
              onEditPress={(activity) => {
                setEditingActivity(activity);
                setModalError(null);
                setActivityModalVisible(true);
              }}
              onDeletePress={handleDeleteActivity}
            />
          </View>
        )}
      </ScrollView>

      <ProjectModal
        visible={projectModalVisible}
        editingProject={editingProject}
        submitting={submitting}
        serverError={modalError}
        onClose={() => setProjectModalVisible(false)}
        onSubmit={handleSaveProject}
      />

      <ActivityModal
        visible={activityModalVisible}
        editingActivity={editingActivity}
        submitting={submitting}
        serverError={modalError}
        onClose={() => setActivityModalVisible(false)}
        onSubmit={handleSaveActivity}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: UI_COLORS.BACKGROUND },
  scrollContent: {
    padding: 16,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  appTitle: { fontSize: 22, fontWeight: '800', color: UI_COLORS.TEXT_PRIMARY },
  appSubtitle: { fontSize: 13, color: UI_COLORS.TEXT_MUTED, marginTop: 2 },
  topActions: { flexDirection: 'row', gap: 8 },
  primaryBtn: {
    backgroundColor: UI_COLORS.PRIMARY,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  primaryBtnText: { color: UI_COLORS.SURFACE, fontWeight: '700', fontSize: 13 },
  secondaryBtn: {
    backgroundColor: UI_COLORS.SURFACE,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  secondaryBtnText: { color: UI_COLORS.TEXT_SECONDARY, fontWeight: '600', fontSize: 13 },
  dangerBtn: {
    backgroundColor: UI_COLORS.DANGER_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  dangerBtnText: { color: UI_COLORS.DANGER, fontWeight: '700', fontSize: 13 },
  errorBanner: {
    backgroundColor: UI_COLORS.DANGER_LIGHT,
    borderRadius: 10,
    padding: 12,
  },
  errorText: { color: UI_COLORS.DANGER, fontSize: 13, fontWeight: '600' },
  projectTabs: { gap: 8, paddingVertical: 2 },
  projectChip: {
    backgroundColor: UI_COLORS.SURFACE,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  projectChipActive: {
    backgroundColor: UI_COLORS.PRIMARY,
    borderColor: UI_COLORS.PRIMARY,
  },
  projectChipText: { fontSize: 13, fontWeight: '600', color: UI_COLORS.TEXT_SECONDARY },
  projectChipTextActive: { color: UI_COLORS.SURFACE },
  centeredBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: UI_COLORS.TEXT_MUTED },
  emptyCard: {
    backgroundColor: UI_COLORS.SURFACE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: UI_COLORS.TEXT_PRIMARY },
  emptySubtitle: { fontSize: 13, color: UI_COLORS.TEXT_MUTED, textAlign: 'center' },
  dashboardBody: { gap: 14 },
  projectHeaderCard: {
    backgroundColor: UI_COLORS.SURFACE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: UI_COLORS.BORDER,
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  projectHeaderInfo: { flex: 1, minWidth: 220 },
  projectTitle: { fontSize: 18, fontWeight: '700', color: UI_COLORS.TEXT_PRIMARY },
  projectDesc: { fontSize: 13, color: UI_COLORS.TEXT_SECONDARY, marginTop: 4 },
  projectHeaderActions: { flexDirection: 'row', gap: 8 },
});
