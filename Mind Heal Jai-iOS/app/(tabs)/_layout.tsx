import React from 'react';
import { View, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppTourOverlay from '../../src/components/AppTourOverlay';

export default function TabLayout() {
  const isWeb = Platform.OS === 'web';
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0e121b',
          },
          headerTintColor: '#f8fafc',
          tabBarStyle: {
            backgroundColor: isWeb ? 'rgba(14, 18, 27, 0.92)' : '#0e121b',
            borderTopColor: 'rgba(0, 242, 254, 0.2)',
            borderTopWidth: 1,
            height: isWeb ? 62 : 85,
            paddingBottom: isWeb ? 6 : undefined,
            ...(isWeb ? {
              position: 'absolute',
              bottom: 10,
              left: 12,
              right: 12,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: 'rgba(0, 242, 254, 0.25)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.7), 0 0 20px rgba(0, 242, 254, 0.15)',
              overflow: 'hidden',
            } : {}),
          },
          tabBarActiveTintColor: '#00f2fe',
          tabBarInactiveTintColor: '#64748b',
        }}
      >
        {/* 1st Tab (Far Left): Telemetry */}
        <Tabs.Screen
          name="telemetry"
          options={{
            title: 'Telemetry',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="analytics" size={size} color={color} />
            ),
          }}
        />

        {/* 2nd Tab: Summary */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Summary',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="pulse" size={size} color={color} />
            ),
          }}
        />

        {/* 3rd Tab: Insights */}
        <Tabs.Screen
          name="insights"
          options={{
            title: 'Insights',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="eye" size={size} color={color} />
            ),
          }}
        />

        {/* 4th Tab: Self-Care */}
        <Tabs.Screen
          name="care"
          options={{
            title: 'Self-Care',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="leaf" size={size} color={color} />
            ),
          }}
        />

        {/* 5th Tab (Far Right): Backend */}
        <Tabs.Screen
          name="backend"
          options={{
            title: 'Backend',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="hardware-chip" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
      <AppTourOverlay />
    </View>
  );
}
