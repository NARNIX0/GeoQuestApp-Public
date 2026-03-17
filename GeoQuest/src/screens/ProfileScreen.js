import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useStore } from '../api/useStore';

const DUMMY_USERS = [
  { id: 1, username: 'alice' },
  { id: 2, username: 'bob' },
  { id: 3, username: 'carol' },
  { id: 4, username: 'dave' },
];

const DUMMY_EVENTS = [
  { id: 1, name: 'Spring Hunt 2025' },
  { id: 2, name: 'Campus Dash' },
  { id: 3, name: 'Weekend Explorer' },
];

function summaryLine(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === 'object' && 'username' in value) return value.username;
  if (typeof value === 'object' && 'name' in value) return value.name;
  return String(value);
}


export default function ProfileScreen() {
  const [selectedUser, setSelectedUser] = useStore('selectedUser');
  const [selectedEvent, setSelectedEvent] = useStore('selectedEvent');

  return (
    <View style={styles.root}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Profile</Text>
        <Text style={styles.screenSubtitle}>
          Choose who you are and which event you are playing.
        </Text>

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Player</Text>
            <Text style={styles.summaryValue} numberOfLines={1}>
              {summaryLine(selectedUser, 'Not selected')}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Event</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {summaryLine(selectedEvent, 'Not selected')}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Player</Text>
          {DUMMY_USERS.map((item) => {
            const isSelected = selectedUser?.id === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelectedUser(item)}
                style={({ pressed }) => [
                  styles.optionRow,
                  isSelected && styles.optionRowSelected,
                  pressed && !isSelected && styles.optionRowPressed,
                ]}
              >
                <Text style={styles.optionRowText}>{item.username}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Event</Text>
          {DUMMY_EVENTS.map((item) => {
            const isSelected = selectedEvent?.id === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelectedEvent(item)}
                style={({ pressed }) => [
                  styles.optionRow,
                  isSelected && styles.optionRowSelected,
                  pressed && !isSelected && styles.optionRowPressed,
                ]}
              >
                <Text style={styles.optionRowText}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 28,
    marginBottom: 8,
  },
  screenSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    opacity: 0.65,
    marginBottom: 20,
  },
  summary: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  summaryRow: {
    gap: 4,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
    opacity: 0.55,
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 16,
    lineHeight: 22,
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#ddd',
    marginVertical: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 12,
  },
  optionRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#e8e8e8',
    marginBottom: 8,
  },
  optionRowSelected: {
    backgroundColor: '#c8e6c9',
  },
  optionRowPressed: {
    opacity: 0.85,
  },
  optionRowText: {
    fontSize: 16,
  },
});
