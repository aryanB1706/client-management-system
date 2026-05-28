import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { ClientRepositoryImpl } from '../../data/repositories/ClientRepositoryImpl';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { router, useLocalSearchParams } from 'expo-router';
import { safeBack } from '../navigation/safeBack';

const clientRepository = new ClientRepositoryImpl();

export default function AddEditClientScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditMode = !!id;

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]> | null>(null);

  useEffect(() => {
    if (isEditMode) {
      const loadClient = async () => {
        setIsLoading(true);
        try {
          const client = await clientRepository.get(parseInt(id!));
          setFullName(client.full_name);
          setPhoneNumber(client.phone_number);
          setEmail(client.email);
          setCompanyName(client.company_name || '');
          setAddress(client.address || '');
        } catch (e) {
          Alert.alert('Error', 'Failed to load client details.');
          safeBack();
        } finally {
          setIsLoading(false);
        }
      };
      loadClient();
    }
  }, [id]);

  const handleSubmit = async () => {
    setErrors(null);
    if (!fullName.trim() || !phoneNumber.trim() || !email.trim()) {
      Alert.alert('Validation Error', 'Full Name, Phone, and Email are required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim(),
        email: email.trim(),
        company_name: companyName.trim() || null,
        address: address.trim() || null,
      };

      if (isEditMode) {
        await clientRepository.update(parseInt(id!), payload);
        Alert.alert('Success', 'Client updated successfully.');
      } else {
        await clientRepository.create(payload);
        Alert.alert('Success', 'Client created successfully.');
      }
      safeBack();
    } catch (err: any) {
      // Handle Laravel Validation Errors (422)
      const valErrors = err.response?.data?.data;
      if (valErrors && typeof valErrors === 'object') {
        setErrors(valErrors);
      } else {
        const errMsg = err.response?.data?.message || err.message || 'An error occurred while saving client.';
        Alert.alert('Error', errMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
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
          <Text style={styles.title}>{isEditMode ? 'Edit Client' : 'New Client'}</Text>
        </View>

        <View style={styles.formCard}>
          <Input
            label="Full Name *"
            placeholder="John Doe"
            value={fullName}
            onChangeText={setFullName}
            editable={!isSubmitting}
            error={errors?.full_name?.[0]}
          />

          <Input
            label="Phone Number *"
            placeholder="+1 (555) 123-4567"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            editable={!isSubmitting}
            error={errors?.phone_number?.[0]}
            keyboardType="phone-pad"
          />

          <Input
            label="Email Address *"
            placeholder="john@example.com"
            value={email}
            onChangeText={setEmail}
            editable={!isSubmitting}
            error={errors?.email?.[0]}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Company Name"
            placeholder="ACME Corp (Optional)"
            value={companyName}
            onChangeText={setCompanyName}
            editable={!isSubmitting}
            error={errors?.company_name?.[0]}
          />

          <Input
            label="Address"
            placeholder="123 Main St, Suite 400 (Optional)"
            value={address}
            onChangeText={setAddress}
            editable={!isSubmitting}
            error={errors?.address?.[0]}
            multiline
            numberOfLines={3}
            style={styles.addressInput}
          />

          <Button
            title={isEditMode ? 'Save Changes' : 'Create Client'}
            onPress={handleSubmit}
            isLoading={isSubmitting}
            style={styles.submitBtn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Ensure ActivityIndicator is imported correctly in this file
import { ActivityIndicator, Pressable } from 'react-native';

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
    marginBottom: 32,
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
  addressInput: {
    height: 80,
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
});
