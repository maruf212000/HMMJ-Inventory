import React, { memo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { StockBadge } from './StockBadge';
import { brandColors, spacing, getStockColor } from '../theme/theme';
import { formatCurrency } from '../utils/formatters';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  cartQty: number;
  onTap: () => void;
  onQuickAdd?: (amount: number) => void;
  onLongPress?: () => void;
}

const ProductCardComponent: React.FC<ProductCardProps> = ({
  product,
  cartQty,
  onTap,
  onQuickAdd,
  onLongPress,
}) => {
  const isOutOfStock = product.stockCount <= 0;
  const savings = product.mrp - product.sellPrice;
  const stockColor = getStockColor(product.stockCount);
  const isBook = product.category.toLowerCase() === 'books';
  const quickAddOptions = isBook ? [1, 5, 6, 10, 12] : [1, 5, 10];

  const handleTap = () => {
    if (isOutOfStock) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onTap();
  };

  return (
    <TouchableOpacity
      onPress={handleTap}
      onLongPress={onLongPress}
      activeOpacity={isOutOfStock ? 1 : 0.75}
      style={styles.touchable}
    >
      <Surface style={[
        styles.card,
        cartQty > 0 && styles.cardActive,
        isOutOfStock && styles.cardDisabled,
      ]} elevation={2}>
        <View style={styles.innerCard}>
        {/* Image section */}
        <View style={styles.imageContainer}>
          {product.imageURL ? (
            <Image
              source={{ uri: product.imageURL }}
              style={styles.image}
              contentFit="contain"
              transition={200}
              placeholder={require('../../assets/images/icon.png')}
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>📦</Text>
            </View>
          )}

          {/* Stock badge overlay */}
          <View style={styles.stockBadgeOverlay}>
            <StockBadge count={product.stockCount} size="small" />
          </View>

          {/* Cart quantity overlay */}
          {cartQty > 0 && (
            <View style={styles.cartQtyOverlay}>
              <Text style={styles.cartQtyText}>{cartQty}</Text>
            </View>
          )}

          {/* Out of stock overlay */}
          {isOutOfStock && (
            <View style={styles.outOfStockOverlay}>
              <Text style={styles.outOfStockText}>OUT OF{'\n'}STOCK</Text>
            </View>
          )}
        </View>

        {/* Info section */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.mrp}>{formatCurrency(product.mrp)}</Text>
            <Text style={styles.sellPrice}>{formatCurrency(product.sellPrice)}</Text>
          </View>

          {savings > 0 && (
            <View style={styles.savingsRow}>
              <Text style={styles.savingsText}>
                Save {formatCurrency(savings)}
              </Text>
            </View>
          )}

          {/* Quick Add Buttons */}
          {onQuickAdd && (
            <View style={styles.quickAddRow}>
              {quickAddOptions.map((amt) => {
                const remainingStock = product.stockCount - cartQty;
                const isDisabled = isOutOfStock || remainingStock < amt;
                return (
                  <TouchableOpacity
                    key={amt}
                    style={styles.quickAddBtn}
                    onPress={() => onQuickAdd(amt)}
                    disabled={isDisabled}
                  >
                    <Text style={[styles.quickAddBtnText, isDisabled && { color: '#BDBDBD' }]}>+{amt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
        </View>
      </Surface>
    </TouchableOpacity>
  );
};

export const ProductCard = memo(ProductCardComponent);

const styles = StyleSheet.create({
  touchable: {
    flex: 1,
    margin: 4,
  },
  card: {
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  innerCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardActive: {
    borderWidth: 2,
    borderColor: brandColors.blue,
  },
  cardDisabled: {
    opacity: 0.7,
  },
  imageContainer: {
    height: 120,
    backgroundColor: '#F5F7FA',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2F7',
  },
  placeholderText: {
    fontSize: 40,
  },
  stockBadgeOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  cartQtyOverlay: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: brandColors.blue,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  cartQtyText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    textAlign: 'center',
    letterSpacing: 1,
  },
  info: {
    padding: spacing.sm,
    gap: 4,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: '#212121',
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  mrp: {
    fontSize: 12,
    color: '#9E9E9E',
    textDecorationLine: 'line-through',
  },
  sellPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: brandColors.green,
  },
  savingsRow: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  savingsText: {
    fontSize: 10,
    fontWeight: '600',
    color: brandColors.green,
  },
  quickAddRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  quickAddBtn: {
    flex: 1,
    minWidth: 44,
    backgroundColor: '#E3F2FD',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: brandColors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: brandColors.blue,
  },
});
