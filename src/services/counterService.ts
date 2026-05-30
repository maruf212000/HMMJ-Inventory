/**
 * Counter Service — Manage billing counters
 * 
 * Counters are configurable — Admin can create/edit/delete them.
 * Each counter tracks its active session and last order number.
 */

import { db, countersCollection, Timestamp } from './firebase';
import { query, orderBy, onSnapshot, getDoc, updateDoc, addDoc, deleteDoc, doc } from '@react-native-firebase/firestore';
import type { Counter } from '../types';

/**
 * Get all counters (real-time listener)
 */
export const subscribeToCounters = (
  callback: (counters: Counter[]) => void
): (() => void) => {
  const q = query(countersCollection, orderBy('name'));
  return onSnapshot(q, snapshot => {
      const counters = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Counter[];
      callback(counters);
    });
};

/**
 * Claim a counter for a user session.
 * Returns false if counter is already claimed by someone else.
 */
export const claimCounter = async (
  counterId: string,
  userId: string,
  userName: string
): Promise<boolean> => {
  try {
    const counterRef = doc(db, 'counters', counterId);
    const docSnap = await getDoc(counterRef);

    if (!docSnap.exists) return false;

    const data = docSnap.data() as Counter;

    // Check if counter is already active by another user
    if (data.isActive && data.currentUserId && data.currentUserId !== userId) {
      return false;
    }

    await updateDoc(counterRef, {
      isActive: true,
      currentUserId: userId,
      currentUserName: userName,
    });

    return true;
  } catch (error) {
    console.error('Error claiming counter:', error);
    return false;
  }
};

/**
 * Release a counter (end session)
 */
export const releaseCounter = async (counterId: string): Promise<void> => {
  const counterRef = doc(db, 'counters', counterId);
  await updateDoc(counterRef, {
    isActive: false,
    currentUserId: null,
    currentUserName: null,
  });
};

/**
 * Get the next order number for a counter
 */
export const getNextOrderNumber = async (counterId: string): Promise<string> => {
  const counterRef = doc(db, 'counters', counterId);
  const docSnap = await getDoc(counterRef);

  if (!docSnap.exists) throw new Error('Counter not found');

  const data = docSnap.data() as Counter;
  const nextNum = (data.lastOrderNumber || 0) + 1;
  const counterName = data.name || counterId;

  // Format: C1-1001, C2-1001, etc.
  return `${counterName}-${String(nextNum).padStart(4, '0')}`;
};

// ─── Admin Operations ───

/**
 * Create a new counter (Admin)
 */
export const createCounter = async (name: string): Promise<void> => {
  await addDoc(countersCollection, {
    name: name.trim(),
    isActive: false,
    currentUserId: null,
    currentUserName: null,
    lastOrderNumber: 0,
    createdAt: Timestamp.now(),
  });
};

/**
 * Update counter name (Admin)
 */
export const updateCounter = async (counterId: string, name: string): Promise<void> => {
  const counterRef = doc(db, 'counters', counterId);
  await updateDoc(counterRef, {
    name: name.trim(),
  });
};

/**
 * Delete a counter (Admin) — only if not active
 */
export const deleteCounter = async (counterId: string): Promise<void> => {
  const counterRef = doc(db, 'counters', counterId);
  const docSnap = await getDoc(counterRef);
  const docData = docSnap.data();
  if (docData && docData.isActive) {
    throw new Error('Cannot delete an active counter. Release it first.');
  }
  await deleteDoc(counterRef);
};
