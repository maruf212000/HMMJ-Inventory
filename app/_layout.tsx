import React from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { CartProvider } from '@/src/contexts/CartContext';
import { CounterProvider } from '@/src/contexts/CounterContext';
import { theme } from '@/src/theme/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <CounterProvider>
            <CartProvider>
              <StatusBar style="dark" />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(counter)" />
                <Stack.Screen name="(admin)" />
              </Stack>
            </CartProvider>
          </CounterProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
