/**
 * Firebase Configuration
 * 
 * Using @react-native-firebase (native SDK) which provides:
 * - Offline persistence enabled by DEFAULT on iOS and Android
 * - No additional configuration needed for offline support
 * - Auto-sync when device reconnects
 * 
 * IMPORTANT: Place these files in project root before building:
 * - google-services.json (Android)
 * - GoogleService-Info.plist (iOS)
 */

import { LogBox } from 'react-native';
import { getFirestore, collection, Timestamp as FirestoreTimestamp } from '@react-native-firebase/firestore';
import { getStorage, ref } from '@react-native-firebase/storage';

LogBox.ignoreLogs([
  'This method is deprecated',
]);

export const db = getFirestore();
export const storageInstance = getStorage();

// Collection references
export const productsCollection = collection(db, 'products');
export const ordersCollection = collection(db, 'orders');
export const countersCollection = collection(db, 'counters');
export const usersCollection = collection(db, 'users');
export const metaCollection = collection(db, 'meta');

// Storage reference
export const productImagesRef = ref(storageInstance, 'product-images');

export const Timestamp = FirestoreTimestamp;
