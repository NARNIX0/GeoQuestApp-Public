import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import MapScreen from './src/screens/MapScreen';
import CacheListScreen from './src/screens/CacheListScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LogScreen from './src/screens/LogScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import CacheDetailScreen from './src/screens/CacheDetailScreen';
import { THEME } from './src/utils/theme';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function tabIcon(activeName, inactiveName) {
  return ({ color, focused }) => (
    <Ionicons name={focused ? activeName : inactiveName} size={24} color={color} />
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: THEME.colors.backgroundSecondary,
          borderTopWidth: 0,
          height: 64,
        },
        tabBarActiveTintColor: THEME.colors.textWhite,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.5)',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen name="Map" component={MapScreen} options={{ tabBarIcon: tabIcon('map', 'map-outline') }} />
      <Tab.Screen name="Caches" component={CacheListScreen} options={{ tabBarIcon: tabIcon('cube', 'cube-outline') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: tabIcon('person', 'person-outline') }} />
      <Tab.Screen name="Log" component={LogScreen} options={{ tabBarIcon: tabIcon('list', 'list-outline') }} />
      <Tab.Screen name="Leaderboard" component={LeaderboardScreen} options={{ tabBarIcon: tabIcon('trophy', 'trophy-outline') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="CacheDetailScreen" component={CacheDetailScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
