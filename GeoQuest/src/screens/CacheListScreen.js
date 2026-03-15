import { FlatList, StyleSheet, Text, View } from 'react-native';

import { API_KEY } from '../api/constants';
import useLoad from '../api/useLoad';
import ScreenMessage from '../components/ScreenMessage';

export default function CacheListScreen() {
  const [caches, , isLoading] = useLoad(`/caches?key=${API_KEY}`);

  if (isLoading) {
    return <ScreenMessage loading title="Loading caches..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={caches}
        keyExtractor={(item) => String(item.CacheID)}
        renderItem={({ item }) => <Text style={styles.itemText}>{item.CacheName}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  itemText: {
    fontSize: 16,
    marginBottom: 12,
  },
});
