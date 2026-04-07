import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API_KEY } from '../api/constants';
import useLoad from '../api/useLoad';
import CacheItem from '../components/CacheItem';
import ScreenMessage from '../components/ScreenMessage';
import { THEME } from '../utils/theme';

export default function CacheListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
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
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Caches</Text>
      <FlatList
        data={caches}
        keyExtractor={(item) => String(item.CacheID)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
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
    backgroundColor: THEME.colors.backgroundPrimary,
  },
  title: {
    fontSize: THEME.typography.fontSizeTitle,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
    marginHorizontal: THEME.spacing.screenPadding,
    marginTop: 20,
    marginBottom: 12,
  },
  listContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    marginBottom: THEME.spacing.rowGap,
    overflow: 'hidden',
    ...THEME.shadows.cardShadow,
  },
});
