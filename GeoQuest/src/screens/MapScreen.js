import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEFAULT_REGION, API_KEY, STORAGE_KEYS } from '../api/constants';
import updateUserLocation from '../api/updateUserLocation';
import useLoad from '../api/useLoad';
import { useStore } from '../api/useStore';

export default function MapScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [userLocation, setUserLocation] = useState(null);
  const [selectedEvent] = useStore(STORAGE_KEYS.CURRENT_EVENT);
  const eventId = selectedEvent?.EventID ?? null;
  const [caches] = useLoad(eventId ? `/caches/events/${eventId}?key=${API_KEY}` : null);

  useEffect(() => {
    async function getLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const location = await Location.getCurrentPositionAsync();
      setUserLocation(location.coords);
      updateUserLocation(1, location.coords.latitude, location.coords.longitude);
    }
    getLocation();
  }, []);

  if (!selectedEvent) {
    return (
      <View style={[styles.fallback, { paddingTop: insets.top }]}>
        <Text style={styles.fallbackText}>No event selected. Go to Profile to join an event.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={
          userLocation
            ? {
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
                latitudeDelta: DEFAULT_REGION.latitudeDelta,
                longitudeDelta: DEFAULT_REGION.longitudeDelta,
              }
            : DEFAULT_REGION
        }
        showsUserLocation
      >
        {caches.map((cache) => (
          <Marker
            key={cache.CacheID}
            coordinate={{ latitude: cache.CacheLatitude, longitude: cache.CacheLongitude }}
            pinColor="red"
            onPress={() => navigation.navigate('CacheDetailScreen', { cache })}
          />
        ))}
      </MapView>
      <View style={[styles.titleBox, { top: insets.top + 12 }]}>
        <Text style={styles.title}>GeoQuest</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  titleBox: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
  },
  fallback: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  fallbackText: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
  },
});
