import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '@ecom/shared';
import {useAuthStore} from '../store/authStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export function SignupScreen({navigation}: Props) {
  const {signup, isLoading} = useAuthStore();
  const [form, setForm] = useState({name: '', email: '', password: '', phone: ''});

  const update = (key: keyof typeof form) => (val: string) =>
    setForm(f => ({...f, [key]: val}));

  const handleSignup = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Missing fields', 'Name, email, and password are required.');
      return;
    }
    try {
      await signup(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
        form.phone.trim() || undefined,
      );
    } catch (err) {
      Alert.alert('Signup failed', (err as Error).message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Start shopping today</Text>

        <TextInput
          style={styles.input}
          placeholder="Full name *"
          placeholderTextColor="#999"
          value={form.name}
          onChangeText={update('name')}
        />
        <TextInput
          style={styles.input}
          placeholder="Email *"
          placeholderTextColor="#999"
          value={form.email}
          onChangeText={update('email')}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password * (min 6 characters)"
          placeholderTextColor="#999"
          value={form.password}
          onChangeText={update('password')}
          secureTextEntry
        />
        <TextInput
          style={styles.input}
          placeholder="Phone (optional)"
          placeholderTextColor="#999"
          value={form.phone}
          onChangeText={update('phone')}
          keyboardType="phone-pad"
        />

        <TouchableOpacity
          style={[styles.btn, isLoading && styles.btnDisabled]}
          onPress={handleSignup}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Create Account</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => navigation.replace('Login')}>
          <Text style={styles.linkText}>
            Already have an account?{' '}
            <Text style={styles.link}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  inner: {justifyContent: 'center', padding: 28, flexGrow: 1},
  title: {fontSize: 30, fontWeight: '700', color: '#1a1a1a', marginBottom: 6},
  subtitle: {fontSize: 15, color: '#888', marginBottom: 36},
  input: {
    borderWidth: 0.5,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 14,
    color: '#1a1a1a',
  },
  btn: {
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  btnDisabled: {opacity: 0.6},
  btnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  linkRow: {marginTop: 24, alignItems: 'center'},
  linkText: {fontSize: 14, color: '#888'},
  link: {color: '#6C63FF', fontWeight: '600'},
});
