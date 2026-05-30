import React, { useCallback } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { Text, Button, ActivityIndicator, IconButton, Surface } from 'react-native-paper';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/src/contexts/AuthContext';
import { useCounter } from '@/src/contexts/CounterContext';
import { CounterSelector } from '@/src/components/CounterSelector';
import { EmptyState } from '@/src/components/EmptyState';
import { brandColors, spacing } from '@/src/theme/theme';
import { releaseCounter } from '@/src/services/counterService';

export default function SelectCounterScreen({ inTabBar = false }: { inTabBar?: boolean }) {
  const { user, logout } = useAuth();
  const { counters, isLoadingCounters, selectCounter, leaveCounter } = useCounter();

  const handleSelectCounter = useCallback(async (counterId: string) => {
    const activeUserCounter = counters.find(c => c.isActive && c.currentUserId === user?.id);
    if (activeUserCounter && activeUserCounter.id !== counterId) {
      Alert.alert('Session Active', `You are already logged into ${activeUserCounter.name}. Please stop billing on that counter first.`);
      return;
    }

    const success = await selectCounter(counterId);
    if (success) {
      if (user?.role === 'admin') {
        router.push('/(admin)/terminal/pos');
      } else {
        router.push('/(counter)/terminal');
      }
    } else {
      Alert.alert('Counter Unavailable', 'This counter is currently in use by someone else.');
    }
  }, [selectCounter, counters, user]);

  const handleLogout = useCallback(async () => {
    await logout();
    router.replace('/');
  }, [logout]);

  const activeUserCounter = counters.find(c => c.isActive && c.currentUserId === user?.id);

  const handleStopBilling = useCallback(async () => {
    if (activeUserCounter) {
      await releaseCounter(activeUserCounter.id);
      leaveCounter();
    }
  }, [activeUserCounter, leaveCounter]);

  if (isLoadingCounters) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={brandColors.blue} />
        <Text style={{ marginTop: 12, color: '#757575' }}>Loading counters...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={inTabBar ? ['left', 'right'] : ['bottom', 'left', 'right']}>
      <Stack.Screen 
        options={{ 
          headerLeft: undefined
        }} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Welcome header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Welcome, {user?.name || 'User'}!</Text>
            <Text style={styles.instruction}>Select a counter to start billing</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Button mode="text" onPress={handleLogout} textColor={brandColors.red} compact>
              Logout
            </Button>
          </View>
        </View>

        {activeUserCounter && (
          <Surface style={styles.activeBanner} elevation={1}>
            <Text style={styles.activeBannerText}>
              Active on <Text style={{ fontWeight: '700' }}>{activeUserCounter.name}</Text>
            </Text>
            <Button mode="contained" buttonColor={brandColors.red} onPress={handleStopBilling} compact>
              Stop Billing
            </Button>
          </Surface>
        )}

        {counters.length === 0 ? (
          <EmptyState
            icon="storefront-outline"
            title="No Counters Available"
            message="Ask the admin to create counters first."
          />
        ) : (
          <CounterSelector
            counters={counters}
            currentUserId={user?.id}
            onSelect={handleSelectCounter}
          />
        )}

        {/* Quick link to order history */}
        <View style={styles.footer}>
          <Button
            mode="outlined"
            onPress={() => router.push('/(counter)/orders')}
            icon="history"
            style={styles.historyButton}
          >
            View Order History
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  welcome: { fontSize: 20, fontWeight: '700', color: '#212121' },
  instruction: { fontSize: 14, color: '#757575', marginTop: 2 },
  activeBanner: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeBannerText: { fontSize: 16, color: '#424242' },
  footer: { padding: spacing.lg },
  historyButton: { borderRadius: 12 },
  scrollContent: { paddingBottom: spacing.lg },
});
