import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../utils/theme';

export default function CacheItem({ cache, isFound }) {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>{cache?.CacheName}</Text>
      {cache?.CachePoints != null && (
        <Text style={styles.points}>⭐ {cache.CachePoints} pts</Text>
      )}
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
  },
  name: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    marginBottom: 6,
    color: THEME.colors.textPrimary,
  },
  status: {
    alignSelf: 'flex-start',
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: '600',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: THEME.borderRadius.radiusPill,
  },
  statusFound: {
    backgroundColor: THEME.colors.brandGreen,
    color: THEME.colors.textWhite,
  },
  statusNotFound: {
    backgroundColor: THEME.colors.divider,
    color: THEME.colors.textPrimary,
  },
  points: {
    fontSize: THEME.typography.fontSizeSmall,
    color: THEME.colors.accentGold,
    marginBottom: 6,
  },
});
