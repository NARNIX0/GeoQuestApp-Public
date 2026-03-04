import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function ScreenMessage({ title, detail, loading }) {
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator style={styles.spinner} size="large" />
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  spinner: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  detail: {
    marginTop: 8,
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
});
