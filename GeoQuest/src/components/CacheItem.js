import { StyleSheet, Text, View } from 'react-native';

export default function CacheItem({ cache, isFound }) {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>{cache?.CacheName}</Text>
      <Text
        style={[
          styles.status,
          isFound ? styles.statusFound : styles.statusNotFound,
        ]}
      >
        {isFound ? 'Found' : 'Not found'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#1f2937',
    marginBottom: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    color: '#f9fafb',
  },
  status: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '600',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  statusFound: {
    backgroundColor: '#14532d',
    color: '#86efac',
  },
  statusNotFound: {
    backgroundColor: '#374151',
    color: '#9ca3af',
  },
});
