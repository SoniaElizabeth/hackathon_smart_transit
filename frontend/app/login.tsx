import { Ionicons } from '@expo/vector-icons';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ErrorMessage } from '../components/ErrorMessage';
import { InputField } from '../components/InputField';
import { PrimaryButton } from '../components/PrimaryButton';
import { getApiError } from '../services/api';
import { useAuth } from '../services/authContext';
import { login } from '../services/authService';

export default function LoginScreen() {
  const { setUser } = useAuth();
  const { width } = useWindowDimensions();
  const { registered, email: registeredEmail } = useLocalSearchParams<{
    registered?: string;
    email?: string;
  }>();
  const [email, setEmail] = useState(registeredEmail || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const nextErrors: typeof errors = {};
    if (!email.trim()) nextErrors.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    setApiError('');
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      setUser(user);
      router.replace('/dashboard');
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
          <View style={styles.logo}><Ionicons name="bus" size={28} color="#FFFFFF" /></View>
          <View>
            <Text style={styles.brandName}>SMART TRANSIT</Text>
            <Text style={styles.brandTag}>Move smarter. Arrive easier.</Text>
          </View>
        </View>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to access your transit information</Text>
        <View style={styles.form}>
          {registered === '1' ? (
            <View style={styles.success}>
              <Ionicons name="checkmark-circle" size={19} color="#166534" />
              <Text style={styles.successText}>Account created. Sign in to continue.</Text>
            </View>
          ) : null}
          <ErrorMessage message={apiError} />
          <InputField label="Email" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="name@example.com" />
          <InputField label="Password" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry secureToggle autoComplete="password" placeholder="Enter your password" />
          <PrimaryButton title="Sign in" onPress={submit} loading={loading} icon="log-in-outline" />
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>New to Smart Transit?</Text>
          <Link href="/register" asChild><Pressable><Text style={styles.link}>Create an account</Text></Pressable></Link>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: '100%', backgroundColor: '#F5F7FB', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 440, borderRadius: 16, backgroundColor: '#FFFFFF', padding: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  cardDesktop: { padding: 36 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 },
  logo: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#142B4A', alignItems: 'center', justifyContent: 'center' },
  brandName: { color: '#142B4A', fontSize: 16, fontWeight: '900', letterSpacing: 0.8 },
  brandTag: { color: '#64748B', fontSize: 12, marginTop: 3 },
  title: { color: '#1E293B', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#64748B', marginTop: 7, marginBottom: 24 },
  form: { gap: 4 },
  success: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', borderRadius: 10, padding: 12, marginBottom: 8 },
  successText: { color: '#166534', fontWeight: '700', flex: 1 },
  footer: { marginTop: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  footerText: { color: '#64748B' },
  link: { color: '#2563EB', fontWeight: '700' },
});