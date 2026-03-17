import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { DEFAULT_REGION, API_KEY } from '../api/constants';
import updateUserLocation from '../api/updateUserLocation';
import useLoad from '../api/useLoad';

export default function MapScreen() {
  const navigation = useNavigation();
  const [userLocation, setUserLocation] = useState(null);
  const [caches, , isLoading] = useLoad(`/caches/events/1?key=${API_KEY}`);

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
      >
        {userLocation && (
          <>
            <Marker coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}>
              <View style={styles.userDot} />
            </Marker>
            <Circle
              center={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
              radius={40}
              fillColor="rgba(0,122,255,0.15)"
              strokeColor="rgba(0,122,255,0.5)"
              strokeWidth={1}
            />
          </>
        )}
        {caches.map((cache) => (
          <Marker
            key={cache.CacheID}
            coordinate={{ latitude: cache.CacheLatitude, longitude: cache.CacheLongitude }}
            onPress={() => navigation.navigate('CacheDetailScreen', { cache })}
          >
            <View style={styles.cacheDot} />
          </Marker>
        ))}
      </MapView>
      <View style={styles.titleBox}>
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
    top: 48,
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
  userDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#007AFF',
    borderWidth: 2,
    borderColor: '#fff',
  },
  cacheDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F5A623',
    borderWidth: 2,
    borderColor: '#fff',
  },
});
