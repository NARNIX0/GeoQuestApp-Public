import React from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useStore } from '../api/useStore';
import useLoad from '../api/useLoad';
import { API_KEY, STORAGE_KEYS } from '../api/constants';

export default function ProfileScreen() {
  const [selectedUser, setSelectedUser] = useStore(STORAGE_KEYS.CURRENT_USER);
  const [selectedEvent, setSelectedEvent] = useStore(STORAGE_KEYS.CURRENT_EVENT);

  const [users, , usersLoading] = useLoad(`/users?key=${API_KEY}`);
  const [events, , eventsLoading] = useLoad(`/events?key=${API_KEY}`);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.subtitle}>Choose your player and event to begin.</Text>

      <View style={styles.summaryBox}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Player</Text>
          <Text style={styles.summaryValue} numberOfLines={1}>
            {selectedUser ? `${selectedUser.UserFirstname} ${selectedUser.UserLastname}` : 'Not selected'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Event</Text>
          <Text style={styles.summaryValue} numberOfLines={1}>
            {selectedEvent ? selectedEvent.EventName : 'Not selected'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Choose Event</Text>
        {eventsLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          events.map((event) => {
            const isSelected = selectedEvent?.EventID === event.EventID;
            return (
              <Pressable
                key={event.EventID}
                style={[styles.row, isSelected && styles.rowSelected]}
                onPress={() => setSelectedEvent(event)}
              >
                <Text style={styles.rowText}>{event.EventName}</Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Choose Player</Text>
        {usersLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          users.map((user) => {
            const isSelected = selectedUser?.UserID === user.UserID;
            return (
              <Pressable
                key={user.UserID}
                style={[styles.row, isSelected && styles.rowSelected]}
                onPress={() => setSelectedUser(user)}
              >
                <Text style={styles.rowText}>
                  {user.UserFirstname} {user.UserLastname}
                </Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 24,
  },
  summaryBox: {
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    padding: 16,
    marginBottom: 28,
  },
  summaryRow: {
    gap: 4,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: 16,
    color: '#fff',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#333',
    marginVertical: 12,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  row: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowSelected: {
    backgroundColor: '#1a2a1a',
    borderWidth: 1,
    borderColor: '#34C759',
  },
  rowText: {
    fontSize: 16,
    color: '#fff',
  },
  checkmark: {
    fontSize: 16,
    color: '#34C759',
    fontWeight: '700',
  },
});
