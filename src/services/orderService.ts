/**
 * Order Service — Query and manage orders
 */

import { db, ordersCollection } from './firebase';
import { query, where, orderBy, onSnapshot, getDoc, getDocs, doc } from '@react-native-firebase/firestore';
import type { Order } from '../types';

/**
 * Subscribe to orders for a specific counter (real-time)
 */
export const subscribeToCounterOrders = (
  counterId: string,
  callback: (orders: Order[]) => void
): (() => void) => {
  const q = query(ordersCollection, where('counterId', '==', counterId));
  return onSnapshot(q, snapshot => {
      if (!snapshot) return;
      const orders = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.data().id || doc.id,
      })) as Order[];
      // Sort by createdAt descending in memory to avoid needing composite indexes
      orders.sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });
      callback(orders);
    }, error => {
      console.error("subscribeToCounterOrders error:", error);
    });
};

/**
 * Subscribe to ALL orders (Admin dashboard)
 */
export const subscribeToAllOrders = (
  callback: (orders: Order[]) => void
): (() => void) => {
  const q = query(ordersCollection, orderBy('createdAt', 'desc'));
  return onSnapshot(q, snapshot => {
      if (!snapshot) return;
      const orders = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.data().id || doc.id,
      })) as Order[];
      callback(orders);
    }, error => {
      console.error("subscribeToAllOrders error:", error);
    });
};

/**
 * Get a single order by ID
 */
export const getOrderById = async (orderId: string): Promise<Order | null> => {
  const orderRef = doc(db, 'orders', orderId);
  const docSnap = await getDoc(orderRef);
  if (!docSnap.exists) return null;
  return { ...docSnap.data(), id: docSnap.data()?.id || docSnap.id } as Order;
};

/**
 * Search orders by various criteria
 */
export const searchOrders = async (
  counterId: string,
  searchTerm: string
): Promise<Order[]> => {
  // Fetch all orders for the counter, then filter client-side
  // (Firestore doesn't support full-text search natively)
  const q = query(ordersCollection, where('counterId', '==', counterId));
  const snapshot = await getDocs(q);

  if (!snapshot) return [];

  const orders = snapshot.docs.map(doc => ({
    ...doc.data(),
    id: doc.data().id || doc.id,
  })) as Order[];

  // Sort by createdAt descending in memory
  orders.sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });

  if (!searchTerm.trim()) return orders;

  const term = searchTerm.toLowerCase().trim();

  return orders.filter(order => {
    // Search by order ID
    if (order.id.toLowerCase().includes(term)) return true;
    // Search by family ID
    if (order.familyId?.toLowerCase().includes(term)) return true;
    // Search by phone
    if (order.phone?.includes(term)) return true;
    // Search by customer name
    if (order.customerName?.toLowerCase().includes(term)) return true;
    // Search by total amount
    if (order.totalAmount.toString().includes(term)) return true;
    // Search by item name
    if (order.items.some(item => item.name.toLowerCase().includes(term))) return true;
    return false;
  });
};

/**
 * Get event statistics (real-time)
 */
export const subscribeToEventStats = (
  callback: (stats: { totalRevenue: number; totalSavings: number }) => void
): (() => void) => {
  const { db } = require('./firebase');
  const { doc: rDoc, onSnapshot: rOnSnapshot } = require('@react-native-firebase/firestore');
  const statsRef = rDoc(db, 'meta', 'eventStats');
  return rOnSnapshot(statsRef, (docSnap: any) => {
    if (docSnap && docSnap.exists) {
      const data = docSnap.data();
      callback({
        totalRevenue: data?.totalRevenue || 0,
        totalSavings: data?.totalSavings || 0
      });
    } else {
      callback({ totalRevenue: 0, totalSavings: 0 });
    }
  }, (error: any) => {
    console.error("statsRef error", error);
    callback({ totalRevenue: 0, totalSavings: 0 });
  });
};
