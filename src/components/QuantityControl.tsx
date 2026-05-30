import React from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { brandColors, spacing } from '../theme/theme';

interface QuantityControlProps {
  quantity: number;
  onIncrement: (amount: number) => void;
  onDecrement: () => void;
  onChangeQty: (qty: number) => void;
  maxStock?: number;
  compact?: boolean;
}

export const QuantityControl: React.FC<QuantityControlProps> = ({
  quantity,
  onIncrement,
  onDecrement,
  onChangeQty,
  maxStock,
  compact = false,
}) => {
  const quickAddButtons = compact ? [1, 5] : [1, 5, 10];

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {/* Minus button */}
      <TouchableOpacity
        style={[styles.controlButton, styles.minusButton]}
        onPress={onDecrement}
        activeOpacity={0.7}
      >
        <Text style={styles.controlButtonText}>−</Text>
      </TouchableOpacity>

      {/* Current quantity display */}
      <TextInput
        style={styles.qtyInput}
        value={quantity.toString()}
        onChangeText={(text) => {
          if (text === '') return;
          const val = parseInt(text.replace(/[^0-9]/g, ''), 10);
          if (!isNaN(val)) {
            onChangeQty(val);
          }
        }}
        keyboardType="numeric"
        maxLength={4}
        selectTextOnFocus
      />

      {/* Plus button */}
      <TouchableOpacity
        style={[styles.controlButton, styles.plusButton]}
        onPress={() => onIncrement(1)}
        activeOpacity={0.7}
        disabled={maxStock !== undefined && quantity >= maxStock}
      >
        <Text style={[styles.controlButtonText, styles.plusButtonText]}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  containerCompact: {
    gap: 4,
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minusButton: {
    backgroundColor: '#FFCDD2',
  },
  plusButton: {
    backgroundColor: '#C8E6C9',
  },
  controlButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: brandColors.red,
  },
  plusButtonText: {
    color: brandColors.green,
  },
  qtyInput: {
    minWidth: 48,
    height: 36,
    backgroundColor: brandColors.blue,
    borderRadius: 8,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  disabledButton: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
  },
  disabledText: {
    color: '#BDBDBD',
  },
});
