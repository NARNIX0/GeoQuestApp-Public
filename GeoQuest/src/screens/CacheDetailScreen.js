import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as api from '../api/api';
import { API_KEY, STORAGE_KEYS } from '../api/constants';
import uploadPhoto from '../api/uploadPhoto';
import useCurrentPlayer from '../api/useCurrentPlayer';
import { useStore } from '../api/useStore';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import getDistance from '../utils/getDistance';
import getBearing, { bearingToLabel } from '../utils/getBearing';

const UNLOCK_THRESHOLD_METRES = 30;

export default function CacheDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { cache } = route.params;
  const currentPlayer = useCurrentPlayer();
  const [selectedEvent] = useStore(STORAGE_KEYS.CURRENT_EVENT);
  const [userLocation, setUserLocation] = useState(null);
  const [deviceHeading, setDeviceHeading] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [isFound, setIsFound] = useState(false);
  const [foundPhotoUrl, setFoundPhotoUrl] = useState(null);

  useEffect(() => {
    let subscription;
    async function startWatching() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 0 },
        (location) => setUserLocation(location.coords)
      );
    }
    startWatching();
    return () => {
      if (subscription) subscription.remove();
    };
  }, []);

  useEffect(() => {
    Magnetometer.setUpdateInterval(300);
    const sub = Magnetometer.addListener(({ x, y }) => {
      let heading = (Math.atan2(y, x) * 180) / Math.PI;
      if (heading < 0) heading += 360;
      setDeviceHeading(heading);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!currentPlayer?.PlayerID || !selectedEvent?.EventID) return;
    api.get(`/finds/events/${selectedEvent.EventID}?key=${API_KEY}`).then((response) => {
      if (!response.isSuccess || !Array.isArray(response.result)) return;
      const existing = response.result.find(
        (f) => f.FindPlayerID === currentPlayer.PlayerID && f.FindCacheID === cache.CacheID
      );
      if (existing) {
        setIsFound(true);
        setFoundPhotoUrl(existing.FindImageURL ?? null);
      }
    });
  }, [currentPlayer, selectedEvent]);

  const distance =
    userLocation !== null
      ? Math.round(
          getDistance(
            userLocation.latitude,
            userLocation.longitude,
            cache.CacheLatitude,
            cache.CacheLongitude
          )
        )
      : null;

  const directionLabel =
    userLocation !== null
      ? bearingToLabel(
          (getBearing(
            userLocation.latitude,
            userLocation.longitude,
            cache.CacheLatitude,
            cache.CacheLongitude
          ) -
            deviceHeading +
            360) %
            360
        )
      : null;

  const isUnlocked = distance !== null && distance <= UNLOCK_THRESHOLD_METRES;

  async function handleTakePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleMarkAsFound() {
    if (!currentPlayer?.PlayerID) {
      setSubmitError('You need to join an event first before marking a cache as found.');
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    let uploadedPhotoUrl = '';
    if (photoUri) {
      uploadedPhotoUrl = await uploadPhoto(cache.CacheID, photoUri);
    }
    const response = await api.post(`/finds?key=${API_KEY}`, {
      FindPlayerID: currentPlayer.PlayerID,
      FindCacheID: cache.CacheID,
      FindDatetime: new Date().toISOString(),
      FindImageURL: uploadedPhotoUrl,
    });
    setIsSubmitting(false);
    if (response.isSuccess) {
      setIsFound(true);
      setFoundPhotoUrl(uploadedPhotoUrl || null);
    } else {
      setSubmitError(response.message ?? 'Could not submit find.');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{cache.CacheName}</Text>
      <Text style={styles.description}>{cache.CacheDescription}</Text>
      <View style={styles.hintBox}>
        <Text style={styles.hintLabel}>Clue</Text>
        <Text style={styles.hintText}>{cache.CacheClue}</Text>
      </View>
      <View style={styles.distanceBox}>
        <Text style={styles.distanceLabel}>Distance</Text>
        <Text style={styles.distanceValue}>
          {distance !== null ? `${distance} m` : 'Calculating...'}
        </Text>
      </View>
      <View style={styles.compassBox}>
        <Text style={styles.compassLabel}>Direction</Text>
        <Text style={styles.compassValue}>
          {directionLabel !== null ? directionLabel : 'Calculating...'}
        </Text>
      </View>
      <View style={[styles.unlockBox, userLocation === null ? styles.unlockBoxWaiting : isUnlocked ? styles.unlockBoxOpen : styles.unlockBoxLocked]}>
        <Text style={styles.unlockIcon}>{userLocation === null ? '📡' : isUnlocked ? '🔓' : '🔒'}</Text>
        <Text style={styles.unlockText}>
          {userLocation === null
            ? 'Waiting for GPS...'
            : isUnlocked
            ? 'Cache unlocked — you are close enough!'
            : `${distance - UNLOCK_THRESHOLD_METRES} m to go to unlock`}
        </Text>
      </View>
      {isUnlocked && (
        <>
          <Pressable style={styles.photoButton} onPress={handleTakePhoto}>
            <Text style={styles.photoButtonText}>
              {photoUri ? 'Retake Photo' : 'Take Photo'}
            </Text>
          </Pressable>
          {photoUri && (
            <Image source={{ uri: photoUri }} style={styles.photoPreview} />
          )}
        </>
      )}
      {isFound ? (
        <View style={styles.foundConfirmBox}>
          <Text style={styles.foundConfirmText}>Found! ✓</Text>
          {foundPhotoUrl ? (
            <Image source={{ uri: foundPhotoUrl }} style={styles.photoPreview} />
          ) : null}
        </View>
      ) : (
        <>
          {submitError && <Text style={styles.errorText}>{submitError}</Text>}
          <Pressable
            style={[styles.foundButton, (!isUnlocked || isSubmitting) && styles.foundButtonDisabled]}
            onPress={handleMarkAsFound}
            disabled={!isUnlocked || isSubmitting}
          >
            <Text style={styles.foundButtonText}>
              {isSubmitting ? 'Submitting...' : 'Mark as Found'}
            </Text>
          </Pressable>
        </>
      )}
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
    paddingTop: 60,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#ccc',
    lineHeight: 24,
    marginBottom: 24,
  },
  hintBox: {
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
  },
  hintLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  hintText: {
    fontSize: 15,
    color: '#ccc',
    lineHeight: 22,
  },
  distanceBox: {
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
  },
  distanceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  distanceValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  compassBox: {
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    padding: 16,
  },
  compassLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#34C759',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  compassValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  unlockBox: {
    borderRadius: 10,
    padding: 16,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  unlockBoxLocked: {
    backgroundColor: '#2a1a1a',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  unlockBoxWaiting: {
    backgroundColor: '#1e1e1e',
    borderWidth: 1,
    borderColor: '#444',
  },
  unlockBoxOpen: {
    backgroundColor: '#1a2a1a',
    borderWidth: 1,
    borderColor: '#34C759',
  },
  unlockIcon: {
    fontSize: 24,
  },
  unlockText: {
    fontSize: 15,
    color: '#fff',
    flexShrink: 1,
  },
  photoButton: {
    marginTop: 16,
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
  },
  photoButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  photoPreview: {
    marginTop: 12,
    width: '100%',
    height: 200,
    borderRadius: 10,
  },
  foundButton: {
    marginTop: 24,
    backgroundColor: '#34C759',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  foundButtonDisabled: {
    backgroundColor: '#2a2a2a',
  },
  foundButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 4,
  },
  foundConfirmBox: {
    marginTop: 24,
    backgroundColor: '#1a2a1a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#34C759',
    padding: 20,
    alignItems: 'center',
  },
  foundConfirmText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#34C759',
    marginBottom: 12,
  },
});
