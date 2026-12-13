import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../../components/AppShell';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { LoadingIndicator } from '../../components/LoadingIndicator';
import { getApiError } from '../../services/api';
import { getRoute, RouteDetails } from '../../services/routeService';

export default function RouteDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [route, setRoute] = useState<RouteDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const routeId = Number(id);
    if (!Number.isInteger(routeId)) {
      setError('Invalid route identifier.');
      setLoading(false);
      return;
    }
    (async () => {
      try {
        setRoute(await getRoute(routeId));
      } catch (loadError) {
        setError(getApiError(loadError));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  return (
    <AppShell title="Route details">
      {loading ? <LoadingIndicator label="Loading route details..." /> : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {error ? <ErrorMessage message={error} /> : null}
          {route ? (
            <>
              <View style={styles.hero}>
                <View style={styles.code}><Text style={styles.codeText}>{route.route_code}</Text></View>
                <View style={styles.heroBody}>
                  <Text style={styles.name}>{route.route_name}</Text>
                  <Text style={styles.routeLine}>{route.origin} to {route.destination}</Text>
                  <Text style={styles.duration}>{route.estimated_duration_minutes} minutes</Text>
                </View>
              </View>
              <Text style={styles.sectionTitle}>Ordered stops</Text>
              {route.stops.length ? (
                <View style={styles.stops}>
                  {route.stops.map((stop) => (
                    <View key={`${stop.stop_sequence}-${stop.stop_name}`} style={styles.stopCard}>
                      <View style={styles.sequence}><Text style={styles.sequenceText}>{stop.stop_sequence}</Text></View>
                      <View style={styles.stopBody}>
                        <Text style={styles.stopName}>{stop.stop_name}</Text>
                        <Text style={styles.coordinates}>{stop.latitude.toFixed(5)}, {stop.longitude.toFixed(5)}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : <EmptyState title="No stops listed" message="The backend did not return stops for this route." icon="map-outline" />}
            </>
          ) : null}
        </ScrollView>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 80 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 18 },
  code: { backgroundColor: '#142B4A', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  codeText: { color: '#FFFFFF', fontWeight: '900' },
  heroBody: { flex: 1 },
  name: { color: '#142B4A', fontSize: 19, fontWeight: '800' },
  routeLine: { color: '#475569', marginTop: 5 },
  duration: { color: '#2563EB', fontWeight: '700', marginTop: 6 },
  sectionTitle: { color: '#142B4A', fontSize: 17, fontWeight: '800', marginTop: 8 },
  stops: { gap: 8 },
  stopCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', padding: 14 },
  sequence: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sequenceText: { color: '#2563EB', fontWeight: '800' },
  stopBody: { flex: 1 },
  stopName: { color: '#1E293B', fontWeight: '700' },
  coordinates: { color: '#94A3B8', fontSize: 12, marginTop: 3 },
});
