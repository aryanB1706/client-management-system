import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { ClientRepositoryImpl } from '../../data/repositories/ClientRepositoryImpl';
import { ProjectRepositoryImpl } from '../../data/repositories/ProjectRepositoryImpl';
import { Client } from '../../domain/entities/Client';
import { Project } from '../../domain/entities/Project';
import { Button } from '../components/Button';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { safeBack } from '../navigation/safeBack';

const clientRepository = new ClientRepositoryImpl();
const projectRepository = new ProjectRepositoryImpl();
const statusFilters = ['All', 'Pending', 'In Progress', 'Completed'] as const;
type ProjectStatusFilter = (typeof statusFilters)[number];

export default function ClientDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clientId = parseInt(id);

  const [client, setClient] = useState<Client | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeletingClient, setIsDeletingClient] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<ProjectStatusFilter>('All');
  const [projectPage, setProjectPage] = useState(1);
  const [projectLastPage, setProjectLastPage] = useState(1);
  const [isMoreProjectsLoading, setIsMoreProjectsLoading] = useState(false);

  const loadClientData = async () => {
    try {
      setIsLoading(true);
      const clientData = await clientRepository.get(clientId);
      setClient(clientData);

      const projectsData = await projectRepository.list(
        clientId,
        statusFilter === 'All' ? undefined : statusFilter,
        1
      );
      setProjects(projectsData.items);
      setProjectPage(projectsData.pagination.current_page);
      setProjectLastPage(projectsData.pagination.last_page);
    } catch (e) {
      Alert.alert('Error', 'Failed to load client details.');
      safeBack();
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadClientData();
    }, [id, statusFilter])
  );

  const notify = (title: string, message: string) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.alert(`${title}\n\n${message}`);
      return;
    }

    Alert.alert(title, message);
  };

  const confirmAction = (title: string, message: string, onConfirm: () => void) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm(`${title}\n\n${message}`)) {
        onConfirm();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onConfirm },
    ]);
  };

  const getErrorMessage = (error: any, fallback: string) => {
    return error?.response?.data?.message || error?.message || fallback;
  };

  const handleDeleteClient = () => {
    confirmAction(
      'Delete Client',
      'Are you sure you want to delete this client? All associated projects and notes will be deleted permanently.',
      async () => {
        setIsDeletingClient(true);
        try {
          await clientRepository.delete(clientId);
          notify('Success', 'Client deleted successfully.');
          safeBack();
        } catch (e: any) {
          notify('Error', getErrorMessage(e, 'Failed to delete client.'));
        } finally {
          setIsDeletingClient(false);
        }
      }
    );
  };

  const handleDeleteProject = (projectId: number) => {
    confirmAction(
      'Delete Project',
      'Are you sure you want to delete this project and all of its notes?',
      async () => {
        setDeletingProjectId(projectId);
        try {
          await projectRepository.delete(projectId);
          notify('Success', 'Project deleted successfully.');
          const projectsData = await projectRepository.list(
            clientId,
            statusFilter === 'All' ? undefined : statusFilter,
            1
          );
          setProjects(projectsData.items);
          setProjectPage(projectsData.pagination.current_page);
          setProjectLastPage(projectsData.pagination.last_page);
        } catch (e: any) {
          notify('Error', getErrorMessage(e, 'Failed to delete project.'));
        } finally {
          setDeletingProjectId(null);
        }
      }
    );
  };

  const handleLoadMoreProjects = async () => {
    if (projectPage >= projectLastPage || isMoreProjectsLoading) return;

    setIsMoreProjectsLoading(true);
    try {
      const projectsData = await projectRepository.list(
        clientId,
        statusFilter === 'All' ? undefined : statusFilter,
        projectPage + 1
      );
      setProjects((prev) => [...prev, ...projectsData.items]);
      setProjectPage(projectsData.pagination.current_page);
      setProjectLastPage(projectsData.pagination.last_page);
    } catch (e: any) {
      notify('Error', getErrorMessage(e, 'Failed to load more projects.'));
    } finally {
      setIsMoreProjectsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return { bg: '#10b981', text: '#ffffff' };
      case 'In Progress':
        return { bg: '#3b82f6', text: '#ffffff' };
      default:
        return { bg: '#f59e0b', text: '#ffffff' };
    }
  };

  if (isLoading || !client) {
    return (
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => safeBack()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Client Profile</Text>
      </View>

      <View style={styles.profileCard}>
        <Text style={styles.profileName}>{client.full_name}</Text>
        {client.company_name ? <Text style={styles.profileCompany}>{client.company_name}</Text> : null}

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoVal}>{client.email}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone</Text>
          <Text style={styles.infoVal}>{client.phone_number}</Text>
        </View>

        {client.address ? (
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValAddress}>{client.address}</Text>
          </View>
        ) : null}

        <View style={styles.actionRow}>
          <Button
            title="Edit Client"
            onPress={() => router.push(`/client/add-edit?id=${client.id}`)}
            variant="secondary"
            style={styles.actionBtn}
          />
          <Button
            title={isDeletingClient ? 'Deleting...' : 'Delete Client'}
            onPress={handleDeleteClient}
            variant="danger"
            disabled={isDeletingClient}
            style={styles.actionBtn}
          />
        </View>
      </View>

      <View style={styles.projectsSection}>
        <View style={styles.projectsHeader}>
          <Text style={styles.projectsTitle}>
            Projects ({projects.length})
          </Text>
          <Pressable
            style={styles.addProjectBtn}
            onPress={() => router.push(`/project/add-edit?client_id=${client.id}`)}
          >
            <Text style={styles.addProjectText}>+ Add Project</Text>
          </Pressable>
        </View>

        <View style={styles.filterRow}>
          {statusFilters.map((filter) => (
            <Pressable
              key={filter}
              style={[
                styles.filterChip,
                statusFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => setStatusFilter(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === filter && styles.filterChipTextActive,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </View>

        {projects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {statusFilter === 'All' ? 'No projects added yet.' : `No ${statusFilter.toLowerCase()} projects.`}
            </Text>
            <Text style={styles.emptySubtext}>
              {statusFilter === 'All'
                ? 'Create a project to start tracking quotations, advances, and notes.'
                : 'Switch filters or update a project status to see it here.'}
            </Text>
          </View>
        ) : (
          projects.map((project) => {
            const colors = getStatusColor(project.status);
            return (
              <View key={project.id} style={styles.projectCard}>
                <View style={styles.projectHeaderRow}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  <View style={[styles.statusPill, { backgroundColor: colors.bg }]}>
                    <Text style={[styles.statusText, { color: colors.text }]}>{project.status}</Text>
                  </View>
                </View>

                <View style={styles.projectDetailGrid}>
                  <View style={styles.detailCol}>
                    <Text style={styles.detailLabel}>Quotation</Text>
                    <Text style={styles.detailVal}>${project.quotation_amount}</Text>
                  </View>

                  <View style={styles.detailCol}>
                    <Text style={styles.detailLabel}>Paid</Text>
                    <Text style={styles.detailVal}>${project.advance_paid}</Text>
                  </View>

                  <View style={styles.detailCol}>
                    <Text style={styles.detailLabel}>Remaining</Text>
                    <Text style={[styles.detailVal, styles.remainingVal]}>${project.remaining_amount}</Text>
                  </View>
                </View>

                {project.duration ? (
                  <View style={styles.durationRow}>
                    <Text style={styles.durationLabel}>Duration: </Text>
                    <Text style={styles.durationVal}>{project.duration}</Text>
                  </View>
                ) : null}

                <View style={styles.projectFooterRow}>
                  <Pressable
                    style={styles.notesBtn}
                    onPress={() => router.push(`/project/${project.id}/notes`)}
                  >
                    <Text style={styles.notesBtnText}>View Notes History</Text>
                  </Pressable>

                  <View style={styles.projectActionIcons}>
                    <Pressable
                      style={styles.iconEdit}
                      onPress={() => router.push(`/project/add-edit?id=${project.id}`)}
                    >
                      <Text style={styles.iconText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.iconDelete,
                        deletingProjectId === project.id && styles.iconDisabled,
                      ]}
                      onPress={() => handleDeleteProject(project.id)}
                      disabled={deletingProjectId === project.id}
                    >
                      <Text style={styles.iconTextDanger}>
                        {deletingProjectId === project.id ? 'Deleting...' : 'Delete'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })
        )}

        {projectPage < projectLastPage ? (
          <Pressable
            style={[styles.loadMoreBtn, isMoreProjectsLoading && styles.loadMoreBtnDisabled]}
            onPress={handleLoadMoreProjects}
            disabled={isMoreProjectsLoading}
          >
            {isMoreProjectsLoading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.loadMoreText}>
                Load More Projects ({projectPage}/{projectLastPage})
              </Text>
            )}
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    marginRight: 16,
  },
  backText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#f8fafc',
  },
  profileCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 32,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 4,
  },
  profileCompany: {
    fontSize: 14,
    color: '#818cf8',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoCol: {
    flexDirection: 'column',
    marginBottom: 12,
    marginTop: 4,
  },
  infoLabel: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
  },
  infoVal: {
    fontSize: 14,
    color: '#cbd5e1',
    fontWeight: '600',
  },
  infoValAddress: {
    fontSize: 14,
    color: '#cbd5e1',
    fontWeight: '500',
    marginTop: 6,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
  projectsSection: {
    width: '100%',
  },
  projectsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  projectsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#cbd5e1',
  },
  addProjectBtn: {
    backgroundColor: '#6366f1',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  addProjectText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#0f172a',
  },
  filterChipActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  filterChipText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  emptyCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#cbd5e1',
    marginBottom: 6,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },
  projectCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  projectHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    flex: 1,
    marginRight: 8,
  },
  statusPill: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  projectDetailGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  detailCol: {
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
    marginBottom: 4,
  },
  detailVal: {
    fontSize: 14,
    color: '#cbd5e1',
    fontWeight: '700',
  },
  remainingVal: {
    color: '#818cf8',
  },
  durationRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  durationLabel: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
  },
  durationVal: {
    fontSize: 13,
    color: '#cbd5e1',
    fontWeight: '600',
  },
  projectFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 12,
    marginTop: 4,
  },
  notesBtn: {
    paddingVertical: 6,
  },
  notesBtnText: {
    color: '#818cf8',
    fontSize: 13,
    fontWeight: '700',
  },
  projectActionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconEdit: {
    paddingVertical: 4,
  },
  iconText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  iconDelete: {
    paddingVertical: 4,
  },
  iconDisabled: {
    opacity: 0.5,
  },
  iconTextDanger: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '700',
  },
  loadMoreBtn: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    minHeight: 44,
  },
  loadMoreBtnDisabled: {
    opacity: 0.6,
  },
  loadMoreText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  centerLoader: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
