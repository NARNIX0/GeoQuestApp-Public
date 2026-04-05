import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { API_KEY, STORAGE_KEYS } from '../api/constants';
import useLoad from '../api/useLoad';
import useCurrentPlayer from '../api/useCurrentPlayer';
import { useStore } from '../api/useStore';
import ScreenMessage from '../components/ScreenMessage';

export default function LeaderboardScreen() {
  const [selectedEvent] = useStore(STORAGE_KEYS.CURRENT_EVENT);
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
          const avatarUrl = item?.PlayerUser?.UserImageURL ?? null;
          const isGold = index === 0;
          const isSilver = index === 1;
          const isBronze = index === 2;
          return (
            <View
              key={item.PlayerID}
              style={[
                styles.row,
                isGold && styles.rowGold,
                isSilver && styles.rowSilver,
                isBronze && styles.rowBronze,
                isCurrent && styles.currentRow,
              ]}
            >
              <Text
                style={[
                  styles.rank,
                  isGold && styles.rankGold,
                  isSilver && styles.rankSilver,
                  isBronze && styles.rankBronze,
                ]}
              >
                #{index + 1}
              </Text>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarFallbackText}>
                    {playerName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={styles.name}>{playerName}</Text>
              {isCurrent ? <Text style={styles.youBadge}>You</Text> : null}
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
    backgroundColor: '#0f172a',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#f8fafc',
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
    backgroundColor: '#1e293b',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  rowGold: {
    backgroundColor: '#3d3207',
  },
  rowSilver: {
    backgroundColor: '#374151',
  },
  rowBronze: {
    backgroundColor: '#3b2f2f',
  },
  currentRow: {
    borderWidth: 2,
    borderColor: '#38bdf8',
  },
  rank: {
    width: 44,
    fontSize: 15,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
  },
  avatarFallback: {
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
  },
  rankGold: {
    color: '#facc15',
  },
  rankSilver: {
    color: '#d1d5db',
  },
  rankBronze: {
    color: '#f59e0b',
  },
  name: {
    flex: 1,
    fontSize: 16,
    color: '#f8fafc',
  },
  youBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#bae6fd',
    backgroundColor: '#0369a1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginRight: 8,
  },
  points: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
  },
});
