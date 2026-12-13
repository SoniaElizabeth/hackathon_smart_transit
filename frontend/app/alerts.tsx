import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AlertCard } from '../components/AlertCard';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { getApiError } from '../services/api';
import { getAlerts, ServiceAlert } from '../services/alertService';

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState<ServiceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setAlerts(await getAlerts());
      } catch (loadError) {
        setError(getApiError(loadError));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <AppShell title="Service alerts">
      {loading ? <LoadingIndicator label="Loading service alerts..." /> : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {error ? <ErrorMessage message={error} /> : null}
          {alerts.length ? (
            <View style={styles.list}>{alerts.map((alert) => <AlertCard key={alert.id} alert={alert} />)}</View>
          ) : (
            <EmptyState title="No active alerts" message="The backend has no active service alerts." icon="checkmark-circle-outline" />
          )}
        </ScrollView>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 10, paddingBottom: 80 },
  list: { gap: 10 },
});
