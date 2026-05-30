import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, Surface, Divider } from 'react-native-paper';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '@/src/contexts/CartContext';
import { useCounter } from '@/src/contexts/CounterContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { QuantityControl } from '@/src/components/QuantityControl';
import { createOrderWithStockUpdate } from '@/src/services/stockService';
import { getNextOrderNumber } from '@/src/services/counterService';
import { brandColors, spacing } from '@/src/theme/theme';
import { formatCurrency } from '@/src/utils/formatters';

export default function CheckoutScreen() {
  const { user } = useAuth();
  const { items, totalAmount, totalSavings, itemCount, updateQty, incrementQty, removeItem, clearCart } = useCart();
  const { activeCounter } = useCounter();
  const insets = useSafeAreaInsets();
  const [familyId, setFamilyId] = useState('');
  const [phone, setPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!activeCounter) {
      Alert.alert('Session Ended', 'Your counter session has been unlocked or ended.');
      if (user?.role === 'admin') {
        router.replace('/(admin)/terminal');
      } else {
        router.replace('/(counter)/select-counter');
      }
    }
  }, [activeCounter, user]);

  const handlePlaceOrder = useCallback(async () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Add items to your cart before checkout.');
      return;
    }
    if (!activeCounter) {
      Alert.alert('No Counter', 'Please select a counter first.');
      return;
    }

    setLoading(true);
    try {
      const orderId = await getNextOrderNumber(activeCounter.id);
      await createOrderWithStockUpdate(
        orderId,
        activeCounter.id,
        items,
        totalAmount,
        totalSavings,
        { familyId: familyId.trim(), phone: phone.trim(), customerName: customerName.trim() },
        user?.id || ''
      );
      clearCart();
      if (user?.role === 'admin') {
        router.replace({
          pathname: '/(admin)/terminal/success',
          params: { orderId, totalAmount: totalAmount.toString(), totalSavings: totalSavings.toString() },
        });
      } else {
        router.replace({
          pathname: '/(counter)/success',
          params: { orderId, totalAmount: totalAmount.toString(), totalSavings: totalSavings.toString() },
        });
      }
    } catch (error: any) {
      console.error('Order error:', error);
      Alert.alert('Order Failed', error.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [items, totalAmount, totalSavings, activeCounter, familyId, phone, customerName, clearCart]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 + insets.bottom }]}>
        {/* Customer Info (Optional) */}
        <Surface style={styles.section} elevation={1}>
          <Text style={styles.sectionTitle}>Customer Info (Optional)</Text>
          <TextInput label="Family ID" value={familyId} onChangeText={setFamilyId} mode="outlined" style={styles.input} dense left={<TextInput.Icon icon="card-account-details" />} />
          <TextInput label="Phone" value={phone} onChangeText={setPhone} mode="outlined" style={styles.input} dense keyboardType="phone-pad" left={<TextInput.Icon icon="phone" />} />
          <TextInput label="Name" value={customerName} onChangeText={setCustomerName} mode="outlined" style={styles.input} dense left={<TextInput.Icon icon="account" />} />
        </Surface>

        {/* Cart Items */}
        <Surface style={styles.section} elevation={1}>
          <Text style={styles.sectionTitle}>Cart ({itemCount} items)</Text>
          {items.map((item, index) => (
            <View key={item.productId}>
              {index > 0 && <Divider style={styles.divider} />}
              <View style={styles.itemRow}>
                {item.imageURL ? (
                  <Image source={{ uri: item.imageURL }} style={styles.itemImage} contentFit="contain" />
                ) : (
                  <View style={[styles.itemImage, styles.itemImagePlaceholder]}>
                    <Text style={{ fontSize: 20 }}>📦</Text>
                  </View>
                )}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.mrp}>{formatCurrency(item.mrp)}</Text>
                    <Text style={styles.sellPrice}>{formatCurrency(item.sellPrice)}</Text>
                    <Text style={styles.itemTotal}>= {formatCurrency(item.sellPrice * item.qty)}</Text>
                  </View>
                </View>
                <QuantityControl
                  quantity={item.qty}
                  onIncrement={(amount) => incrementQty(item.productId, amount)}
                  onDecrement={() => item.qty <= 1 ? removeItem(item.productId) : incrementQty(item.productId, -1)}
                  onChangeQty={(qty) => updateQty(item.productId, qty)}
                  compact
                />
              </View>
            </View>
          ))}
        </Surface>

        {/* Order Summary */}
        <Surface style={styles.summaryCard} elevation={2}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal ({itemCount} items)</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalAmount)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.savingsRow]}>
            <View style={styles.savingsLeft}>
              <Ionicons name="trending-down" size={16} color={brandColors.green} />
              <Text style={styles.savingsLabel}>Total Savings</Text>
            </View>
            <Text style={styles.savingsValue}>{formatCurrency(totalSavings)}</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
          </View>
        </Surface>
      </ScrollView>

      {/* Place Order Button */}
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EEE' }}>
        <View style={styles.bottomBar}>
          <Button
            mode="contained"
            onPress={handlePlaceOrder}
            loading={loading}
            disabled={loading || items.length === 0}
            style={styles.placeOrderButton}
            contentStyle={styles.placeOrderContent}
            labelStyle={styles.placeOrderLabel}
            icon="check-circle"
          >
            {loading ? 'Placing Order...' : `Place Order · ${formatCurrency(totalAmount)}`}
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  scrollContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: 100 },
  section: { borderRadius: 16, padding: spacing.lg, backgroundColor: '#FFF', gap: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#212121', marginBottom: 4 },
  input: { backgroundColor: '#FFF' },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, gap: 8 },
  itemImage: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#F5F7FA' },
  itemImagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  itemInfo: { flex: 1, marginRight: 8 },
  itemName: { fontSize: 14, fontWeight: '600', color: '#212121' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  mrp: { fontSize: 12, color: '#9E9E9E', textDecorationLine: 'line-through' },
  sellPrice: { fontSize: 13, fontWeight: '600', color: brandColors.green },
  itemTotal: { fontSize: 13, fontWeight: '700', color: '#424242' },
  divider: { marginVertical: 4 },
  summaryCard: { borderRadius: 16, padding: spacing.lg, backgroundColor: '#FFF', gap: spacing.sm },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 14, color: '#616161' },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#424242' },
  savingsRow: { backgroundColor: '#E8F5E9', marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  savingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  savingsLabel: { fontSize: 14, fontWeight: '600', color: brandColors.green },
  savingsValue: { fontSize: 16, fontWeight: '800', color: brandColors.green },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#212121' },
  totalValue: { fontSize: 22, fontWeight: '800', color: brandColors.blue },
  bottomBar: { padding: spacing.lg, backgroundColor: '#FFF' },
  placeOrderButton: { borderRadius: 12 },
  placeOrderContent: { height: 52 },
  placeOrderLabel: { fontSize: 16, fontWeight: '700' },
});
