import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import useFinds from '../api/useFinds';
import ScreenMessage from '../components/ScreenMessage';
import { THEME } from '../utils/theme';

function formatFindDate(value) {
  if (!value) return 'Unknown date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function LogScreen() {
  const insets = useSafeAreaInsets();
  const [finds, isLoading, reload, error] = useFinds();

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  if (isLoading) {
    return <ScreenMessage loading title="Loading finds..." />;
  }

  if (error) {
    return (
      <ScreenMessage
        title="Could not load finds."
        detail={String(error)}
      />
    );
  }

  if (!finds?.length) {
    return (
      <ScreenMessage
        title="No finds yet"
        detail="Your find history will appear here after caches are marked as found."
      />
    );
  }

  const renderRow = ({ item }) => {
    const cacheName = item?.FindCache?.CacheName ?? 'Unknown cache';
    const dateText = formatFindDate(item?.FindDatetime);

    return (
      <View style={styles.row}>
        <Text style={styles.cacheName}>{cacheName}</Text>
        <Text style={styles.dateText}>{dateText}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Find Log</Text>
      <FlatList
        data={finds}
        keyExtractor={(item) => String(item.FindID)}
        contentContainerStyle={styles.listContent}
        renderItem={renderRow}
        showsVerticalScrollIndicator={false}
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
    marginBottom: 14,
  },
  listContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingTop: 4,
    paddingBottom: 32,
    flexGrow: 1,
  },
  row: {
    backgroundColor: THEME.colors.cardSurface,
    borderRadius: THEME.borderRadius.radiusCard,
    paddingVertical: 14,
    paddingHorizontal: THEME.spacing.cardPadding,
    marginBottom: THEME.spacing.rowGap,
    ...THEME.shadows.cardShadow,
  },
  cacheName: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textPrimary,
    marginBottom: 6,
  },
  dateText: {
    fontSize: THEME.typography.fontSizeSmall,
    color: THEME.colors.textPrimary,
    opacity: 0.6,
  },
});
