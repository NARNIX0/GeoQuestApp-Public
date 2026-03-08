import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStore } from '../api/useStore';

const DUMMY_USERS = [
  { id: 1, username: 'alice' },
  { id: 2, username: 'bob' },
  { id: 3, username: 'carol' },
  { id: 4, username: 'dave' },
];

function formatStored(value) {
  if (value == null) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function ProfileScreen() {
  const [selectedUser, setSelectedUser] = useStore('selectedUser');
  const [selectedEvent] = useStore('selectedEvent');

  return (
    <View style={styles.root}>
      <Text style={styles.storeLine}>User: {formatStored(selectedUser)}</Text>
      <Text style={styles.storeLine}>Event: {formatStored(selectedEvent)}</Text>

      <Text style={styles.listHeading}>Users</Text>
      <FlatList
        data={DUMMY_USERS}
        keyExtractor={(item) => String(item.id)}
        style={styles.userList}
        renderItem={({ item }) => {
          const isSelected = selectedUser?.id === item.id;
          return (
            <Pressable
              onPress={() => setSelectedUser(item)}
              style={({ pressed }) => [
                styles.userRow,
                isSelected && styles.userRowSelected,
                pressed && !isSelected && styles.userRowPressed,
              ]}
            >
              <Text style={styles.userRowText}>{item.username}</Text>
            </Pressable>
          );
        }}
      />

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
    gap: 12,
  },
  storeLine: {
    fontSize: 16,
  },
  listHeading: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  userList: {
    flexGrow: 0,
    maxHeight: 220,
  },
  userRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#e8e8e8',
    marginBottom: 8,
  },
  userRowSelected: {
    backgroundColor: '#c8e6c9',
  },
  userRowPressed: {
    opacity: 0.85,
  },
  userRowText: {
    fontSize: 16,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#e8e8e8',
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 24,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
