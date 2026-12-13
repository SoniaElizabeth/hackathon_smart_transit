import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { InputField } from '../components/InputField';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { PrimaryButton } from '../components/PrimaryButton';
import { RouteCard } from '../components/RouteCard';
import { getApiError } from '../services/api';
import { getRoutes, RouteSummary, searchRoutes } from '../services/routeService';

export default function RoutesScreen() {
  const [routes, setRoutes] = useState<RouteSummary[]>([]);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const loadRoutes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getRoutes();
      setRoutes(data.routes);
      setSource(data.source);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRoutes(); }, []);

  const search = async () => {
    if (!origin.trim() || !destination.trim()) {
      setError('Enter both an origin and destination.');
      return;
    }
    setSearching(true);
    setError('');
    try {
      setRoutes(await searchRoutes(origin.trim(), destination.trim()));
      setSource('');
    } catch (searchError) {
      setError(getApiError(searchError));
    } finally {
      setSearching(false);
    }
  };

  return (
    <AppShell title="Bus routes">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchCard}>
          <Text style={styles.searchTitle}>Find a route</Text>
          <View style={styles.searchFields}>
            <View style={styles.field}><InputField label="Origin" value={origin} onChangeText={setOrigin} placeholder="Starting point" /></View>
            <View style={styles.field}><InputField label="Destination" value={destination} onChangeText={setDestination} placeholder="Where to?" /></View>
            <View style={styles.button}><PrimaryButton title="Search" onPress={search} loading={searching} icon="search-outline" /></View>
            <View style={styles.button}><PrimaryButton title="Reset" onPress={() => { setOrigin(''); setDestination(''); loadRoutes(); }} disabled={loading} icon="refresh-outline" /></View>
          </View>
        </View>

        {error ? <ErrorMessage message={error} /> : null}
        {loading ? <LoadingIndicator label="Loading routes..." /> : (
          <>
            {source ? <Text style={styles.source}>Data source: {source}</Text> : null}
            {routes.length ? (
              <View style={styles.list}>
                {routes.map((route) => (
                  <RouteCard key={route.id} route={route} onPress={() => router.push(`/routes/${route.id}`)} />
                ))}
              </View>
            ) : <EmptyState title="No routes found" message="Try a different origin or destination." icon="map-outline" />}
          </>
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 80 },
  searchCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 },
  searchTitle: { color: '#142B4A', fontSize: 16, fontWeight: '800', marginBottom: 10 },
  searchFields: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap' },
  field: { flex: 1, minWidth: 180 },
  button: { width: 110, marginBottom: 14 },
  source: { color: '#64748B', fontSize: 12 },
  list: { gap: 10 },
});
