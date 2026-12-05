import React from 'react';
import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#07090e' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="WelcomeScreen" />
      <Stack.Screen name="PermissionsScreen" />
      <Stack.Screen name="BaselineScreen" />
    </Stack>
  );
}
