import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { API_KEY } from '../api/constants';
import useLoad from '../api/useLoad';
import useCurrentPlayer from '../api/useCurrentPlayer';
import { useStore } from '../api/useStore';
import ScreenMessage from '../components/ScreenMessage';

export default function LeaderboardScreen() {
  const [selectedEvent] = useStore('selectedEvent');
  const currentPlayer = useCurrentPlayer();

  const eventId = selectedEvent?.id ?? selectedEvent?.EventID ?? 0;
  const hasSelectedEvent = Boolean(selectedEvent);

  const [players, , playersLoading] = useLoad(`/players/events/${eventId}?key=${API_KEY}`);
  const [finds, , findsLoading] = useLoad(`/finds/events/${eventId}?key=${API_KEY}`);

  if (!hasSelectedEvent) {
    return (
      <ScreenMessage
        title="No event selected"
        detail="Choose an event in Profile to load the leaderboard."
      />
    );
  }

  if (playersLoading || findsLoading) {
    return <ScreenMessage loading title="Loading leaderboard..." />;
  }

  const pointsByPlayer = {};
  finds.forEach((find) => {
    const playerId = find?.FindPlayerID;
    const points = find?.FindCache?.CachePoints ?? 0;
    pointsByPlayer[playerId] = (pointsByPlayer[playerId] ?? 0) + points;
  });

  const rows = players
    .map((player) => ({
      ...player,
      totalPoints: pointsByPlayer[player.PlayerID] ?? 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Leaderboard</Text>
      <ScrollView contentContainerStyle={styles.listContent}>
        {rows.map((item, index) => {
          const isCurrent = currentPlayer?.id === item?.PlayerUserID;
          const playerName =
            item?.PlayerUser?.UserUsername ?? `Player ${item.PlayerUserID}`;
          return (
            <View key={item.PlayerID} style={[styles.row, isCurrent && styles.currentRow]}>
              <Text style={styles.rank}>{index + 1}.</Text>
              <Text style={styles.name}>{playerName}</Text>
              <Text style={styles.points}>{item.totalPoints} pts</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f3f3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  currentRow: {
    backgroundColor: '#dbeafe',
  },
  rank: {
    width: 28,
    fontSize: 16,
    fontWeight: '600',
  },
  name: {
    flex: 1,
    fontSize: 16,
  },
  points: {
    fontSize: 14,
    fontWeight: '600',
  },
});
