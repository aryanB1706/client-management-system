import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Pressable,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { ProjectRepositoryImpl } from '../../data/repositories/ProjectRepositoryImpl';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { router, useLocalSearchParams } from 'expo-router';
import { safeBack } from '../navigation/safeBack';

const projectRepository = new ProjectRepositoryImpl();

export default function AddEditProjectScreen() {
  const { id, client_id } = useLocalSearchParams<{ id?: string; client_id?: string }>();
  const isEditMode = !!id;

  const [name, setName] = useState('');
  const [quotationAmount, setQuotationAmount] = useState('');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [duration, setDuration] = useState('');
  const [status, setStatus] = useState<'Pending' | 'In Progress' | 'Completed'>('Pending');
  const [description, setDescription] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]> | null>(null);

  // Dynamic Frontend Calculation: remaining = quotation - advance
  const quoteFloat = parseFloat(quotationAmount) || 0;
  const advanceFloat = parseFloat(advancePaid) || 0;
  const remainingAmount = (quoteFloat - advanceFloat).toFixed(2);

  useEffect(() => {
    if (isEditMode) {
      const loadProject = async () => {
        setIsLoading(true);
        try {
          const project = await projectRepository.get(parseInt(id!));
          setName(project.name);
          setQuotationAmount(project.quotation_amount);
          setAdvancePaid(project.advance_paid);
          setDuration(project.duration);
          setStatus(project.status);
          setDescription(project.description || '');
        } catch (e) {
          Alert.alert('Error', 'Failed to load project details.');
          safeBack();
        } finally {
          setIsLoading(false);
        }
      };
      loadProject();
    }
  }, [id]);

  const handleSubmit = async () => {
    setErrors(null);
    if (!name.trim() || !quotationAmount.trim() || !duration.trim()) {
      Alert.alert('Validation Error', 'Project Name, Quotation Amount, and Duration are required fields.');
      return;
    }

    if (advanceFloat > quoteFloat) {
      Alert.alert('Validation Error', 'Advance paid cannot exceed quotation amount.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        client_id: isEditMode ? undefined : parseInt(client_id!),
        name: name.trim(),
        quotation_amount: quotationAmount,
        advance_paid: advancePaid,
        duration: duration.trim(),
        status,
        description: description.trim() || null,
      };

      if (isEditMode) {
        // Exclude client_id when updating project in Laravel
        await projectRepository.update(parseInt(id!), payload);
        Alert.alert('Success', 'Project updated successfully.');
      } else {
        await projectRepository.create(payload as any);
        Alert.alert('Success', 'Project created successfully.');
      }
      safeBack();
    } catch (err: any) {
      const valErrors = err.response?.data?.data;
      if (valErrors && typeof valErrors === 'object') {
        setErrors(valErrors);
      } else {
        const errMsg = err.response?.data?.message || err.message || 'An error occurred while saving project.';
        Alert.alert('Error', errMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectStatus = (selectedStatus: 'Pending' | 'In Progress' | 'Completed') => {
    setStatus(selectedStatus);
    setIsPickerVisible(false);
  };

  if (isLoading) {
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
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => safeBack()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Text style={styles.title}>{isEditMode ? 'Edit Project' : 'New Project'}</Text>
        </View>

        <View style={styles.formCard}>
          <Input
            label="Project Name *"
            placeholder="Mobile App Redesign"
            value={name}
            onChangeText={setName}
            editable={!isSubmitting}
            error={errors?.name?.[0]}
          />

          <View style={styles.row}>
            <View style={styles.flexHalf}>
              <Input
                label="Quotation Amount ($) *"
                placeholder="5000.00"
                value={quotationAmount}
                onChangeText={setQuotationAmount}
                editable={!isSubmitting}
                error={errors?.quotation_amount?.[0]}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.flexHalf}>
              <Input
                label="Advance Paid ($) *"
                placeholder="1500.00"
                value={advancePaid}
                onChangeText={setAdvancePaid}
                editable={!isSubmitting}
                error={errors?.advance_paid?.[0]}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Dynamic Stored Column frontend auto-calculation preview */}
          <View style={styles.calcPreviewCard}>
            <Text style={styles.calcPreviewLabel}>Remaining Amount (Auto-Calculated)</Text>
            <Text style={[styles.calcPreviewValue, parseFloat(remainingAmount) < 0 ? styles.calcNegative : null]}>
              ${remainingAmount}
            </Text>
          </View>

          <Input
            label="Project Duration *"
            placeholder="6 weeks / 2 months"
            value={duration}
            onChangeText={setDuration}
            editable={!isSubmitting}
            error={errors?.duration?.[0]}
          />

          {/* Premium custom status picker dropdown trigger */}
          <Text style={styles.pickerLabel}>Project Status *</Text>
          <Pressable
            style={[styles.pickerTrigger, isSubmitting && styles.pickerDisabled]}
            onPress={() => !isSubmitting && setIsPickerVisible(true)}
          >
            <Text style={styles.pickerTriggerText}>{status}</Text>
            <Text style={styles.pickerTriggerArrow}>▼</Text>
          </Pressable>

          <Input
            label="Description / Notes"
            placeholder="Scope description, deliverables, client feedback notes..."
            value={description}
            onChangeText={setDescription}
            editable={!isSubmitting}
            error={errors?.description?.[0]}
            multiline
            numberOfLines={4}
            style={styles.descriptionInput}
          />

          <Button
            title={isEditMode ? 'Save Changes' : 'Create Project'}
            onPress={handleSubmit}
            isLoading={isSubmitting}
            style={styles.submitBtn}
          />
        </View>
      </ScrollView>

      {/* Premium custom Status Picker bottom sheet modal */}
      <Modal
        visible={isPickerVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsPickerVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsPickerVisible(false)}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Select Project Status</Text>

            {(['Pending', 'In Progress', 'Completed'] as const).map((statusOption) => (
              <Pressable
                key={statusOption}
                style={[
                  styles.modalOption,
                  status === statusOption && styles.modalOptionSelected,
                ]}
                onPress={() => selectStatus(statusOption)}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    status === statusOption && styles.modalOptionTextSelected,
                  ]}
                >
                  {statusOption}
                </Text>
                {status === statusOption ? <Text style={styles.checkmark}>✓</Text> : null}
              </Pressable>
            ))}

            <Button
              title="Cancel"
              onPress={() => setIsPickerVisible(false)}
              variant="secondary"
              style={styles.modalCancelBtn}
            />
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 40,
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
  formCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  flexHalf: {
    flex: 1,
  },
  calcPreviewCard: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  calcPreviewLabel: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  calcPreviewValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#818cf8',
  },
  calcNegative: {
    color: '#ef4444',
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 8,
  },
  pickerTrigger: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pickerDisabled: {
    opacity: 0.6,
  },
  pickerTriggerText: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '600',
  },
  pickerTriggerArrow: {
    color: '#94a3b8',
    fontSize: 12,
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitBtn: {
    marginTop: 16,
  },
  centerLoader: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)', // Glassmorphism-style overlay
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  modalOptionSelected: {
    borderColor: '#6366f1',
    backgroundColor: '#1e293b',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '600',
  },
  modalOptionTextSelected: {
    color: '#ffffff',
  },
  checkmark: {
    color: '#6366f1',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalCancelBtn: {
    marginTop: 10,
  },
});
