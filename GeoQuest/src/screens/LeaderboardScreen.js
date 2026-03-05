import { StyleSheet, View } from 'react-native';

import ScreenMessage from '../components/ScreenMessage';

export default function LeaderboardScreen() {
  return (
    <View style={styles.root}>
      <ScreenMessage
        title="Leaderboard"
        detail="Rankings and scores will appear here."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
