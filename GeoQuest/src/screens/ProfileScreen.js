import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput,
  ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import * as Location from 'expo-location';
import { useStore } from '../api/useStore';
import useLoad from '../api/useLoad';
import * as api from '../api/api';
import { API_KEY, STORAGE_KEYS } from '../api/constants';
import updateUserLocation from '../api/updateUserLocation';

export default function ProfileScreen() {
  const [selectedUser, setSelectedUser] = useStore(STORAGE_KEYS.CURRENT_USER);
  const [selectedEvent, setSelectedEvent] = useStore(STORAGE_KEYS.CURRENT_EVENT);

  const [users, , usersLoading, reloadUsers] = useLoad(`/users?key=${API_KEY}`);
  const [events, , eventsLoading] = useLoad(`/events?key=${API_KEY}`);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerError, setRegisterError] = useState(null);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState(null);
  const [joinSuccess, setJoinSuccess] = useState(false);
  const [, setCurrentPlayer] = useStore(STORAGE_KEYS.CURRENT_PLAYER);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  async function handleSyncLocation() {
    setIsSyncing(true);
    setSyncMessage(null);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setSyncMessage('Location permission denied.');
      setIsSyncing(false);
      return;
    }
    const loc = await Location.getCurrentPositionAsync();
    const response = await updateUserLocation(
      selectedUser.UserID,
      loc.coords.latitude,
      loc.coords.longitude
    );
    setIsSyncing(false);
    if (response.isSuccess) {
      setSyncMessage('Location synced successfully.');
    } else {
      setSyncMessage(response.message ?? 'Sync failed.');
    }
  }

  async function handleJoinEvent() {
    setIsJoining(true);
    setJoinError(null);
    setJoinSuccess(false);
    const playersResponse = await api.get(
      `/players/events/${selectedEvent.EventID}?key=${API_KEY}`
    );
    if (!playersResponse.isSuccess) {
      setJoinError(playersResponse.message ?? 'Could not check players.');
      setIsJoining(false);
      return;
    }
    const existing = playersResponse.result.find(
      (p) => p.PlayerUserID === selectedUser.UserID
    );
    if (existing) {
      setCurrentPlayer(existing);
      setIsJoining(false);
      setJoinSuccess(true);
      return;
    }
    const createResponse = await api.post(`/players?key=${API_KEY}`, {
      PlayerUserID: selectedUser.UserID,
      PlayerEventID: selectedEvent.EventID,
    });
    setIsJoining(false);
    if (createResponse.isSuccess) {
      const player = Array.isArray(createResponse.result) ? createResponse.result[0] : createResponse.result;
      setCurrentPlayer(player);
      setJoinSuccess(true);
    } else {
      setJoinError(createResponse.message ?? 'Could not join event.');
    }
  }

  async function handleRegister() {
    if (!firstName || !lastName || !username || !phone) return;
    setIsRegistering(true);
    setRegisterError(null);

    let latitude = 0;
    let longitude = 0;
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync();
      latitude = loc.coords.latitude;
      longitude = loc.coords.longitude;
    }

    const response = await api.post(`/users?key=${API_KEY}`, {
      UserFirstname: firstName,
      UserLastname: lastName,
      UserUsername: username,
      UserPhone: phone,
      UserPassword: 'geoquest',
      UserImageURL: 'https://i.scdn.co/image/ab67616d00001e02e27ec71c111b88de91a51600',
      UserLatitude: latitude,
      UserLongitude: longitude,
      UserTimestamp: Date.now(),
    });

    setIsRegistering(false);
    if (response.isSuccess) {
      const user = Array.isArray(response.result) ? response.result[0] : response.result;
      setSelectedUser(user);
      setFirstName('');
      setLastName('');
      setUsername('');
      setPhone('');
      reloadUsers();
    } else {
      setRegisterError(response.message ?? 'Registration failed.');
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.subtitle}>Choose your player and event to begin.</Text>

      <View style={styles.summaryBox}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Player</Text>
          <View style={styles.summaryPlayerValue}>
            {selectedUser?.UserImageURL ? (
              <Image source={{ uri: selectedUser.UserImageURL }} style={styles.summaryAvatar} />
            ) : selectedUser ? (
              <View style={[styles.summaryAvatar, styles.summaryAvatarFallback]}>
                <Text style={styles.summaryAvatarFallbackText}>
                  {selectedUser.UserFirstname.charAt(0).toUpperCase()}
                </Text>
              </View>
            ) : null}
            <Text style={styles.summaryValue} numberOfLines={1}>
              {selectedUser
                ? `${selectedUser.UserFirstname} ${selectedUser.UserLastname}`
                : 'Not selected'}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Event</Text>
          <Text style={styles.summaryValue} numberOfLines={1}>
            {selectedEvent ? selectedEvent.EventName : 'Not selected'}
          </Text>
        </View>
      </View>

      {selectedUser && (
        <View style={styles.syncRow}>
          <Pressable
            style={[styles.syncButton, (!selectedUser || isSyncing) && styles.syncButtonDisabled]}
            onPress={handleSyncLocation}
            disabled={!selectedUser || isSyncing}
          >
            <Text style={styles.syncButtonText}>
              {isSyncing ? 'Syncing...' : 'Sync My Location'}
            </Text>
          </Pressable>
          {syncMessage && (
            <Text style={styles.syncMessage}>{syncMessage}</Text>
          )}
        </View>
      )}

      {joinError && <Text style={styles.errorText}>{joinError}</Text>}
      {joinSuccess && <Text style={styles.successText}>Joined! You are ready to play.</Text>}
      <Pressable
        style={[
          styles.joinButton,
          (!selectedUser || !selectedEvent || isJoining) && styles.joinButtonDisabled,
        ]}
        onPress={handleJoinEvent}
        disabled={!selectedUser || !selectedEvent || isJoining}
      >
        <Text style={styles.joinButtonText}>
          {isJoining ? 'Joining...' : 'Join Event'}
        </Text>
      </Pressable>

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
                {user.UserImageURL ? (
                  <Image source={{ uri: user.UserImageURL }} style={styles.rowAvatar} />
                ) : (
                  <View style={[styles.rowAvatar, styles.rowAvatarFallback]}>
                    <Text style={styles.rowAvatarFallbackText}>
                      {user.UserFirstname.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <Text style={styles.rowText}>
                  {user.UserFirstname} {user.UserLastname}
                </Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Register New Player</Text>
        <TextInput
          style={styles.input}
          placeholder="First name"
          placeholderTextColor="#555"
          value={firstName}
          onChangeText={setFirstName}
        />
        <TextInput
          style={styles.input}
          placeholder="Last name"
          placeholderTextColor="#555"
          value={lastName}
          onChangeText={setLastName}
        />
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="#555"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone number"
          placeholderTextColor="#555"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        <Text style={styles.inputHint}>Format: +44 7700 900000</Text>
        {registerError && (
          <Text style={styles.errorText}>{registerError}</Text>
        )}
        <Pressable
          style={[styles.registerButton, isRegistering && styles.registerButtonDisabled]}
          onPress={handleRegister}
          disabled={isRegistering}
        >
          <Text style={styles.registerButtonText}>
            {isRegistering ? 'Registering...' : 'Register'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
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
  summaryPlayerValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  summaryAvatarFallback: {
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryAvatarFallbackText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '700',
  },
  summaryValue: {
    fontSize: 16,
    color: '#fff',
    flexShrink: 1,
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
  rowAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  rowAvatarFallback: {
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowAvatarFallbackText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '700',
  },
  rowText: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
  },
  checkmark: {
    fontSize: 16,
    color: '#34C759',
    fontWeight: '700',
  },
  syncRow: {
    marginBottom: 12,
  },
  syncButton: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
  },
  syncButtonDisabled: {
    opacity: 0.4,
  },
  syncButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  syncMessage: {
    fontSize: 13,
    color: '#34C759',
    marginTop: 8,
    textAlign: 'center',
  },
  joinButton: {
    backgroundColor: '#F5A623',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 28,
  },
  joinButtonDisabled: {
    backgroundColor: '#2a2a2a',
  },
  joinButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  input: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#fff',
    marginBottom: 10,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginBottom: 10,
  },
  successText: {
    color: '#34C759',
    fontSize: 14,
    marginBottom: 10,
  },
  registerButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  registerButtonDisabled: {
    backgroundColor: '#2a2a2a',
  },
  registerButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  inputHint: { fontSize: 11, color: '#666', marginTop: -6, marginBottom: 10, paddingLeft: 4 },
});
