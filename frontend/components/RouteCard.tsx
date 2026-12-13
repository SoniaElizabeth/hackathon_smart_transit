import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RouteSummary } from '../services/routeService';

export function RouteCard({ route, onPress }: { route: RouteSummary; onPress: () => void }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.code}><Text style={styles.codeText}>{route.route_code}</Text></View>
      <View style={styles.body}>
        <Text style={styles.name}>{route.route_name}</Text>
        <Text style={styles.routeLine}>{route.origin} <Ionicons name="arrow-forward" size={13} /> {route.destination}</Text>
        <Text style={styles.duration}>{route.estimated_duration_minutes} min estimated</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 },
  code: { backgroundColor: '#142B4A', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  codeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  body: { flex: 1 },
  name: { color: '#1E293B', fontSize: 15, fontWeight: '800' },
  routeLine: { color: '#475569', marginTop: 5 },
  duration: { color: '#64748B', fontSize: 12, marginTop: 5 },
});
