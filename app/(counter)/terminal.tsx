import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, StyleSheet, FlatList, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Chip, ActivityIndicator, Button } from 'react-native-paper';
import { router, Stack } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '@/src/contexts/CartContext';
import { useCounter } from '@/src/contexts/CounterContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { subscribeToProducts } from '@/src/services/productService';
import { ProductCard } from '@/src/components/ProductCard';
import { CartBar } from '@/src/components/CartBar';
import { SearchBarComponent } from '@/src/components/SearchBar';
import { EmptyState } from '@/src/components/EmptyState';
import { brandColors, spacing } from '@/src/theme/theme';
import type { Product, CartItem } from '@/src/types';

const ALL_CATEGORY = 'All';

export default function TerminalScreen({ inTabBar = false }: { inTabBar?: boolean }) {
  const { user } = useAuth();
  const { addItem, getItemQty, itemCount, totalAmount, totalSavings, clearCart } = useCart();
  const { activeCounter } = useCounter();
  const insets = useSafeAreaInsets();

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
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToProducts((prods) => {
      setProducts(prods);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return [ALL_CATEGORY, ...Array.from(cats).sort()];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (selectedCategory !== ALL_CATEGORY) {
      return products.filter(p => p.category === selectedCategory);
    }
    return products;
  }, [products, selectedCategory, searchQuery]);

  const handleAddToCart = useCallback((product: Product, qty: number = 1) => {
    const currentQtyInCart = getItemQty(product.id);
    const availableStock = product.stockCount - currentQtyInCart;
    if (availableStock <= 0 || availableStock < qty) {
      Alert.alert('Out of Stock', `Only ${availableStock} items are available in stock.`);
      return;
    }
    const cartItem: CartItem = {
      productId: product.id,
      name: product.name,
      category: product.category,
      qty,
      mrp: product.mrp,
      sellPrice: product.sellPrice,
      imageURL: product.imageURL,
    };
    addItem(cartItem);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [addItem, getItemQty]);

  const handleCheckout = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (user?.role === 'admin') {
      router.push('/(admin)/terminal/checkout');
    } else {
      router.push('/(counter)/checkout');
    }
  }, [user]);

  // Group products by category
  const groupedProducts = useMemo(() => {
    const groups: Record<string, Product[]> = {};
    filteredProducts.forEach(p => {
      if (!groups[p.category]) groups[p.category] = [];
      groups[p.category].push(p);
    });
    // Return sorted by category
    return Object.keys(groups).sort().map(cat => ({
      category: cat,
      data: groups[cat],
    }));
  }, [filteredProducts]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={brandColors.blue} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              {itemCount > 0 && (
                <Button
                  mode="outlined"
                  textColor="#FFF"
                  style={{ borderColor: 'rgba(255,255,255,0.5)' }}
                  onPress={() => {
                    Alert.alert(
                      'Empty Cart',
                      'Are you sure you want to remove all items from the cart?',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Empty', style: 'destructive', onPress: clearCart },
                      ]
                    );
                  }}
                  compact
                >
                  Empty Cart
                </Button>
              )}
            </View>
          ),
        }}
      />

      {/* Search */}
      <SearchBarComponent
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search products..."
      />

      {/* Category chips */}
      <View style={styles.chipWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipContainer}
        >
          {categories.map(cat => (
            <Chip
              key={cat}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
              style={[styles.chip, selectedCategory === cat && styles.chipSelected]}
              textStyle={[styles.chipText, selectedCategory === cat && styles.chipTextSelected]}
              showSelectedOverlay={false}
            >
              {cat}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {/* Product grid */}
      {filteredProducts.length === 0 ? (
        <EmptyState icon="cube-outline" title="No Products Found" message="Try a different category or search term" />
      ) : (
        <ScrollView contentContainerStyle={[styles.gridContainer, { flexGrow: 1, paddingBottom: itemCount > 0 ? (100 + (inTabBar ? 0 : insets.bottom)) : (20 + (inTabBar ? 0 : insets.bottom)) }]}>
          {groupedProducts.map(group => (
            <View key={group.category} style={styles.groupContainer}>
              <Text style={styles.groupHeader}>{group.category}</Text>
              <View style={styles.groupGrid}>
                {group.data.map(item => (
                  <View key={item.id} style={styles.cardWrapper}>
                    <ProductCard
                      product={item}
                      cartQty={getItemQty(item.id)}
                      onTap={() => handleAddToCart(item, 1)}
                      onQuickAdd={(qty) => handleAddToCart(item, qty)}
                    />
                  </View>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Cart bar */}
      <CartBar
        itemCount={itemCount}
        totalAmount={totalAmount}
        totalSavings={totalSavings}
        onCheckout={handleCheckout}
        inTabBar={inTabBar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  chipWrapper: { maxHeight: 50 },
  chipContainer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: 8 },
  chip: { backgroundColor: '#FFFFFF', borderColor: '#E0E0E0', borderWidth: 1 },
  chipSelected: { backgroundColor: brandColors.blue, borderColor: brandColors.blue },
  chipText: { color: '#616161', fontSize: 13 },
  chipTextSelected: { color: '#FFFFFF' },
  gridContainer: { paddingHorizontal: spacing.sm, paddingTop: spacing.xs, paddingBottom: 20 },
  groupContainer: { marginBottom: spacing.lg },
  groupHeader: { fontSize: 18, fontWeight: '700', color: '#424242', marginLeft: spacing.sm, marginBottom: spacing.sm },
  groupGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  cardWrapper: { width: '50%' },
});
