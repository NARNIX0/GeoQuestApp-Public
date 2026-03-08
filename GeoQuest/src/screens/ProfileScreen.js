import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStore } from '../api/useStore';

function formatStored(value) {
  if (value == null) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function ProfileScreen() {
  const [selectedUser] = useStore('selectedUser');
  const [selectedEvent] = useStore('selectedEvent');

  return (
    <View style={styles.root}>
      <Text style={styles.storeLine}>User: {formatStored(selectedUser)}</Text>
      <Text style={styles.storeLine}>Event: {formatStored(selectedEvent)}</Text>

      <Pressable
        onPress={() => {}}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonLabel}>Select User</Text>
      </Pressable>

      <Pressable
        onPress={() => {}}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonLabel}>Select Event</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  storeLine: {
    fontSize: 16,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#e8e8e8',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
