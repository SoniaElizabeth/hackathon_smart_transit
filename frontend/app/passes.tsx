import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { InputField } from '../components/InputField';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { PrimaryButton } from '../components/PrimaryButton';
import { API_BASE_URL, getApiError } from '../services/api';
import { createPass, getPasses, TransitPass } from '../services/passService';

function dateAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function PassesScreen() {
  const [passes, setPasses] = useState<TransitPass[]>([]);
  const [passType, setPassType] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [startDate, setStartDate] = useState(dateAfter(0));
  const [expiryDate, setExpiryDate] = useState(dateAfter(1));
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedPass, setSelectedPass] = useState<TransitPass | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const loadPasses = async () => {
    setLoading(true);
    setError('');
    try {
      setPasses(await getPasses());
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPasses(); }, []);

  useEffect(() => {
    const start = new Date(`${startDate}T12:00:00`);
    if (Number.isNaN(start.getTime())) return;
    const days = passType === 'Daily' ? 1 : passType === 'Weekly' ? 7 : 30;
    const next = new Date(start);
    next.setDate(next.getDate() + days - 1);
    setExpiryDate(next.toISOString().slice(0, 10));
  }, [passType, startDate]);

  const submit = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
      setError('Enter dates in YYYY-MM-DD format.');
      return;
    }
    if (expiryDate < startDate) {
      setError('Expiry date cannot be before the start date.');
      return;
    }
    setCreating(true);
    setError('');
    setSuccess('');
    setImageFailed(false);
    try {
      const created = await createPass({ pass_type: passType, start_date: startDate, expiry_date: expiryDate });
      const pass: TransitPass = {
        id: created.pass_id,
        user_id: 0,
        pass_type: created.pass_type,
        start_date: created.start_date,
        expiry_date: created.expiry_date,
        qr_code: created.qr_code,
        is_active: true,
        qr_image: created.qr_image,
      };
      setSelectedPass(pass);
      setSuccess(created.message || 'Transit pass created successfully.');
      await loadPasses();
    } catch (createError) {
      setError(getApiError(createError));
    } finally {
      setCreating(false);
    }
  };

  const qrUrl = selectedPass?.qr_image ? `${API_BASE_URL}${selectedPass.qr_image}` : null;

  return (
    <AppShell title="Digital transit passes">
      <ScrollView contentContainerStyle={styles.scroll}>
        {success ? (
          <View style={styles.success}><Ionicons name="checkmark-circle" size={20} color="#166534" /><Text style={styles.successText}>{success}</Text></View>
        ) : null}
        {error ? <ErrorMessage message={error} /> : null}

        <View style={styles.creator}>
          <Text style={styles.sectionTitle}>Create a new pass</Text>
          <Text style={styles.label}>Pass type</Text>
          <View style={styles.typeRow}>
            {(['Daily', 'Weekly', 'Monthly'] as const).map((type) => (
              <PrimaryButton
                key={type}
                title={type}
                onPress={() => setPassType(type)}
                disabled={passType === type}
                style={styles.typeButton}
              />
            ))}
          </View>
          <View style={styles.dateRow}>
            <View style={styles.dateField}><InputField label="Start date" value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" /></View>
            <View style={styles.dateField}><InputField label="Expiry date" value={expiryDate} onChangeText={setExpiryDate} placeholder="YYYY-MM-DD" /></View>
          </View>
          <PrimaryButton title="Create pass" onPress={submit} loading={creating} icon="ticket-outline" />

          {selectedPass ? (
            <View style={styles.passPreview}>
              <View style={styles.previewHeader}>
                <View>
                  <Text style={styles.previewType}>{selectedPass.pass_type} pass</Text>
                  <Text style={styles.previewId}>Pass ID: {selectedPass.id}</Text>
                </View>
                <Ionicons name="bus" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.previewBody}>
                {qrUrl && !imageFailed ? (
                  <Image source={{ uri: qrUrl }} style={styles.qr} resizeMode="contain" onError={() => setImageFailed(true)} />
                ) : (
                  <View style={styles.tokenFallback}><Text style={styles.tokenLabel}>QR token</Text><Text style={styles.token}>{selectedPass.qr_code}</Text></View>
                )}
                <Text style={styles.previewDates}>{selectedPass.start_date} — {selectedPass.expiry_date}</Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.passesHeader}>
          <Text style={styles.sectionTitle}>My passes</Text>
          <PrimaryButton title="Refresh" onPress={loadPasses} disabled={loading} icon="refresh-outline" style={styles.refresh} />
        </View>
        {loading ? <LoadingIndicator label="Loading passes..." /> : passes.length ? (
          <View style={styles.passList}>
            {passes.map((pass) => {
              const expired = pass.expiry_date < new Date().toISOString().slice(0, 10);
              return (
                <View key={pass.id} style={styles.passCard}>
                  <View style={styles.passIcon}><Ionicons name="ticket" size={24} color="#2563EB" /></View>
                  <View style={styles.passBody}>
                    <Text style={styles.passType}>{pass.pass_type} transit pass</Text>
                    <Text style={styles.passDetail}>Pass ID: {pass.id}</Text>
                    <Text style={styles.passDetail}>Valid: {pass.start_date} — {pass.expiry_date}</Text>
                  </View>
                  <View style={[styles.passStatus, !pass.is_active || expired ? styles.statusInactive : styles.statusActive]}>
                    <Text style={[styles.passStatusText, !pass.is_active || expired ? styles.statusInactiveText : styles.statusActiveText]}>
                      {expired ? 'Expired' : pass.is_active ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : <EmptyState title="No transit passes" message="Create your first pass using the form above." icon="ticket-outline" />}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 80 },
  success: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', borderRadius: 10, padding: 12 },
  successText: { color: '#166534', flex: 1, fontWeight: '700' },
  creator: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 },
  sectionTitle: { color: '#142B4A', fontSize: 17, fontWeight: '800' },
  label: { color: '#334155', fontSize: 13, fontWeight: '700', marginTop: 14, marginBottom: 7 },
  typeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 4 },
  typeButton: { minHeight: 42, flex: 1, minWidth: 100 },
  dateRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  dateField: { flex: 1, minWidth: 180 },
  passPreview: { marginTop: 16, borderRadius: 16, overflow: 'hidden', backgroundColor: '#142B4A', maxWidth: 420 },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  previewType: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  previewId: { color: '#BFDBFE', marginTop: 4 },
  previewBody: { backgroundColor: '#FFFFFF', alignItems: 'center', padding: 16 },
  qr: { width: 180, height: 180 },
  tokenFallback: { width: '100%', backgroundColor: '#F8FAFC', borderRadius: 10, padding: 16, alignItems: 'center' },
  tokenLabel: { color: '#64748B', fontSize: 12 },
  token: { color: '#1E293B', fontWeight: '700', marginTop: 5, textAlign: 'center' },
  previewDates: { color: '#475569', fontWeight: '700', marginTop: 8 },
  passesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  refresh: { minHeight: 40, width: 110 },
  passList: { gap: 10 },
  passCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 14 },
  passIcon: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  passBody: { flex: 1 },
  passType: { color: '#1E293B', fontWeight: '800' },
  passDetail: { color: '#64748B', fontSize: 12, marginTop: 3 },
  passStatus: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 5 },
  statusActive: { backgroundColor: '#DCFCE7' },
  statusInactive: { backgroundColor: '#FEE2E2' },
  passStatusText: { fontSize: 11, fontWeight: '800' },
  statusActiveText: { color: '#166534' },
  statusInactiveText: { color: '#991B1B' },
});
