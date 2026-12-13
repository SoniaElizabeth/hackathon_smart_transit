import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { ServiceAlert } from '../services/alertService';

export function AlertCard({ alert }: { alert: ServiceAlert }) {
  const severity = {
    Information: { color: '#2563EB', background: '#EFF6FF', icon: 'information-circle' },
    Warning: { color: '#EA580C', background: '#FFF7ED', icon: 'warning' },
    Critical: { color: '#DC2626', background: '#FEF2F2', icon: 'alert-circle' },
  }[alert.severity];

  return (
    <View style={[styles.card, { borderLeftColor: severity.color }]}>
      <Ionicons name={severity.icon as keyof typeof Ionicons.glyphMap} size={22} color={severity.color} />
      <View style={styles.body}>
        <Text style={styles.title}>{alert.title}</Text>
        <Text style={styles.message}>{alert.message}</Text>
        <View style={styles.meta}>
          <View style={[styles.badge, { backgroundColor: severity.background }]}>
            <Text style={[styles.badgeText, { color: severity.color }]}>{alert.severity}</Text>
          </View>
          {alert.route_id ? <Text style={styles.route}>Route ID: {alert.route_id}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', borderLeftWidth: 4, padding: 15 },
  body: { flex: 1 },
  title: { color: '#1E293B', fontSize: 15, fontWeight: '800' },
  message: { color: '#475569', lineHeight: 20, marginTop: 5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  route: { color: '#64748B', fontSize: 12 },
});
