import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';

export default function CacheDetailScreen() {
  const route = useRoute();
  const { cache } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{cache.CacheName}</Text>
      <Text style={styles.description}>{cache.CacheDescription}</Text>
      <View style={styles.hintBox}>
        <Text style={styles.hintLabel}>Clue</Text>
        <Text style={styles.hintText}>{cache.CacheHint}</Text>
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
});
