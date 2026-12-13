import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

interface InputFieldProps extends TextInputProps {
  label: string;
  error?: string;
  secureToggle?: boolean;
}

export function InputField({ label, error, secureToggle, secureTextEntry, ...props }: InputFieldProps) {
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        <TextInput
          {...props}
          secureTextEntry={secureToggle ? hidden : secureTextEntry}
          style={styles.input}
          placeholderTextColor="#94A3B8"
        />
        {secureToggle ? (
          <Ionicons
            name={hidden ? 'eye-off-outline' : 'eye-outline'}
            size={21}
            color="#64748B"
            style={styles.toggle}
            onPress={() => setHidden((value) => !value)}
          />
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: { color: '#334155', fontSize: 13, fontWeight: '700', marginBottom: 7 },
  inputRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  inputError: { borderColor: '#DC2626' },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, color: '#1E293B' },
  toggle: { marginRight: 12 },
  error: { color: '#DC2626', fontSize: 12, marginTop: 5 },
});
