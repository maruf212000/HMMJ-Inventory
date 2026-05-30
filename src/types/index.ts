// ─── HMMJ Store Type Definitions ───

// ─── User & Auth ───
export type UserRole = 'admin' | 'counter';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  pin: string;
  createdAt?: any; // Firestore Timestamp
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// ─── Product ───
export interface Product {
  id: string;
  name: string;
  category: string;
  mrp: number;
  sellPrice: number;
  stockCount: number;
  imageURL: string;
  createdAt?: any;
  updatedAt?: any;
}

// ─── Cart ───
export interface CartItem {
  productId: string;
  name: string;
  category: string;
  qty: number;
  mrp: number;
  sellPrice: number;
  imageURL: string;
}

// ─── Order ───
export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  mrp: number;
  sellPrice: number;
}

export interface Order {
  id: string; // e.g., "C1-1001"
  counterId: string;
  items: OrderItem[];
  totalAmount: number;
  totalSavings: number;
  familyId?: string;
  phone?: string;
  customerName?: string;
  createdAt?: any;
  updatedAt?: any;
}

// ─── Counter ───
export interface Counter {
  id: string;
  name: string;
  isActive: boolean;
  currentUserId: string | null;
  currentUserName: string | null;
  lastOrderNumber: number;
}

// ─── Event Stats ───
export interface EventStats {
  totalRevenue: number;
  totalSavings: number;
}

// ─── Cart Context ───
export type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string } // productId
  | { type: 'UPDATE_QTY'; payload: { productId: string; qty: number } }
  | { type: 'INCREMENT_QTY'; payload: { productId: string; amount: number } }
  | { type: 'CLEAR_CART' };

export interface CartState {
  items: CartItem[];
  totalAmount: number;
  totalSavings: number;
  itemCount: number;
}

// ─── Dashboard ───
export interface CounterSales {
  counterId: string;
  counterName: string;
  totalAmount: number;
  orderCount: number;
}

export interface StockAlert {
  productId: string;
  productName: string;
  stockCount: number;
  category: string;
}
