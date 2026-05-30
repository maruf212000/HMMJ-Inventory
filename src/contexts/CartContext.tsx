import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import type { CartItem, CartState, CartAction } from '../types';

interface CartContextType extends CartState {
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  incrementQty: (productId: string, amount: number) => void;
  clearCart: () => void;
  getItemQty: (productId: string) => number;
}

const CartContext = createContext<CartContextType>({
  items: [],
  totalAmount: 0,
  totalSavings: 0,
  itemCount: 0,
  addItem: () => {},
  removeItem: () => {},
  updateQty: () => {},
  incrementQty: () => {},
  clearCart: () => {},
  getItemQty: () => 0,
});

export const useCart = () => useContext(CartContext);

const calculateTotals = (items: CartItem[]) => ({
  totalAmount: items.reduce((sum, item) => sum + item.sellPrice * item.qty, 0),
  totalSavings: items.reduce((sum, item) => sum + (item.mrp - item.sellPrice) * item.qty, 0),
  itemCount: items.reduce((sum, item) => sum + item.qty, 0),
});

const cartReducer = (state: CartState, action: CartAction): CartState => {
  let newItems: CartItem[];

  switch (action.type) {
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        item => item.productId === action.payload.productId
      );

      if (existingIndex >= 0) {
        newItems = state.items.map((item, index) =>
          index === existingIndex
            ? { ...item, qty: item.qty + (action.payload.qty || 1) }
            : item
        );
      } else {
        newItems = [...state.items, { ...action.payload, qty: action.payload.qty || 1 }];
      }
      return { ...state, items: newItems, ...calculateTotals(newItems) };
    }

    case 'REMOVE_ITEM': {
      newItems = state.items.filter(item => item.productId !== action.payload);
      return { ...state, items: newItems, ...calculateTotals(newItems) };
    }

    case 'UPDATE_QTY': {
      if (action.payload.qty <= 0) {
        newItems = state.items.filter(item => item.productId !== action.payload.productId);
      } else {
        newItems = state.items.map(item =>
          item.productId === action.payload.productId
            ? { ...item, qty: action.payload.qty }
            : item
        );
      }
      return { ...state, items: newItems, ...calculateTotals(newItems) };
    }

    case 'INCREMENT_QTY': {
      newItems = state.items.map(item =>
        item.productId === action.payload.productId
          ? { ...item, qty: Math.max(0, item.qty + action.payload.amount) }
          : item
      ).filter(item => item.qty > 0);
      return { ...state, items: newItems, ...calculateTotals(newItems) };
    }

    case 'CLEAR_CART':
      return { items: [], totalAmount: 0, totalSavings: 0, itemCount: 0 };

    default:
      return state;
  }
};

const initialState: CartState = {
  items: [],
  totalAmount: 0,
  totalSavings: 0,
  itemCount: 0,
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  }, []);

  const removeItem = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: productId });
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    dispatch({ type: 'UPDATE_QTY', payload: { productId, qty } });
  }, []);

  const incrementQty = useCallback((productId: string, amount: number) => {
    dispatch({ type: 'INCREMENT_QTY', payload: { productId, amount } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const getItemQty = useCallback((productId: string): number => {
    const item = state.items.find(i => i.productId === productId);
    return item?.qty || 0;
  }, [state.items]);

  const value = useMemo(() => ({
    ...state,
    addItem,
    removeItem,
    updateQty,
    incrementQty,
    clearCart,
    getItemQty,
  }), [state, addItem, removeItem, updateQty, incrementQty, clearCart, getItemQty]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
