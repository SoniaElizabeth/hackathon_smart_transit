import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export function LoadingIndicator({ label = 'Loading...' }: { label?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#2563EB" />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: 32 },
  text: { marginTop: 10, color: '#64748B', fontSize: 14 },
});
