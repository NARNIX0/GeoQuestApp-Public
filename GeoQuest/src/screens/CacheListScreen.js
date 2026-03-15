import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { API_KEY } from '../api/constants';
import useLoad from '../api/useLoad';
import CacheItem from '../components/CacheItem';
import ScreenMessage from '../components/ScreenMessage';

export default function CacheListScreen({ navigation }) {
  const [caches, , isLoading] = useLoad(`/caches?key=${API_KEY}`);

  if (isLoading) {
    return <ScreenMessage loading title="Loading caches..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={caches}
        keyExtractor={(item) => String(item.CacheID)}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('CacheDetailScreen', { cache: item })}
          >
            <CacheItem cache={item} isFound={false} />
          </Pressable>
        )}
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
});
