import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { AppProvider, useApp } from './src/context/AppContext';
import SplashScreen     from './src/screens/SplashScreen';
import AuthScreen       from './src/screens/AuthScreen';
import ConnectWatchScreen from './src/screens/ConnectWatchScreen';
import HomeScreen       from './src/screens/HomeScreen';
import AnalyticsScreen  from './src/screens/AnalyticsScreen';
import TherapyCatalogScreen from './src/screens/TherapyCatalogScreen';
import PeerSupportScreen from './src/screens/PeerSupportScreen';
import CalibrationScreen from './src/screens/CalibrationScreen';
import InterventionScreen from './src/screens/InterventionScreen';
import PeerChatScreen   from './src/screens/PeerChatScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#5B4CE6',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#EDEBF8',
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
          elevation: 12,
          shadowColor: '#5B4CE6',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.07,
          shadowRadius: 12,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconMap = {
            Beranda:  focused ? 'home'          : 'home-outline',
            Napas:    focused ? 'leaf'           : 'leaf-outline',
            Wawasan:  focused ? 'stats-chart'    : 'stats-chart-outline',
            Dukungan: focused ? 'people'         : 'people-outline',
          };
          return <Ionicons name={iconMap[route.name] || 'ellipse-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Beranda"  component={HomeScreen} />
      <Tab.Screen name="Napas"    component={TherapyCatalogScreen} />
      <Tab.Screen name="Wawasan"  component={AnalyticsScreen} />
      <Tab.Screen name="Dukungan" component={PeerSupportScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="Splash"       component={SplashScreen} />
      <Stack.Screen name="Auth"         component={AuthScreen} />
      <Stack.Screen name="ConnectWatch" component={ConnectWatchScreen} />
      <Stack.Screen name="MainTabs"     component={MainTabs} />
      <Stack.Screen
        name="Calibration"
        component={CalibrationScreen}
        options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
      />
      <Stack.Screen
        name="Intervention"
        component={InterventionScreen}
        options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
      />
      <Stack.Screen name="PeerChat" component={PeerChatScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
