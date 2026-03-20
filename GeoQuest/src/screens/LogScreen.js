import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import useFinds from '../api/useFinds';
import ScreenMessage from '../components/ScreenMessage';

export default function LogScreen() {
  const [finds, isLoading, reload] = useFinds();

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  if (isLoading) {
    return <ScreenMessage loading title="Loading finds..." />;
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
    const dateText = item?.FindDatetime
      ? new Date(item.FindDatetime).toLocaleString()
      : 'Unknown date';

    return (
      <View style={styles.row}>
        <Text style={styles.cacheName}>{cacheName}</Text>
        <Text style={styles.dateText}>{dateText}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={finds}
        keyExtractor={(item) => String(item.FindID)}
        contentContainerStyle={styles.listContent}
        renderItem={renderRow}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  row: {
    backgroundColor: '#f3f3f3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  cacheName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    opacity: 0.7,
  },
});
