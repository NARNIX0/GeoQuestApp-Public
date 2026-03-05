import { StyleSheet, View } from 'react-native';

import ScreenMessage from '../components/ScreenMessage';

export default function ProfileScreen() {
  return (
    <View style={styles.root}>
      <ScreenMessage
        title="Profile"
        detail="User and event selection will appear here."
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
