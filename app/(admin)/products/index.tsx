import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Surface, IconButton, ActivityIndicator, FAB, Portal, Dialog, Button, TextInput } from 'react-native-paper';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { subscribeToProducts, deleteProduct, updateProduct } from '@/src/services/productService';
import { restockProduct } from '@/src/services/stockService';
import { StockBadge } from '@/src/components/StockBadge';
import { SearchBarComponent } from '@/src/components/SearchBar';
import { EmptyState } from '@/src/components/EmptyState';
import { brandColors, spacing } from '@/src/theme/theme';
import { formatCurrency } from '@/src/utils/formatters';
import type { Product } from '@/src/types';

export default function ProductsListScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Editing state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editMrp, setEditMrp] = useState('');
  const [editSellPrice, setEditSellPrice] = useState('');
  const [editStockCount, setEditStockCount] = useState('');
  const [editImageURL, setEditImageURL] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    const unsub = subscribeToProducts(p => { setProducts(p); setLoading(false); });
    return () => unsub();
  }, []);

  const queryText = searchQuery.trim().toLowerCase();
  const filtered = queryText
    ? products.filter(p => p.name.toLowerCase().includes(queryText) || p.category.toLowerCase().includes(queryText))
    : products;

  const handleStartEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditCategory(product.category);
    setEditMrp(product.mrp.toString());
    setEditSellPrice(product.sellPrice.toString());
    setEditStockCount(product.stockCount.toString());
    setEditImageURL(product.imageURL || '');
  }, []);

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    if (!editName.trim() || !editCategory.trim() || !editMrp || !editSellPrice || !editStockCount) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    const mrpNum = parseFloat(editMrp);
    const sellNum = parseFloat(editSellPrice);
    const stockNum = parseInt(editStockCount);

    if (isNaN(mrpNum) || isNaN(sellNum) || isNaN(stockNum)) {
      Alert.alert('Invalid Values', 'Please enter valid numbers.');
      return;
    }
    if (sellNum > mrpNum) {
      Alert.alert('Price Error', 'Selling price should not exceed MRP.');
      return;
    }

    setSavingEdit(true);
    try {
      await updateProduct(editingProduct.id, {
        name: editName.trim(),
        category: editCategory.trim(),
        mrp: mrpNum,
        sellPrice: sellNum,
        stockCount: stockNum,
        imageURL: editImageURL.trim(),
      });
      setEditingProduct(null);
      Alert.alert('Success', 'Product updated successfully.');
    } catch (err) {
      Alert.alert('Error', 'Failed to update product.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRestock = useCallback((product: Product) => {
    Alert.prompt('Restock', `Add stock to "${product.name}" (Current: ${product.stockCount})`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Add Stock', onPress: async (qty?: string) => {
          const num = parseInt(qty || '0');
          if (num > 0) {
            await restockProduct(product.id, num);
          }
        },
      },
    ], 'plain-text', '', 'number-pad');
  }, []);

  const handleDelete = useCallback((product: Product) => {
    Alert.alert('Delete Product', `Delete "${product.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(product.id) },
    ]);
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={brandColors.purple} /></View>;

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <SearchBarComponent value={searchQuery} onChangeText={setSearchQuery} placeholder="Search products..." />
      <Text style={styles.count}>{filtered.length} products</Text>
      {filtered.length === 0 ? (
        <EmptyState icon="cube-outline" title="No Products" message="Add products from the Add Product tab" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.list, { flexGrow: 1 }]}
          renderItem={({ item }) => (
            <Surface style={styles.card} elevation={1}>
              <View style={styles.row}>
                {item.imageURL ? (
                  <Image source={{ uri: item.imageURL }} style={styles.thumb} contentFit="cover" />
                ) : (
                  <View style={[styles.thumb, styles.thumbPlaceholder]}><Text style={{ fontSize: 24 }}>📦</Text></View>
                )}
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.category}>{item.category}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.mrp}>{formatCurrency(item.mrp)}</Text>
                    <Text style={styles.sell}>{formatCurrency(item.sellPrice)}</Text>
                  </View>
                </View>
                <View style={styles.actions}>
                  <StockBadge count={item.stockCount} size="medium" />
                  <View style={styles.iconRow}>
                    <IconButton icon="pencil" size={22} iconColor={brandColors.blue} onPress={() => handleStartEdit(item)} style={styles.iconBtn} />
                    <IconButton icon="plus-box" size={22} iconColor={brandColors.green} onPress={() => handleRestock(item)} style={styles.iconBtn} />
                    <IconButton icon="delete" size={22} iconColor={brandColors.red} onPress={() => handleDelete(item)} style={styles.iconBtn} />
                  </View>
                </View>
              </View>
            </Surface>
          )}
        />
      )}

      {/* Edit Dialog */}
      <Portal>
        <Dialog visible={!!editingProduct} onDismiss={() => setEditingProduct(null)} style={styles.dialog}>
          <Dialog.Title>Edit Product</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <TextInput
              label="Product Name"
              value={editName}
              onChangeText={setEditName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Category"
              value={editCategory}
              onChangeText={setEditCategory}
              mode="outlined"
              style={styles.input}
            />
            <View style={styles.rowInput}>
              <TextInput
                label="MRP (₹)"
                value={editMrp}
                onChangeText={setEditMrp}
                mode="outlined"
                keyboardType="numeric"
                style={{ flex: 1 }}
              />
              <TextInput
                label="Sell Price (₹)"
                value={editSellPrice}
                onChangeText={setEditSellPrice}
                mode="outlined"
                keyboardType="numeric"
                style={{ flex: 1 }}
              />
            </View>
            <TextInput
              label="Stock Quantity"
              value={editStockCount}
              onChangeText={setEditStockCount}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
            <TextInput
              label="Image URL"
              value={editImageURL}
              onChangeText={setEditImageURL}
              mode="outlined"
              style={styles.input}
              autoCapitalize="none"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditingProduct(null)}>Cancel</Button>
            <Button mode="contained" onPress={handleSaveEdit} loading={savingEdit} disabled={savingEdit}>
              Save
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  count: { paddingHorizontal: spacing.lg, fontSize: 12, color: '#9E9E9E', marginBottom: 4 },
  list: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: 20 },
  card: { borderRadius: 12, padding: spacing.md, backgroundColor: '#FFF' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  thumb: { width: 56, height: 56, borderRadius: 10 },
  thumbPlaceholder: { backgroundColor: '#EEF2F7', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: '#212121' },
  category: { fontSize: 12, color: '#9E9E9E' },
  priceRow: { flexDirection: 'row', gap: 6, marginTop: 2 },
  mrp: { fontSize: 12, color: '#9E9E9E', textDecorationLine: 'line-through' },
  sell: { fontSize: 14, fontWeight: '700', color: brandColors.green },
  actions: { alignItems: 'flex-end', gap: 4 },
  iconRow: { flexDirection: 'row' },
  iconBtn: { margin: -4 },
  dialog: { backgroundColor: '#FFF', borderRadius: 16 },
  dialogContent: { gap: spacing.sm },
  input: { backgroundColor: '#FFF' },
  rowInput: { flexDirection: 'row', gap: spacing.sm },
});
