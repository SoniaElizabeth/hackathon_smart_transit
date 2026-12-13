import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { AlertCard } from '../components/AlertCard';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { getApiError } from '../services/api';
import { ServiceAlert, getAlerts } from '../services/alertService';
import { useAuth } from '../services/authContext';
import { getBuses } from '../services/busService';
import { getPasses, TransitPass } from '../services/passService';
import { getRoutes, RouteSummary } from '../services/routeService';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const [routes, setRoutes] = useState<RouteSummary[]>([]);
  const [busCount, setBusCount] = useState(0);
  const [passes, setPasses] = useState<TransitPass[]>([]);
  const [alerts, setAlerts] = useState<ServiceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [routeData, buses, passData, alertData] = await Promise.all([
          getRoutes(),
          getBuses(),
          getPasses(),
          getAlerts(),
        ]);
        setRoutes(routeData.routes);
        setBusCount(buses.length);
        setPasses(passData);
        setAlerts(alertData);
      } catch (loadError) {
        setError(getApiError(loadError));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const quickActions = [
    { title: 'Find Routes', route: '/routes', icon: 'map-outline' },
    { title: 'Live Tracking', route: '/tracking', icon: 'navigate-outline' },
    { title: 'Schedules', route: '/schedules', icon: 'calendar-outline' },
    { title: 'My Passes', route: '/passes', icon: 'ticket-outline' },
    { title: 'Service Alerts', route: '/alerts', icon: 'notifications-outline' },
  ] as const;

  const summary = [
    { label: 'Available buses', value: busCount, icon: 'bus-outline', color: '#2563EB', bg: '#EFF6FF' },
    { label: 'Available routes', value: routes.length, icon: 'map-outline', color: '#14B8A6', bg: '#F0FDFA' },
    { label: 'Active alerts', value: alerts.length, icon: 'notifications-outline', color: '#EA580C', bg: '#FFF7ED' },
    { label: 'Active passes', value: passes.filter((pass) => pass.is_active).length, icon: 'ticket-outline', color: '#7C3AED', bg: '#F5F3FF' },
  ] as const;

  return (
    <AppShell title="Dashboard">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.welcome}>
          <View>
            <Text style={styles.welcomeTitle}>Welcome, {user?.full_name || 'Traveller'}</Text>
            <Text style={styles.date}>{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}</Text>
          </View>
          <Pressable style={styles.profileShortcut} onPress={() => router.push('/profile')}>
            <Ionicons name="person-circle-outline" size={22} color="#2563EB" />
            <Text style={styles.profileText}>Profile</Text>
          </Pressable>
        </View>

        {error ? <ErrorMessage message={error} /> : null}
        {loading ? (
          <LoadingIndicator label="Loading dashboard..." />
        ) : (
          <>
            <View style={[styles.summaryGrid, width < 700 ? styles.summaryGridMobile : null]}>
              {summary.map((item) => (
                <View key={item.label} style={styles.summaryCard}>
                  <View style={[styles.summaryIcon, { backgroundColor: item.bg }]}>
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <Text style={styles.summaryValue}>{item.value}</Text>
                  <Text style={styles.summaryLabel}>{item.label}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Quick actions</Text>
            <View style={[styles.actionsGrid, width < 700 ? styles.actionsGridMobile : null]}>
              {quickActions.map((item) => (
                <Pressable key={item.title} style={styles.actionCard} onPress={() => router.push(item.route)}>
                  <Ionicons name={item.icon} size={24} color="#2563EB" />
                  <Text style={styles.actionText}>{item.title}</Text>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </Pressable>
              ))}
            </View>

            <View style={styles.alertHeader}>
              <Text style={styles.sectionTitle}>Recent service alerts</Text>
              <Pressable onPress={() => router.push('/alerts')}><Text style={styles.viewAll}>View all</Text></Pressable>
            </View>
            {alerts.length ? (
              <View style={styles.alertList}>
                {alerts.slice(0, 3).map((alert) => <AlertCard key={alert.id} alert={alert} />)}
              </View>
            ) : (
              <EmptyState title="No active alerts" message="There are currently no active service alerts." icon="checkmark-circle-outline" />
            )}
          </>
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 16, paddingBottom: 80 },
  welcome: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  welcomeTitle: { color: '#142B4A', fontSize: 22, fontWeight: '800' },
  date: { color: '#64748B', marginTop: 5 },
  profileShortcut: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, height: 42 },
  profileText: { color: '#2563EB', fontWeight: '700' },
  summaryGrid: { flexDirection: 'row', gap: 12 },
  summaryGridMobile: { flexWrap: 'wrap' },
  summaryCard: { flex: 1, minWidth: 150, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 },
  summaryIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  summaryValue: { color: '#142B4A', fontSize: 24, fontWeight: '900' },
  summaryLabel: { color: '#64748B', marginTop: 4, fontSize: 13 },
  sectionTitle: { color: '#142B4A', fontSize: 17, fontWeight: '800', marginTop: 8 },
  actionsGrid: { flexDirection: 'row', gap: 10 },
  actionsGridMobile: { flexWrap: 'wrap' },
  actionCard: { flex: 1, minWidth: 145, minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12 },
  actionText: { flex: 1, color: '#1E293B', fontSize: 13, fontWeight: '700' },
  alertHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  viewAll: { color: '#2563EB', fontWeight: '700' },
  alertList: { gap: 10 },
});