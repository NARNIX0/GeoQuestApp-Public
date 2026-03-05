import React from 'react';
import { StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { DEFAULT_REGION } from '../api/constants';

export default function MapScreen() {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={styles.map}
      initialRegion={DEFAULT_REGION}
    />
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
