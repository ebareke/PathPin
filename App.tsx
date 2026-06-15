import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/state/AppContext';
import { NearbyScreen } from './src/screens/NearbyScreen';
import { NotesScreen } from './src/screens/NotesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { NoteEditScreen } from './src/screens/NoteEditScreen';
import { GuideScreen } from './src/screens/GuideScreen';
import { LockScreen } from './src/screens/LockScreen';
// Registers the geofence background task at import time.
import './src/services/geofence';
import { colors } from './src/theme';
import { t } from './src/i18n';
import type { RootStackParamList, TabParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    primary: colors.accent,
    text: colors.text,
  },
};

function TabIcon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{glyph}</Text>;
}

function Tabs() {
  // Keying on locale re-renders tab labels when the language changes.
  const { locale } = useApp();
  return (
    <Tab.Navigator
      key={locale}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tab.Screen
        name="Nearby"
        component={NearbyScreen}
        options={{ title: t('tabs.nearby'), tabBarIcon: ({ focused }) => <TabIcon glyph="📍" focused={focused} /> }}
      />
      <Tab.Screen
        name="Notes"
        component={NotesScreen}
        options={{ title: t('tabs.notes'), tabBarIcon: ({ focused }) => <TabIcon glyph="🗒️" focused={focused} /> }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: t('tabs.settings'), tabBarIcon: ({ focused }) => <TabIcon glyph="⚙️" focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}

function Root() {
  const { settings, ready, locale } = useApp();
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (ready && !settings.biometricLock) setUnlocked(true);
  }, [ready, settings.biometricLock]);

  if (!ready) return null;
  if (settings.biometricLock && !unlocked) {
    return <LockScreen onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <NavigationContainer theme={navTheme} key={locale}>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="NoteEdit" component={NoteEditScreen} options={{ presentation: 'modal', title: '' }} />
        <Stack.Screen name="Guide" component={GuideScreen} options={{ title: '' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}
