import React from 'react';
import { Stack } from 'expo-router';
import { brandColors } from '@/src/theme/theme';

export default function AdminTerminalLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: brandColors.blue },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Select Counter', headerBackVisible: false }} />
      <Stack.Screen name="pos" options={{ title: 'Billing Terminal' }} />
      <Stack.Screen name="checkout" options={{ title: 'Checkout', presentation: 'modal' }} />
      <Stack.Screen name="success" options={{ title: 'Order Complete', headerShown: false }} />
    </Stack>
  );
}
