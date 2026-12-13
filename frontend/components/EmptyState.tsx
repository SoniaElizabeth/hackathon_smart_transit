import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

export function EmptyState({
  title,
  message,
  icon = 'information-circle-outline',
}: {
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={38} color="#94A3B8" />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 36, borderRadius: 14, backgroundColor: '#FFFFFF' },
  title: { marginTop: 10, color: '#1E293B', fontSize: 16, fontWeight: '700' },
  message: { marginTop: 6, color: '#64748B', textAlign: 'center', maxWidth: 360 },
});
