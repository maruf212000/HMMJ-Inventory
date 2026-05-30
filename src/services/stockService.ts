/**
 * Stock Reconciliation Engine
 * 
 * THE critical service — every order operation atomically updates product stock.
 * Uses FieldValue.increment() inside Batch Writes for atomic, offline-safe operations.
 * 
 * Stock Rules:
 * - Create Order: stockCount -= qty for each item
 * - Edit Order:   stockCount += (oldQty - newQty) for each changed item
 * - Delete Order:  stockCount += qty for each item (return all to stock)
 */

import { db, ordersCollection, productsCollection, countersCollection, metaCollection, Timestamp } from './firebase';
import { writeBatch, doc, increment, updateDoc, getDoc } from '@react-native-firebase/firestore';
import type { OrderItem, CartItem } from '../types';

/**
 * Create an order and decrement stock for all items atomically.
 * Also updates event stats (revenue + savings).
 */
export const createOrderWithStockUpdate = async (
  orderId: string,
  counterId: string,
  items: CartItem[],
  totalAmount: number,
  totalSavings: number,
  customerInfo: { familyId?: string; phone?: string; customerName?: string },
  userId: string
): Promise<void> => {
  // 0. Verify counter is still active and locked by this user
  if (userId) {
    const counterRef = doc(db, 'counters', counterId);
    const counterSnap = await getDoc(counterRef);
    if (counterSnap.exists()) {
      const counterData = counterSnap.data();
      if (!counterData?.isActive || counterData?.currentUserId !== userId) {
        throw new Error('Counter session has expired or been unlocked. Please select a counter again.');
      }
    } else {
      throw new Error('Counter not found.');
    }
  }

  // 0. Verify stock count for all items first
  for (const item of items) {
    const productRef = doc(db, 'products', item.productId);
    const productSnap = await getDoc(productRef);
    if (productSnap.exists()) {
      const currentStock = productSnap.data()?.stockCount || 0;
      if (currentStock < item.qty) {
        throw new Error(`Insufficient stock for "${item.name}". Available: ${currentStock}, Requested: ${item.qty}`);
      }
    } else {
      throw new Error(`Product "${item.name}" not found.`);
    }
  }

  const batch = writeBatch(db);

  // 1. Create the order document
  const orderRef = doc(db, 'orders', orderId);
  const orderItems: OrderItem[] = items.map(item => ({
    productId: item.productId,
    name: item.name,
    qty: item.qty,
    mrp: item.mrp,
    sellPrice: item.sellPrice,
  }));

  batch.set(orderRef, {
    id: orderId,
    counterId,
    items: orderItems,
    totalAmount,
    totalSavings,
    familyId: customerInfo.familyId || '',
    phone: customerInfo.phone || '',
    customerName: customerInfo.customerName || '',
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  // 2. Decrement stock for each item
  items.forEach(item => {
    const productRef = doc(db, 'products', item.productId);
    batch.update(productRef, {
      stockCount: increment(-item.qty),
      updatedAt: Timestamp.now(),
    });
  });

  // 3. Increment the counter's last order number
  const counterRef = doc(db, 'counters', counterId);
  batch.update(counterRef, {
    lastOrderNumber: increment(1),
  });

  // 4. Update event stats
  const statsRef = doc(db, 'meta', 'eventStats');
  batch.set(statsRef, {
    totalRevenue: increment(totalAmount),
    totalSavings: increment(totalSavings),
  }, { merge: true });

  // Atomic commit — all or nothing
  await batch.commit();
};

/**
 * Edit an order: reconcile stock differences for changed items.
 * If quantity went from 10 to 8, add 2 back to stock.
 * If quantity went from 8 to 10, remove 2 from stock.
 */
export const editOrderWithStockReconciliation = async (
  orderId: string,
  oldItems: OrderItem[],
  newItems: OrderItem[],
  newTotalAmount: number,
  newTotalSavings: number,
  oldTotalAmount: number,
  oldTotalSavings: number,
  customerInfo?: { familyId?: string; phone?: string; customerName?: string }
): Promise<void> => {
  // Build a map of old quantities by productId
  const oldQtyMap = new Map<string, number>();
  oldItems.forEach(item => oldQtyMap.set(item.productId, item.qty));

  // Build a map of new quantities by productId
  const newQtyMap = new Map<string, number>();
  newItems.forEach(item => newQtyMap.set(item.productId, item.qty));

  // Calculate deltas for all affected products
  const allProductIds = new Set([
    ...oldItems.map(i => i.productId),
    ...newItems.map(i => i.productId),
  ]);

  // 0. Verify stock availability for any increased quantities
  for (const productId of allProductIds) {
    const oldQty = oldQtyMap.get(productId) || 0;
    const newQty = newQtyMap.get(productId) || 0;
    const delta = oldQty - newQty; // positive = return to stock, negative = take from stock

    if (delta < 0) {
      const requiredQty = -delta;
      const productRef = doc(db, 'products', productId);
      const productSnap = await getDoc(productRef);
      if (productSnap.exists()) {
        const currentStock = productSnap.data()?.stockCount || 0;
        if (currentStock < requiredQty) {
          const name = productSnap.data()?.name || 'Product';
          throw new Error(`Insufficient stock for "${name}". Available: ${currentStock}, Requested: ${requiredQty}`);
        }
      } else {
        throw new Error('Product not found.');
      }
    }
  }

  const batch = writeBatch(db);

  allProductIds.forEach(productId => {
    const oldQty = oldQtyMap.get(productId) || 0;
    const newQty = newQtyMap.get(productId) || 0;
    const delta = oldQty - newQty; // positive = return to stock, negative = take from stock

    if (delta !== 0) {
      const productRef = doc(db, 'products', productId);
      batch.update(productRef, {
        stockCount: increment(delta),
        updatedAt: Timestamp.now(),
      });
    }
  });

  // Update the order document
  const orderRef = doc(db, 'orders', orderId);
  const updateData: any = {
    items: newItems.map(item => ({
      productId: item.productId,
      name: item.name,
      qty: item.qty,
      mrp: item.mrp,
      sellPrice: item.sellPrice,
    })),
    totalAmount: newTotalAmount,
    totalSavings: newTotalSavings,
    updatedAt: Timestamp.now(),
  };

  if (customerInfo) {
    if (customerInfo.familyId !== undefined) updateData.familyId = customerInfo.familyId;
    if (customerInfo.phone !== undefined) updateData.phone = customerInfo.phone;
    if (customerInfo.customerName !== undefined) updateData.customerName = customerInfo.customerName;
  }

  batch.update(orderRef, updateData);

  // Update event stats with the delta
  const revenueDelta = newTotalAmount - oldTotalAmount;
  const savingsDelta = newTotalSavings - oldTotalSavings;
  if (revenueDelta !== 0 || savingsDelta !== 0) {
    const statsRef = doc(db, 'meta', 'eventStats');
    batch.set(statsRef, {
      totalRevenue: increment(revenueDelta),
      totalSavings: increment(savingsDelta),
    }, { merge: true });
  }

  await batch.commit();
};

/**
 * Delete an order and return ALL items to stock.
 */
export const deleteOrderWithStockReturn = async (
  orderId: string,
  items: OrderItem[],
  totalAmount: number,
  totalSavings: number
): Promise<void> => {
  const batch = writeBatch(db);

  // 1. Delete the order document
  const orderRef = doc(db, 'orders', orderId);
  batch.delete(orderRef);

  // 2. Return stock for each item
  items.forEach(item => {
    const productRef = doc(db, 'products', item.productId);
    batch.update(productRef, {
      stockCount: increment(item.qty),
      updatedAt: Timestamp.now(),
    });
  });

  // 3. Decrement event stats
  const statsRef = doc(db, 'meta', 'eventStats');
  batch.set(statsRef, {
    totalRevenue: increment(-totalAmount),
    totalSavings: increment(-totalSavings),
  }, { merge: true });

  await batch.commit();
};

/**
 * Restock a product (Admin operation) — add additional quantity.
 */
export const restockProduct = async (
  productId: string,
  additionalQty: number
): Promise<void> => {
  const productRef = doc(db, 'products', productId);
  await updateDoc(productRef, {
    stockCount: increment(additionalQty),
    updatedAt: Timestamp.now(),
  });
};
