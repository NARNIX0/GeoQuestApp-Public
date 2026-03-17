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
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#f3f3f3',
    marginBottom: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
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
    backgroundColor: '#c8e6c9',
    color: '#1b5e20',
  },
  statusNotFound: {
    backgroundColor: '#e0e0e0',
    color: '#424242',
  },
});
