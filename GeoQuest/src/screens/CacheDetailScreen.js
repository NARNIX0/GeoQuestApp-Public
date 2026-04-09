import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet, Linking } from 'react-native';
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
import { THEME } from '../utils/theme';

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
    Magnetometer.setUpdateInterval(300);// 300ms is smooth enough without draining
    const sub = Magnetometer.addListener(({ x, y }) => {
      let heading = (Math.atan2(y, x) * 180) / Math.PI;
      if (heading < 0) heading += 360;// 'atan2' returns -180 to 180 normalise to 0- 360
      setDeviceHeading(heading);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!currentPlayer?.PlayerID || !selectedEvent?.EventID) return;// check on load if this cache was already found avoids duplicate submissions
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
// subtract device heading from absolute bearing to get relative direction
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
        )// +360 before mod stops negative wraparound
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
      <Pressable
        style={styles.navigateButton}
        onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${cache.CacheLatitude},${cache.CacheLongitude}`)}
      >
        <Text style={styles.navigateButtonText}>Navigate to Cache</Text>
      </Pressable>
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
    backgroundColor: THEME.colors.backgroundPrimary,
  },
  content: {
    padding: THEME.spacing.screenPadding,
    paddingTop: 60,
    paddingBottom: 40,
  },
  name: {
    fontSize: THEME.typography.fontSizeSectionHeader,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
    marginBottom: 8,
  },
  description: {
    fontSize: THEME.typography.fontSizeBody,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 24,
    marginBottom: 20,
  },
  hintBox: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    marginBottom: THEME.spacing.rowGap,
    ...THEME.shadows.cardShadow,
  },
  hintLabel: {
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: '600',
    color: THEME.colors.accentGold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  hintText: {
    fontSize: THEME.typography.fontSizeBody,
    color: THEME.colors.textPrimary,
    lineHeight: 22,
  },
  distanceBox: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    marginBottom: THEME.spacing.rowGap,
    ...THEME.shadows.cardShadow,
  },
  distanceLabel: {
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: '600',
    color: THEME.colors.backgroundSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  distanceValue: {
    fontSize: 22,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textPrimary,
  },
  compassBox: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    ...THEME.shadows.cardShadow,
  },
  compassLabel: {
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: '600',
    color: THEME.colors.brandGreen,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  compassValue: {
    fontSize: 22,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textPrimary,
  },
  navigateButton: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    alignItems: 'center',
    marginTop: THEME.spacing.rowGap,
    ...THEME.shadows.cardShadow,
  },
  navigateButtonText: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: '600',
    color: THEME.colors.textPrimary,
  },
  unlockBox: {
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    marginTop: THEME.spacing.rowGap,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...THEME.shadows.cardShadow,
  },
  unlockBoxLocked: {
    backgroundColor: THEME.colors.cardSurface,
    borderWidth: 1,
    borderColor: THEME.colors.accentRed,
  },
  unlockBoxWaiting: {
    backgroundColor: THEME.colors.cardSurface,
    borderWidth: 1,
    borderColor: THEME.colors.divider,
  },
  unlockBoxOpen: {
    backgroundColor: THEME.colors.cardSurface,
    borderWidth: 1,
    borderColor: THEME.colors.brandGreen,
  },
  unlockIcon: {
    fontSize: 24,
  },
  unlockText: {
    fontSize: THEME.typography.fontSizeBody,
    color: THEME.colors.textPrimary,
    flexShrink: 1,
  },
  photoButton: {
    marginTop: THEME.spacing.rowGap,
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    padding: THEME.spacing.cardPadding,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.divider,
    ...THEME.shadows.cardShadow,
  },
  photoButtonText: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: '600',
    color: THEME.colors.textPrimary,
  },
  photoPreview: {
    marginTop: 12,
    width: '100%',
    height: 200,
    borderRadius: THEME.borderRadius.radiusCard,
  },
  foundButton: {
    marginTop: 24,
    backgroundColor: THEME.colors.brandGreen,
    borderRadius: THEME.borderRadius.radiusPill,
    paddingVertical: 14,
    paddingHorizontal: THEME.spacing.cardPadding,
    alignItems: 'center',
  },
  foundButtonDisabled: {
    opacity: 0.4,
  },
  foundButtonText: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
  },
  errorText: {
    color: THEME.colors.accentRed,
    fontSize: 14,
    marginTop: 12,
    marginBottom: 4,
  },
  foundConfirmBox: {
    marginTop: 24,
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusModal,
    borderWidth: 1,
    borderColor: THEME.colors.brandGreen,
    padding: THEME.spacing.cardPadding,
    alignItems: 'center',
    ...THEME.shadows.cardShadow,
  },
  foundConfirmText: {
    fontSize: THEME.typography.fontSizeSectionHeader,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.brandGreen,
    marginBottom: 12,
  },
});
