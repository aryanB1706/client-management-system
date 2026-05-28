import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
} from 'react-native';
import { NoteRepositoryImpl } from '../../data/repositories/NoteRepositoryImpl';
import { ProjectRepositoryImpl } from '../../data/repositories/ProjectRepositoryImpl';
import { Note } from '../../domain/entities/Note';
import { Project } from '../../domain/entities/Project';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { router, useLocalSearchParams } from 'expo-router';
import { safeBack } from '../navigation/safeBack';

const noteRepository = new NoteRepositoryImpl();
const projectRepository = new ProjectRepositoryImpl();

export default function NotesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = parseInt(id);

  const [project, setProject] = useState<Project | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNoteText, setNewNoteText] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [isMoreLoading, setIsMoreLoading] = useState(false);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      const projectData = await projectRepository.get(projectId);
      setProject(projectData);

      const notesData = await noteRepository.list(projectId, 1);
      setNotes(notesData.items);
      setPage(notesData.pagination.current_page);
      setLastPage(notesData.pagination.last_page);
    } catch (e) {
      Alert.alert('Error', 'Failed to load notes data.');
      safeBack();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [id]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const notesData = await noteRepository.list(projectId, 1);
      setNotes(notesData.items);
      setPage(notesData.pagination.current_page);
      setLastPage(notesData.pagination.last_page);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLoadMore = async () => {
    if (page < lastPage && !isMoreLoading) {
      setIsMoreLoading(true);
      try {
        const notesData = await noteRepository.list(projectId, page + 1);
        setNotes((prev) => [...prev, ...notesData.items]);
        setPage(notesData.pagination.current_page);
      } catch (e) {
        console.error(e);
      } finally {
        setIsMoreLoading(false);
      }
    };
  };

  const handleAddNote = async () => {
    if (!newNoteText.trim()) {
      Alert.alert('Validation Error', 'Note text cannot be empty.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newNote = await noteRepository.create(projectId, newNoteText.trim());
      // Append the newly created note at the top of the list reactively
      setNotes((prev) => [newNote, ...prev]);
      setNewNoteText('');
      Alert.alert('Success', 'Note added successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to add note.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch (e) {
      return dateString;
    }
  };

  const renderNoteItem = ({ item }: { item: Note }) => (
    <View style={styles.noteCard}>
      <Text style={styles.noteText}>{item.text}</Text>
      <Text style={styles.noteDate}>{formatDate(item.created_at)}</Text>
    </View>
  );

  const renderFooterLoader = () => {
    if (!isMoreLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#6366f1" />
      </View>
    );
  };

  if (isLoading || !project) {
    return (
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => safeBack()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>Project Notes</Text>
          <Text style={styles.projectSubtitle} numberOfLines={1}>{project.name}</Text>
        </View>
      </View>

      <FlatList
        data={notes}
        renderItem={renderNoteItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#6366f1"
            colors={['#6366f1']}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.2}
        ListFooterComponent={renderFooterLoader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No notes added yet.</Text>
            <Text style={styles.emptySubtext}>Add a note below to record meetings, feedback, or logs.</Text>
          </View>
        }
      />

      {/* Static adding input form block at bottom */}
      <View style={styles.addNoteForm}>
        <Input
          label="New Note text *"
          placeholder="E.g., Client approved wireframes..."
          value={newNoteText}
          onChangeText={setNewNoteText}
          editable={!isSubmitting}
          multiline
          numberOfLines={2}
          style={styles.noteInput}
        />
        <Button
          title="Add Note"
          onPress={handleAddNote}
          isLoading={isSubmitting}
          style={styles.addNoteBtn}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 16,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  backText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '700',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
  },
  projectSubtitle: {
    fontSize: 13,
    color: '#818cf8',
    fontWeight: '600',
    marginTop: 2,
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  noteCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  noteText: {
    fontSize: 15,
    color: '#cbd5e1',
    lineHeight: 22,
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  centerLoader: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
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
    paddingHorizontal: 24,
  },
  addNoteForm: {
    padding: 24,
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  noteInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  addNoteBtn: {
    marginTop: 8,
  },
});
