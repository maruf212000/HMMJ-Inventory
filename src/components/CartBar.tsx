import React from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { brandColors, spacing } from '../theme/theme';
import { formatCurrency } from '../utils/formatters';

interface CartBarProps {
  itemCount: number;
  totalAmount: number;
  totalSavings: number;
  onCheckout: () => void;
  onViewCart?: () => void;
  inTabBar?: boolean;
}

export const CartBar: React.FC<CartBarProps> = ({
  itemCount,
  totalAmount,
  totalSavings,
  onCheckout,
  onViewCart,
  inTabBar = false,
}) => {
  if (itemCount === 0) return null;

  return (
    <Surface style={styles.container} elevation={5}>
      <SafeAreaView edges={inTabBar ? ['left', 'right'] : ['bottom', 'left', 'right']}>
        <TouchableOpacity
          style={styles.innerContainer}
          onPress={onCheckout}
          activeOpacity={0.9}
        >
          {/* Left side — item count + savings */}
          <View style={styles.leftSection}>
            <View style={styles.itemCountBadge}>
              <Ionicons name="cart" size={18} color="#FFFFFF" />
              <Text style={styles.itemCountText}>{itemCount}</Text>
            </View>
            {totalSavings > 0 && (
              <Text style={styles.savingsText}>
                Saving {formatCurrency(totalSavings)}
              </Text>
            )}
          </View>

          {/* Right side — total + checkout */}
          <View style={styles.rightSection}>
            <Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
            <View style={styles.checkoutButton}>
              <Text style={styles.checkoutText}>Checkout</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </View>
          </View>
        </TouchableOpacity>
      </SafeAreaView>
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: brandColors.blue,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  innerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    gap: 4,
  },
  itemCountText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  savingsText: {
    color: '#A5D6A7',
    fontSize: 12,
    fontWeight: '600',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  totalAmount: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  checkoutText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
