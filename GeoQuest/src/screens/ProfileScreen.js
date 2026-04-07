import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput,
  ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../api/useStore';
import useLoad from '../api/useLoad';
import * as api from '../api/api';
import { API_KEY, STORAGE_KEYS } from '../api/constants';
import updateUserLocation from '../api/updateUserLocation';
import { THEME } from '../utils/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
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
      style={{ flex: 1, paddingTop: insets.top }}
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
    backgroundColor: THEME.colors.backgroundPrimary,
  },
  content: {
    padding: THEME.spacing.screenPadding,
    paddingBottom: 40,
  },
  title: {
    fontSize: THEME.typography.fontSizeTitle,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: THEME.typography.fontSizeSmall,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 24,
  },
  summaryBox: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    marginBottom: 28,
    ...THEME.shadows.cardShadow,
  },
  summaryRow: {
    gap: 4,
  },
  summaryLabel: {
    fontSize: THEME.typography.fontSizeSmall,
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
    backgroundColor: THEME.colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryAvatarFallbackText: {
    color: THEME.colors.textPrimary,
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: THEME.typography.fontWeightBold,
  },
  summaryValue: {
    fontSize: THEME.typography.fontSizeBody,
    color: THEME.colors.textPrimary,
    flexShrink: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: THEME.colors.divider,
    marginVertical: 12,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: '600',
    color: THEME.colors.textWhite,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  row: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: THEME.spacing.rowGap,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...THEME.shadows.cardShadow,
  },
  rowSelected: {
    borderWidth: 2,
    borderColor: THEME.colors.brandGreen,
  },
  rowAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  rowAvatarFallback: {
    backgroundColor: THEME.colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowAvatarFallbackText: {
    color: THEME.colors.textPrimary,
    fontSize: 13,
    fontWeight: THEME.typography.fontWeightBold,
  },
  rowText: {
    flex: 1,
    fontSize: THEME.typography.fontSizeBody,
    color: THEME.colors.textPrimary,
  },
  checkmark: {
    fontSize: 16,
    color: THEME.colors.brandGreen,
    fontWeight: THEME.typography.fontWeightBold,
  },
  syncRow: {
    marginBottom: 12,
  },
  syncButton: {
    backgroundColor: THEME.colors.backgroundSecondary,
    borderRadius: THEME.borderRadius.radiusPill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  syncButtonDisabled: {
    opacity: 0.4,
  },
  syncButtonText: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: '600',
    color: THEME.colors.textWhite,
  },
  syncMessage: {
    fontSize: 13,
    color: THEME.colors.brandGreen,
    marginTop: 8,
    textAlign: 'center',
  },
  joinButton: {
    backgroundColor: THEME.colors.brandGreen,
    borderRadius: THEME.borderRadius.radiusPill,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 28,
  },
  joinButtonDisabled: {
    opacity: 0.4,
  },
  joinButtonText: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
  },
  input: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    fontSize: THEME.typography.fontSizeBody,
    color: THEME.colors.textPrimary,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.colors.divider,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginBottom: 10,
  },
  successText: {
    color: THEME.colors.brandGreen,
    fontSize: 14,
    marginBottom: 10,
  },
  registerButton: {
    backgroundColor: THEME.colors.brandGreen,
    borderRadius: THEME.borderRadius.radiusPill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  registerButtonDisabled: {
    opacity: 0.4,
  },
  registerButtonText: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
  },
  inputHint: {
    fontSize: THEME.typography.fontSizeSmall,
    color: 'rgba(255,255,255,0.6)',
    marginTop: -6,
    marginBottom: 10,
    paddingLeft: 4,
  },
});
