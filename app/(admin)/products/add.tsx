import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, Surface } from 'react-native-paper';
import { addProduct } from '@/src/services/productService';
import { brandColors, spacing } from '@/src/theme/theme';

export default function AddProductScreen() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [mrp, setMrp] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [stockCount, setStockCount] = useState('');
  const [imageURL, setImageURL] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name.trim() || !category.trim() || !mrp || !sellPrice || !stockCount) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    const mrpNum = parseFloat(mrp);
    const sellNum = parseFloat(sellPrice);
    const stockNum = parseInt(stockCount);

    if (isNaN(mrpNum) || isNaN(sellNum) || isNaN(stockNum)) {
      Alert.alert('Invalid Values', 'Please enter valid numbers.');
      return;
    }
    if (sellNum > mrpNum) {
      Alert.alert('Price Error', 'Selling price should not exceed MRP.');
      return;
    }

    setLoading(true);
    try {
      await addProduct({
        name: name.trim(),
        category: category.trim(),
        mrp: mrpNum,
        sellPrice: sellNum,
        stockCount: stockNum,
        imageURL: imageURL.trim(),
      });
      Alert.alert('Success', `"${name}" added successfully!`);
      setName(''); setCategory(''); setMrp(''); setSellPrice(''); setStockCount(''); setImageURL('');
    } catch (err) {
      Alert.alert('Error', 'Failed to add product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Surface style={styles.card} elevation={1}>
        <Text style={styles.title}>Add New Product</Text>
        <TextInput label="Product Name *" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
        <TextInput label="Category *" value={category} onChangeText={setCategory} mode="outlined" style={styles.input} placeholder="e.g. Notebooks, Pens, Geometry" />
        <View style={styles.row}>
          <TextInput label="MRP (₹) *" value={mrp} onChangeText={setMrp} mode="outlined" style={[styles.input, { flex: 1 }]} keyboardType="numeric" />
          <TextInput label="Sell Price (₹) *" value={sellPrice} onChangeText={setSellPrice} mode="outlined" style={[styles.input, { flex: 1 }]} keyboardType="numeric" />
        </View>
        <TextInput label="Stock Quantity *" value={stockCount} onChangeText={setStockCount} mode="outlined" style={styles.input} keyboardType="numeric" />
        <TextInput label="Image URL (optional)" value={imageURL} onChangeText={setImageURL} mode="outlined" style={styles.input} placeholder="Paste image URL from Firebase Storage" autoCapitalize="none" />
        <Button mode="contained" onPress={handleAdd} loading={loading} disabled={loading} style={styles.button} contentStyle={styles.buttonContent} icon="plus-circle">
          Add Product
        </Button>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { padding: spacing.lg },
  card: { borderRadius: 16, padding: spacing.xl, backgroundColor: '#FFF', gap: spacing.md },
  title: { fontSize: 20, fontWeight: '700', color: '#212121' },
  input: { backgroundColor: '#FFF' },
  row: { flexDirection: 'row', gap: spacing.sm },
  button: { borderRadius: 12, marginTop: spacing.sm },
  buttonContent: { height: 48 },
});
