import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { API_KEY } from '../api/constants';
import useLoad from '../api/useLoad';
import CacheItem from '../components/CacheItem';
import ScreenMessage from '../components/ScreenMessage';

export default function CacheListScreen({ navigation }) {
  const [caches, , isLoading, , error] = useLoad(`/caches?key=${API_KEY}`);

  if (isLoading) {
    return <ScreenMessage loading title="Loading caches..." />;
  }

  if (error) {
    return (
      <ScreenMessage title="Could not load caches." detail={String(error)} />
    );
  }

  if (!caches?.length) {
    return (
      <ScreenMessage
        title="No caches yet"
        detail="Caches for this event will appear here once they are available."
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Caches</Text>
      <FlatList
        data={caches}
        keyExtractor={(item) => String(item.CacheID)}
        contentContainerStyle={styles.listContent}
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
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
});
