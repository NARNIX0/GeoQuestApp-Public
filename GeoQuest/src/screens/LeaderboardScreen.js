import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { API_KEY, STORAGE_KEYS } from '../api/constants';
import useLoad from '../api/useLoad';
import useCurrentPlayer from '../api/useCurrentPlayer';
import { useStore } from '../api/useStore';
import ScreenMessage from '../components/ScreenMessage';
import { THEME } from '../utils/theme';

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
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
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Leaderboard</Text>
      <ScrollView contentContainerStyle={styles.listContent}>
        <View style={styles.card}>
          {rows.map((item, index) => {
            const isCurrent = currentPlayer?.PlayerID === item?.PlayerID;
            const playerName =
              item?.PlayerUser?.UserUsername ?? `Player ${item.PlayerUserID}`;
            const avatarUrl = item?.PlayerUser?.UserImageURL ?? null;
            const isLast = index === rows.length - 1;
            return (
              <View key={item.PlayerID}>
                <View style={[styles.row, isCurrent && styles.currentRow]}>
                  <Text style={styles.rank}>#{index + 1}</Text>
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
                  <Ionicons name="star" size={14} color={THEME.colors.accentGold} style={styles.starIcon} />
                  <Text style={styles.points}>{item.totalPoints} pts</Text>
                </View>
                {!isLast && <View style={styles.rowDivider} />}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME.colors.backgroundPrimary,
  },
  title: {
    fontSize: THEME.typography.fontSizeSectionHeader,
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
    ...THEME.shadows.cardShadow,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: THEME.spacing.rowGap,
    paddingHorizontal: THEME.spacing.cardPadding,
  },
  currentRow: {
    backgroundColor: 'rgba(51,138,86,0.08)',
  },
  rowDivider: {
    height: 1,
    backgroundColor: THEME.colors.divider,
    marginHorizontal: THEME.spacing.cardPadding,
  },
  rank: {
    width: 40,
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.brandGreen,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
  },
  avatarFallback: {
    backgroundColor: THEME.colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: THEME.colors.textPrimary,
    fontSize: 14,
    fontWeight: THEME.typography.fontWeightBold,
  },
  name: {
    flex: 1,
    fontSize: THEME.typography.fontSizeBody,
    color: THEME.colors.textPrimary,
  },
  youBadge: {
    fontSize: THEME.typography.fontSizeSmall,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textWhite,
    backgroundColor: THEME.colors.brandGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: THEME.borderRadius.radiusPill,
    marginRight: 6,
  },
  starIcon: {
    marginRight: 4,
  },
  points: {
    fontSize: THEME.typography.fontSizeBody,
    fontWeight: THEME.typography.fontWeightBold,
    color: THEME.colors.textPrimary,
  },
});
