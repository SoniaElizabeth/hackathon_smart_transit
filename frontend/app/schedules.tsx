import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { PrimaryButton } from '../components/PrimaryButton';
import { getApiError } from '../services/api';
import { getRoutes, RouteSummary } from '../services/routeService';
import { getRouteSchedules, getSchedules, Schedule } from '../services/scheduleService';

export default function SchedulesScreen() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [routes, setRoutes] = useState<RouteSummary[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [scheduleData, routeData] = await Promise.all([getSchedules(), getRoutes()]);
        setSchedules(scheduleData);
        setRoutes(routeData.routes);
      } catch (loadError) {
        setError(getApiError(loadError));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filterRoute = async (routeId: number | null) => {
    setSelectedRoute(routeId);
    setLoading(true);
    setError('');
    try {
      setSchedules(routeId ? await getRouteSchedules(routeId) : await getSchedules());
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell title="Schedules">
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.filterCard}>
          <Text style={styles.filterTitle}>Filter by route</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.routeFilters}>
            <PrimaryButton title="All routes" onPress={() => filterRoute(null)} disabled={selectedRoute === null} style={styles.filterButton} />
            {routes.map((route) => (
              <PrimaryButton
                key={route.id}
                title={`${route.route_code}`}
                onPress={() => filterRoute(route.id)}
                disabled={selectedRoute === route.id}
                style={styles.filterButton}
              />
            ))}
          </ScrollView>
        </View>
        {error ? <ErrorMessage message={error} /> : null}
        {loading ? <LoadingIndicator label="Loading schedules..." /> : schedules.length ? (
          <View style={styles.list}>
            {schedules.map((schedule) => (
              <View key={schedule.id} style={styles.scheduleCard}>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Departure</Text>
                  <Text style={styles.time}>{schedule.departure_time}</Text>
                </View>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Arrival</Text>
                  <Text style={styles.time}>{schedule.arrival_time}</Text>
                </View>
                <View style={styles.details}>
                  <Text style={styles.detail}>Bus ID: {schedule.bus_id}</Text>
                  <Text style={styles.detail}>Route ID: {schedule.route_id}</Text>
                  <Text style={styles.detail}>Operating days: {schedule.operating_days}</Text>
                </View>
                <View style={[styles.status, schedule.is_active ? styles.active : styles.inactive]}>
                  <Text style={[styles.statusText, schedule.is_active ? styles.activeText : styles.inactiveText]}>
                    {schedule.is_active ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : <EmptyState title="No schedules available" message="There are no active schedules for this route." icon="calendar-outline" />}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 80 },
  filterCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 14 },
  filterTitle: { color: '#142B4A', fontWeight: '800', marginBottom: 10 },
  routeFilters: { gap: 8 },
  filterButton: { minHeight: 40, minWidth: 100, paddingHorizontal: 10 },
  list: { gap: 10 },
  scheduleCard: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 16, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 },
  timeBlock: { minWidth: 90 },
  timeLabel: { color: '#64748B', fontSize: 11 },
  time: { color: '#142B4A', fontSize: 16, fontWeight: '800', marginTop: 3 },
  details: { flex: 1, minWidth: 180, gap: 3 },
  detail: { color: '#475569', fontSize: 13 },
  status: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  active: { backgroundColor: '#DCFCE7' },
  inactive: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: 11, fontWeight: '800' },
  activeText: { color: '#166534' },
  inactiveText: { color: '#991B1B' },
});
