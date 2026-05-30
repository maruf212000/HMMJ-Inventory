import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { brandColors, spacing } from '../theme/theme';
import { formatCurrency, formatTimestamp } from '../utils/formatters';
import type { Order } from '../types';

interface OrderCardProps {
  order: Order;
  onPress: () => void;
  onDelete?: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPress, onDelete }) => {
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Surface style={styles.card} elevation={1}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.orderId}>{order.id}</Text>
            <Text style={styles.timestamp}>{formatTimestamp(order.createdAt)}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.totalAmount}>{formatCurrency(order.totalAmount)}</Text>
            {onDelete && (
              <IconButton
                icon="delete-outline"
                size={20}
                iconColor={brandColors.red}
                onPress={onDelete}
                style={styles.deleteButton}
              />
            )}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.infoRow}>
            <Ionicons name="cube-outline" size={14} color="#757575" />
            <Text style={styles.infoText}>
              {itemCount} item{itemCount !== 1 ? 's' : ''} · {order.items.length} product{order.items.length !== 1 ? 's' : ''}
            </Text>
          </View>

          {(order.familyId || order.phone || order.customerName) && (
            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={14} color="#757575" />
              <Text style={styles.infoText}>
                {[order.customerName, order.familyId && `ID: ${order.familyId}`, order.phone].filter(Boolean).join(' · ')}
              </Text>
            </View>
          )}

          {order.totalSavings > 0 && (
            <View style={styles.savingsChip}>
              <Ionicons name="trending-down" size={12} color={brandColors.green} />
              <Text style={styles.savingsText}>
                Saved {formatCurrency(order.totalSavings)}
              </Text>
            </View>
          )}
        </View>
      </Surface>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.xs,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 4,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '700',
    color: brandColors.blue,
  },
  timestamp: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 2,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#212121',
  },
  deleteButton: {
    margin: -8,
  },
  body: {
    marginTop: spacing.sm,
    gap: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#616161',
  },
  savingsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  savingsText: {
    fontSize: 12,
    fontWeight: '600',
    color: brandColors.green,
  },
});
