import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';

import { router } from 'expo-router';
import { User, Mail, Lock, Phone, CreditCard, MapPin } from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { theme } from '../../constants/theme';
import { Picker } from '@react-native-picker/picker';

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    idNumber: '',
    idType: 'palestinian' as 'palestinian' | 'israeli',
    address: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!formData.name || !formData.email || !formData.password || !formData.phone || !formData.idNumber) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const result = await register({
        ...formData,
        role: 'user', // Always register as user through public registration
      });
      
      if (result.error) {
        Alert.alert('Error', result.error);
      } else {
        Alert.alert(
          'Success', 
          'Account created successfully! Please check your email to verify your account.',
          [{ text: 'OK', onPress: () => router.replace('/') }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to start ordering</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <User size={20} color={theme.colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="Full Name *"
              placeholderTextColor={theme.colors.placeholderText}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={!isLoading}
            />
          </View>

          <Text style={styles.helperText}>
            💡 Managers: Add [MGR] before your name or use @manager.com email
          </Text>

          <View style={styles.inputContainer}>
            <Mail size={20} color={theme.colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="Email *"
              placeholderTextColor={theme.colors.placeholderText}
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color={theme.colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="Password *"
              placeholderTextColor={theme.colors.placeholderText}
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Phone size={20} color={theme.colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="Phone Number *"
              placeholderTextColor={theme.colors.placeholderText}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              keyboardType="phone-pad"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <CreditCard size={20} color={theme.colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="ID Number *"
              placeholderTextColor={theme.colors.placeholderText}
              value={formData.idNumber}
              onChangeText={(text) => setFormData({ ...formData, idNumber: text })}
              editable={!isLoading}
            />
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>ID Type:</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={formData.idType}
                onValueChange={(value) => setFormData({ ...formData, idType: value })}
                enabled={!isLoading}
              >
                <Picker.Item label="Palestinian ID" value="palestinian" />
                <Picker.Item label="Israeli ID" value="israeli" />
              </Picker>
            </View>
          </View>



          <View style={styles.inputContainer}>
            <MapPin size={20} color={theme.colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="Delivery Address"
              placeholderTextColor={theme.colors.placeholderText}
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              multiline
              editable={!isLoading}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.back()}
          >
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkTextBold}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.lg,
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  form: {
    gap: theme.spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  input: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingLeft: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
    fontWeight: '500',
  },
  pickerContainer: {
    gap: theme.spacing.xs,
  },
  pickerLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  pickerWrapper: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  linkText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  linkTextBold: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 13,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight + '15',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginTop: -theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight + '30',
  },
});