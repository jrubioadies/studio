'use client';

import type { ReactNode } from 'react';
import { createContext, useEffect, useReducer, useState } from 'react';
import type { Product } from '@/types';
import { products as initialProducts } from '@/lib/products';

type ProductState = {
  products: Product[];
};

type ProductAction =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'UPDATE_PRODUCT'; payload: { id: string; data: Partial<Product> } };

const productReducer = (state: ProductState, action: ProductAction): ProductState => {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { products: action.payload };
    case 'UPDATE_PRODUCT':
      return {
        products: state.products.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload.data } : p
        ),
      };
    default:
      return state;
  }
};

type ProductContextType = {
  products: Product[];
  updateProduct: (id: string, data: Partial<Product>) => void;
  isInitialized: boolean;
};

export const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(productReducer, { products: initialProducts });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('products');
      if (storedProducts) {
        dispatch({ type: 'SET_PRODUCTS', payload: JSON.parse(storedProducts) });
      }
    } catch (error) {
      console.error('Could not load products from localStorage', error);
      // If error, state is already initialized with static data
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem('products', JSON.stringify(state));
      } catch (error) {
        console.error('Could not save products to localStorage', error);
      }
    }
  }, [state, isInitialized]);

  const contextValue = {
    products: state.products,
    updateProduct: (id: string, data: Partial<Product>) =>
      dispatch({ type: 'UPDATE_PRODUCT', payload: { id, data } }),
    isInitialized,
  };

  return (
    <ProductContext.Provider value={contextValue}>{children}</ProductContext.Provider>
  );
}
