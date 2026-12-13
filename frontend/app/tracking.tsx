import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { InputField } from '../components/InputField';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { PrimaryButton } from '../components/PrimaryButton';
import { getApiError } from '../services/api';
import { Bus, getBuses } from '../services/busService';
import { BusLocation, getBusLocation } from '../services/trackingService';

export default function TrackingScreen() {
  const [busId, setBusId] = useState('');
  const [buses, setBuses] = useState<Bus[]>([]);
  const [location, setLocation] = useState<BusLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getBuses().then(setBuses).catch((loadError) => setError(getApiError(loadError)));
  }, []);

  const loadLocation = async (id = busId) => {
    const parsedId = Number(id);
    if (!Number.isInteger(parsedId) || parsedId < 1) {
      setError('Enter a valid bus ID.');
      setLocation(null);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setLocation(await getBusLocation(parsedId));
    } catch (loadError) {
      setLocation(null);
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  const openMap = () => {
    if (!location) return;
    Linking.openURL(`https://www.google.com/maps?q=${location.latitude},${location.longitude}`);
  };

  return (
    <AppShell title="Live bus tracking">
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.searchCard}>
          <Text style={styles.title}>Select or enter a bus</Text>
          {buses.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.busList}>
              {buses.map((bus) => (
                <PrimaryButton
                  key={bus.id}
                  title={bus.bus_number}
                  onPress={() => { setBusId(String(bus.id)); loadLocation(String(bus.id)); }}
                  style={styles.busButton}
                />
              ))}
            </ScrollView>
          ) : null}
          <View style={styles.searchRow}>
            <View style={styles.input}><InputField label="Bus ID" value={busId} onChangeText={setBusId} keyboardType="numeric" placeholder="e.g. 1" /></View>
            <View style={styles.searchButton}><PrimaryButton title="Search" onPress={() => loadLocation()} loading={loading} icon="search-outline" /></View>
          </View>
        </View>
        {error ? <ErrorMessage message={error} /> : null}
        {loading ? <LoadingIndicator label="Checking bus location..." /> : location ? (
          <View style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <View style={styles.busIcon}><Ionicons name="bus" size={26} color="#FFFFFF" /></View>
              <View style={styles.locationTitle}>
                <Text style={styles.busTitle}>Bus ID {location.bus_id}</Text>
                <Text style={styles.status}>Most recently submitted location</Text>
              </View>
              <PrimaryButton title="Refresh" onPress={() => loadLocation()} icon="refresh-outline" style={styles.refresh} />
            </View>
            <View style={styles.metrics}>
              <View style={styles.metric}><Text style={styles.metricLabel}>Latitude</Text><Text style={styles.metricValue}>{location.latitude.toFixed(6)}</Text></View>
              <View style={styles.metric}><Text style={styles.metricLabel}>Longitude</Text><Text style={styles.metricValue}>{location.longitude.toFixed(6)}</Text></View>
              <View style={styles.metric}><Text style={styles.metricLabel}>Speed</Text><Text style={styles.metricValue}>{location.speed} km/h</Text></View>
            </View>
            <Text style={styles.updated}>Last updated: {new Date(location.updated_at).toLocaleString()}</Text>
            <PrimaryButton title="Open in map" onPress={openMap} icon="map-outline" />
          </View>
        ) : !error ? <EmptyState title="No bus selected" message="Enter a bus ID or choose a bus to view its latest location." icon="navigate-outline" /> : null}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 80 },
  searchCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 },
  title: { color: '#142B4A', fontSize: 16, fontWeight: '800', marginBottom: 10 },
  busList: { gap: 8, marginBottom: 10 },
  busButton: { minHeight: 40, minWidth: 110, paddingHorizontal: 10 },
  searchRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  input: { flex: 1 },
  searchButton: { width: 110, marginBottom: 14 },
  locationCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 14 },
  locationHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  busIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#142B4A', alignItems: 'center', justifyContent: 'center' },
  locationTitle: { flex: 1 },
  busTitle: { color: '#142B4A', fontSize: 17, fontWeight: '800' },
  status: { color: '#64748B', fontSize: 12, marginTop: 3 },
  refresh: { minHeight: 42, width: 100 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metric: { flex: 1, minWidth: 150, backgroundColor: '#F8FAFC', borderRadius: 10, padding: 12 },
  metricLabel: { color: '#64748B', fontSize: 12 },
  metricValue: { color: '#1E293B', fontSize: 16, fontWeight: '800', marginTop: 4 },
  updated: { color: '#64748B', fontSize: 12 },
});
