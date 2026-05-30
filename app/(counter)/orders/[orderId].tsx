import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, Divider, Surface, ActivityIndicator } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import { getOrderById } from '@/src/services/orderService';
import { editOrderWithStockReconciliation, deleteOrderWithStockReturn } from '@/src/services/stockService';
import { QuantityControl } from '@/src/components/QuantityControl';
import { brandColors, spacing } from '@/src/theme/theme';
import { formatCurrency } from '@/src/utils/formatters';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import type { Order, OrderItem } from '@/src/types';

export default function OrderEditScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [editedItems, setEditedItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!orderId) return;
    getOrderById(orderId).then(o => {
      setOrder(o);
      if (o) setEditedItems(o.items.map(i => ({ ...i })));
      setLoading(false);
    });
  }, [orderId]);

  const updateItemQty = useCallback((productId: string, newQty: number) => {
    setEditedItems(prev => {
      if (newQty <= 0) return prev.filter(i => i.productId !== productId);
      return prev.map(i => i.productId === productId ? { ...i, qty: newQty } : i);
    });
  }, []);

  const newTotal = editedItems.reduce((s, i) => s + i.sellPrice * i.qty, 0);
  const newSavings = editedItems.reduce((s, i) => s + (i.mrp - i.sellPrice) * i.qty, 0);

  const handleSave = useCallback(async () => {
    if (!order || editedItems.length === 0) return;
    setSaving(true);
    try {
      await editOrderWithStockReconciliation(
        order.id, order.items, editedItems, newTotal, newSavings, order.totalAmount, order.totalSavings
      );
      Alert.alert('Success', 'Order updated and stock reconciled.');
      router.back();
    } catch (err) {
      Alert.alert('Error', 'Failed to update order.');
    } finally {
      setSaving(false);
    }
  }, [order, editedItems, newTotal, newSavings]);

  const handleDelete = useCallback(async () => {
    if (!order) return;
    Alert.alert('Delete Order', `Delete ${order.id}? All items return to stock.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteOrderWithStockReturn(order.id, order.items, order.totalAmount, order.totalSavings);
            router.back();
          } catch (err) { Alert.alert('Error', 'Failed to delete.'); }
        },
      },
    ]);
  }, [order]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={brandColors.blue} /></View>;
  if (!order) return <View style={styles.center}><Text>Order not found</Text></View>;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: 100 + insets.bottom }]}>
        <Surface style={styles.card} elevation={1}>
          <Text style={styles.sectionTitle}>Edit Items</Text>
          {editedItems.map((item, idx) => (
            <View key={item.productId}>
              {idx > 0 && <Divider style={{ marginVertical: 6 }} />}
              <View style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>{formatCurrency(item.sellPrice)} × {item.qty} = {formatCurrency(item.sellPrice * item.qty)}</Text>
                </View>
                <QuantityControl
                  quantity={item.qty}
                  onIncrement={(amt) => updateItemQty(item.productId, item.qty + amt)}
                  onDecrement={() => updateItemQty(item.productId, item.qty - 1)}
                  onChangeQty={(qty) => updateItemQty(item.productId, qty)}
                  compact
                />
              </View>
            </View>
          ))}
        </Surface>

        <Surface style={styles.summaryCard} elevation={2}>
          <View style={styles.row}><Text style={styles.label}>New Total</Text><Text style={styles.totalValue}>{formatCurrency(newTotal)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>New Savings</Text><Text style={styles.savingsValue}>{formatCurrency(newSavings)}</Text></View>
        </Surface>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={{ backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EEE' }}>
        <View style={styles.bottomBar}>
          <Button mode="outlined" onPress={handleDelete} textColor={brandColors.red} style={styles.btn} icon="delete">Delete</Button>
          <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving || editedItems.length === 0} style={[styles.btn, { flex: 2 }]} icon="check">
            Save Changes
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: 100 },
  card: { borderRadius: 16, padding: spacing.lg, backgroundColor: '#FFF' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#212121', marginBottom: spacing.sm },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6, gap: 8 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '600', color: '#212121' },
  itemPrice: { fontSize: 12, color: '#757575', marginTop: 2 },
  summaryCard: { borderRadius: 16, padding: spacing.lg, backgroundColor: '#FFF', gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, color: '#616161' },
  totalValue: { fontSize: 20, fontWeight: '800', color: brandColors.blue },
  savingsValue: { fontSize: 16, fontWeight: '700', color: brandColors.green },
  bottomBar: { flexDirection: 'row', padding: spacing.lg, gap: spacing.sm, backgroundColor: '#FFF' },
  btn: { borderRadius: 12, flex: 1 },
});
