/**
 * Product Service — Manage products and categories
 */

import { db, productsCollection, Timestamp } from './firebase';
import { query, orderBy, onSnapshot, getDocs, addDoc, updateDoc, deleteDoc, doc, where } from '@react-native-firebase/firestore';
import type { Product } from '../types';

/**
 * Subscribe to all products (real-time listener)
 */
export const subscribeToProducts = (
  callback: (products: Product[]) => void
): (() => void) => {
  const q = query(productsCollection, orderBy('category'));
  return onSnapshot(
    q,
      snapshot => {
        if (!snapshot || !snapshot.docs) return;
        const products = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];
        
        // Perform secondary sort by name locally to avoid needing a Firestore composite index
        products.sort((a, b) => {
          if (a.category === b.category) {
            return a.name.localeCompare(b.name);
          }
          return a.category.localeCompare(b.category);
        });

        callback(products);
      },
      error => {
        console.error('Error fetching products:', error);
      }
    );
};

/**
 * Get all unique categories from products
 */
export const getCategories = async (): Promise<string[]> => {
  const snapshot = await getDocs(productsCollection);
  const categories = new Set<string>();
  snapshot.docs.forEach(doc => {
    const data = doc.data();
    if (data.category) categories.add(data.category);
  });
  return Array.from(categories).sort();
};

/**
 * Add a new product (Admin)
 */
export const addProduct = async (
  product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  const docRef = await addDoc(productsCollection, {
    ...product,
    name: product.name.trim(),
    category: product.category.trim(),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

/**
 * Update a product (Admin)
 */
export const updateProduct = async (
  productId: string,
  updates: Partial<Omit<Product, 'id'>>
): Promise<void> => {
  const productRef = doc(db, 'products', productId);
  await updateDoc(productRef, {
    ...updates,
    updatedAt: Timestamp.now(),
  });
};

/**
 * Delete a product (Admin)
 */
export const deleteProduct = async (productId: string): Promise<void> => {
  const productRef = doc(db, 'products', productId);
  await deleteDoc(productRef);
};

/**
 * Get products with low stock (Admin dashboard)
 */
export const getLowStockProducts = async (threshold: number = 10): Promise<Product[]> => {
  const q = query(productsCollection, where('stockCount', '<', threshold), orderBy('stockCount', 'asc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};
