import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, ActivityIndicator, IconButton } from 'react-native-paper';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { useCounter } from '@/src/contexts/CounterContext';
import { subscribeToCounterOrders, subscribeToAllOrders } from '@/src/services/orderService';
import { deleteOrderWithStockReturn } from '@/src/services/stockService';
import { OrderCard } from '@/src/components/OrderCard';
import { SearchBarComponent } from '@/src/components/SearchBar';
import { EmptyState } from '@/src/components/EmptyState';
import { brandColors, spacing } from '@/src/theme/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Order } from '@/src/types';

export default function OrderHistoryScreen() {
  const { activeCounter } = useCounter();
  const params = useLocalSearchParams();
  const counterIdParam = typeof params.counterId === 'string' ? params.counterId : undefined;
  const targetId = counterIdParam || activeCounter?.id;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (targetId === 'all') {
      const unsubscribe = subscribeToAllOrders((data) => {
        setOrders(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } else if (targetId) {
      const unsubscribe = subscribeToCounterOrders(targetId, (data) => {
        setOrders(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, [targetId]);

  const filteredOrders = searchQuery.trim()
    ? orders.filter(o => {
        const q = searchQuery.trim().toLowerCase();
        return o.id.toLowerCase().includes(q) ||
          o.familyId?.toLowerCase().includes(q) ||
          o.phone?.includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.totalAmount.toString().includes(q) ||
          o.items.some(i => i.name.toLowerCase().includes(q));
      })
    : orders;

  const handleDelete = useCallback((order: Order) => {
    Alert.alert('Delete Order', `Delete order ${order.id}? All items will return to stock.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await deleteOrderWithStockReturn(order.id, order.items, order.totalAmount, order.totalSavings);
          } catch (err) {
            Alert.alert('Error', 'Failed to delete order.');
          }
        },
      },
    ]);
  }, []);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={brandColors.blue} /></View>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <IconButton 
              icon="arrow-left" 
              iconColor="#FFF" 
              size={24} 
              style={{ marginLeft: -8 }} 
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/');
                }
              }} 
            />
          )
        }}
      />
      <SearchBarComponent value={searchQuery} onChangeText={setSearchQuery} placeholder="Search by ID, name, phone..." />
      {filteredOrders.length === 0 ? (
        <EmptyState icon="receipt-outline" title="No Orders Yet" message={activeCounter ? "Orders for this counter will appear here" : "Select a counter to view its orders"} />
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              onPress={() => router.push({ pathname: '/(counter)/orders/[orderId]', params: { orderId: item.id } })}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingVertical: spacing.sm },
});
