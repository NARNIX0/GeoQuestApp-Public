import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import useFinds from '../api/useFinds';
import ScreenMessage from '../components/ScreenMessage';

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
    <View style={styles.container}>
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
    backgroundColor: '#111827',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 28,
    color: '#f8fafc',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    flexGrow: 1,
  },
  row: {
    backgroundColor: '#1f2937',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  cacheName: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    color: '#f9fafb',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#9ca3af',
  },
});
