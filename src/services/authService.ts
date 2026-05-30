/**
 * Auth Service — Firestore-based PIN authentication (Option A)
 * 
 * Simple, Spark-plan compatible auth:
 * - Users stored in Firestore 'users' collection
 * - PIN stored as plain text (community fair, low security risk)
 * - Session persisted in AsyncStorage
 */

import { db, usersCollection, Timestamp } from './firebase';
import { query, where, limit, getDocs, addDoc, deleteDoc, doc, orderBy } from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../types';

const AUTH_STORAGE_KEY = '@hmmj_auth_user';

/**
 * Authenticate user by ID and PIN
 */
export const loginUser = async (userId: string, pin: string): Promise<User | null> => {
  try {
    // Query users collection for matching userId
    const q = query(usersCollection, where('id', '==', userId.trim().toLowerCase()), limit(1));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data() as User;

    // Verify PIN
    if (userData.pin !== pin) {
      return null;
    }

    const user: User = {
      id: userData.id,
      name: userData.name,
      role: userData.role,
      pin: '', // Don't store PIN in session
    };

    // Persist session
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));

    return user;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Get cached user session
 */
export const getCachedUser = async (): Promise<User | null> => {
  try {
    const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as User;
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Clear user session
 */
export const logoutUser = async (): Promise<void> => {
  await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
};

/**
 * Create a new user (Admin operation)
 */
export const createUser = async (
  id: string,
  name: string,
  role: 'admin' | 'counter',
  pin: string
): Promise<void> => {
  // Check if user ID already exists
  const q = query(usersCollection, where('id', '==', id.trim().toLowerCase()), limit(1));
  const existing = await getDocs(q);

  if (!existing.empty) {
    throw new Error('User ID already exists');
  }

  await addDoc(usersCollection, {
    id: id.trim().toLowerCase(),
    name: name.trim(),
    role,
    pin,
    createdAt: Timestamp.now(),
  });
};

/**
 * Get all users
 */
export const getUsers = async (): Promise<User[]> => {
  const q = query(usersCollection, orderBy('name'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    ...doc.data(),
    _docId: doc.id,
  })) as any;
};

/**
 * Delete a user (Admin operation)
 */
export const deleteUser = async (docId: string): Promise<void> => {
  await deleteDoc(doc(db, 'users', docId));
};
