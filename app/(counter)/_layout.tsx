import React from 'react';
import { Stack } from 'expo-router';
import { brandColors } from '@/src/theme/theme';

export default function CounterLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: brandColors.blue },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="select-counter" options={{ title: 'Select Counter', headerBackVisible: false }} />
      <Stack.Screen name="terminal" options={{ title: 'Billing Terminal' }} />
      <Stack.Screen name="checkout" options={{ title: 'Checkout', presentation: 'modal' }} />
      <Stack.Screen name="success" options={{ title: 'Order Complete', headerShown: false }} />
      <Stack.Screen name="orders/index" options={{ title: 'Order History' }} />
      <Stack.Screen name="orders/[orderId]" options={{ title: 'Edit Order' }} />
    </Stack>
  );
}
