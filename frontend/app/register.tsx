import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ErrorMessage } from '../components/ErrorMessage';
import { InputField } from '../components/InputField';
import { PrimaryButton } from '../components/PrimaryButton';
import { getApiError } from '../services/api';
import { register } from '../services/authService';

export default function RegisterScreen() {
  const { width } = useWindowDimensions();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string; confirmPassword?: string }>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const nextErrors: typeof errors = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name (at least 2 characters).';
    else if (fullName.trim().length > 100) nextErrors.fullName = 'Full name must be 100 characters or fewer.';
    if (!email.trim()) nextErrors.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    else if (password.length > 128) nextErrors.password = 'Password must be 128 characters or fewer.';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    setApiError('');
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await register({ full_name: fullName.trim(), email: email.trim(), password });
      router.replace({
        pathname: '/login',
        params: { registered: '1', email: email.trim() },
      });
    } catch (error) {
      setApiError(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <View style={[styles.card, width > 700 ? styles.cardDesktop : null]}>
        <View style={styles.brand}>
          <View style={styles.logo}><Ionicons name="person-add" size={24} color="#FFFFFF" /></View>
          <View>
            <Text style={styles.brandName}>CREATE ACCOUNT</Text>
            <Text style={styles.brandTag}>Join Smart Transit</Text>
          </View>
        </View>
        <ErrorMessage message={apiError} />
        <View style={styles.form}>
          <InputField label="Full name" value={fullName} onChangeText={setFullName} error={errors.fullName} placeholder="Your full name" autoComplete="name" />
          <InputField label="Email" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="name@example.com" />
          <InputField label="Password" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry secureToggle placeholder="At least 8 characters" />
          <InputField label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} error={errors.confirmPassword} secureTextEntry secureToggle placeholder="Repeat your password" />
          <PrimaryButton title="Create account" onPress={submit} loading={loading} icon="person-add-outline" />
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Link href="/login" asChild><Pressable><Text style={styles.link}>Sign in</Text></Pressable></Link>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: '100%', backgroundColor: '#F5F7FB', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 440, borderRadius: 16, backgroundColor: '#FFFFFF', padding: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  cardDesktop: { padding: 36 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  logo: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#142B4A', alignItems: 'center', justifyContent: 'center' },
  brandName: { color: '#142B4A', fontSize: 16, fontWeight: '900', letterSpacing: 0.8 },
  brandTag: { color: '#64748B', fontSize: 12, marginTop: 3 },
  form: { marginTop: 10, gap: 4 },
  footer: { marginTop: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  footerText: { color: '#64748B' },
  link: { color: '#2563EB', fontWeight: '700' },
});
