'use client';

import type {ReactNode} from 'react';
import {createContext, useEffect, useReducer, useState} from 'react';
import type {CartItem, Product} from '@/types';

type CartState = {
  items: CartItem[];
};

type CartAction =
  | {type: 'ADD_ITEM'; payload: {product: Product; quantity: number}}
  | {type: 'UPDATE_QUANTITY'; payload: {productId: string; quantity: number}}
  | {type: 'REMOVE_ITEM'; payload: {productId: string}}
  | {type: 'CLEAR_CART'}
  | {type: 'SET_STATE'; payload: CartState};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const {product, quantity} = action.payload;
      const existingItemIndex = state.items.findIndex(
        item => item.product.id === product.id
      );
      if (existingItemIndex > -1) {
        const newItems = [...state.items];
        newItems[existingItemIndex].quantity += quantity;
        return {items: newItems};
      }
      return {items: [...state.items, {product, quantity}]};
    }
    case 'UPDATE_QUANTITY': {
      const {productId, quantity} = action.payload;
      return {
        items: state.items
          .map(item =>
            item.product.id === productId ? {...item, quantity} : item
          )
          .filter(item => item.quantity > 0),
      };
    }
    case 'REMOVE_ITEM': {
      return {
        items: state.items.filter(
          item => item.product.id !== action.payload.productId
        ),
      };
    }
    case 'CLEAR_CART':
      return {items: []};
    case 'SET_STATE':
      return action.payload;
    default:
      return state;
  }
};

type CartContextType = {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  updateItemQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isInitialized: boolean;
};

export const CartContext = createContext<CartContextType | undefined>(
  undefined
);

export function CartProvider({children}: {children: ReactNode}) {
  const [state, dispatch] = useReducer(cartReducer, {items: []});
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedCart = localStorage.getItem('cart');
      if (storedCart) {
        dispatch({type: 'SET_STATE', payload: JSON.parse(storedCart)});
      }
    } catch (error) {
      console.error('Could not load cart from localStorage', error);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem('cart', JSON.stringify(state));
      } catch (error) {
        console.error('Could not save cart to localStorage', error);
      }
    }
  }, [state, isInitialized]);

  const contextValue = {
    items: state.items,
    addItem: (product: Product, quantity: number) =>
      dispatch({type: 'ADD_ITEM', payload: {product, quantity}}),
    updateItemQuantity: (productId: string, quantity: number) =>
      dispatch({type: 'UPDATE_QUANTITY', payload: {productId, quantity}}),
    removeItem: (productId: string) =>
      dispatch({type: 'REMOVE_ITEM', payload: {productId}}),
    clearCart: () => dispatch({type: 'CLEAR_CART'}),
    totalItems: state.items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: state.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ),
    isInitialized,
  };

  return (
    <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
  );
}
