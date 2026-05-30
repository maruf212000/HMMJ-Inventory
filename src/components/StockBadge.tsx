import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { getStockColor, getStockLabel } from '../theme/theme';

interface StockBadgeProps {
  count: number;
  size?: 'small' | 'medium';
}

export const StockBadge: React.FC<StockBadgeProps> = ({ count, size = 'small' }) => {
  const color = getStockColor(count);
  const label = getStockLabel(count);
  const isSmall = size === 'small';

  return (
    <View style={[
      styles.badge,
      { backgroundColor: color },
      isSmall ? styles.badgeSmall : styles.badgeMedium,
    ]}>
      <Text style={[
        styles.text,
        isSmall ? styles.textSmall : styles.textMedium,
      ]}>
        {isSmall ? count.toString() : label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 28,
    borderRadius: 14,
  },
  badgeMedium: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
  textSmall: {
    fontSize: 11,
  },
  textMedium: {
    fontSize: 13,
  },
});
