import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../components/AppShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../services/authContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <AppShell title="Profile">
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={34} color="#FFFFFF" />
        </View>
        <View style={styles.details}>
          <Text style={styles.label}>Full name</Text>
          <Text style={styles.value}>{user?.full_name || 'Unavailable'}</Text>
          <Text style={styles.label}>Email address</Text>
          <Text style={styles.value}>{user?.email || 'Unavailable'}</Text>
          <Text style={styles.label}>Account status</Text>
          <Text style={[styles.status, user?.is_active ? styles.active : styles.inactive]}>
            {user?.is_active ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <PrimaryButton title="Log out" onPress={logout} icon="log-out-outline" />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  card: { maxWidth: 620, flexDirection: 'row', gap: 20, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 24 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#142B4A', alignItems: 'center', justifyContent: 'center' },
  details: { flex: 1 },
  label: { color: '#64748B', fontSize: 12, fontWeight: '700', marginTop: 8 },
  value: { color: '#1E293B', fontSize: 16, fontWeight: '700', marginTop: 3 },
  status: { alignSelf: 'flex-start', marginTop: 5, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, fontWeight: '800', fontSize: 12 },
  active: { color: '#166534', backgroundColor: '#DCFCE7' },
  inactive: { color: '#991B1B', backgroundColor: '#FEE2E2' },
  actions: { maxWidth: 620, marginTop: 16 },
});