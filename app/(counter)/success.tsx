import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/src/contexts/AuthContext';
import { brandColors, spacing } from '@/src/theme/theme';
import { formatCurrency } from '@/src/utils/formatters';

export default function SuccessScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ orderId: string; totalAmount: string; totalSavings: string }>();
  const total = parseFloat(params.totalAmount || '0');
  const savings = parseFloat(params.totalSavings || '0');

  return (
    <View style={styles.container}>
      {/* Checkmark */}
      <View style={styles.checkContainer}>
        <Ionicons name="checkmark-circle" size={100} color={brandColors.green} />
      </View>

      <Text style={styles.title}>Order Placed! 🎉</Text>
      <Text style={styles.orderId}>{params.orderId}</Text>

      {/* Amount card */}
      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>Total Amount</Text>
        <Text style={styles.amountValue}>{formatCurrency(total)}</Text>
      </View>

      {/* Savings card */}
      {savings > 0 && (
        <View style={styles.savingsCard}>
          <Ionicons name="heart" size={24} color={brandColors.green} />
          <View>
            <Text style={styles.savingsLabel}>Total Saved!</Text>
            <Text style={styles.savingsValue}>{formatCurrency(savings)}</Text>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Button mode="contained" onPress={() => router.back()} style={styles.button} contentStyle={styles.buttonContent} icon="cart-plus">
          New Order
        </Button>
        <Button mode="outlined" onPress={() => router.replace(user?.role === 'admin' ? '/(admin)/dashboard' : '/(counter)/orders')} style={styles.button} contentStyle={styles.buttonContent} icon="history">
          Order History
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  checkContainer: { marginBottom: spacing.lg },
  title: { fontSize: 28, fontWeight: '800', color: '#212121', marginBottom: 4 },
  orderId: { fontSize: 16, color: brandColors.blue, fontWeight: '600', marginBottom: spacing.xxl },
  amountCard: {
    backgroundColor: '#E3F2FD', borderRadius: 16, padding: spacing.xl,
    alignItems: 'center', width: '100%', marginBottom: spacing.md,
  },
  amountLabel: { fontSize: 14, color: '#616161', marginBottom: 4 },
  amountValue: { fontSize: 36, fontWeight: '800', color: brandColors.blue },
  savingsCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: '#E8F5E9', borderRadius: 16, padding: spacing.lg,
    width: '100%', marginBottom: spacing.xxl,
  },
  savingsLabel: { fontSize: 14, color: '#616161' },
  savingsValue: { fontSize: 24, fontWeight: '800', color: brandColors.green },
  actions: { width: '100%', gap: spacing.sm },
  button: { borderRadius: 12 },
  buttonContent: { height: 48 },
});
