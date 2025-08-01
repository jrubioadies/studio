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
      return { ...state, products: action.payload };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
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
        // Ensure we are parsing the array out of the stored state object
        const parsedState = JSON.parse(storedProducts);
        if(Array.isArray(parsedState.products)) {
          dispatch({ type: 'SET_PRODUCTS', payload: parsedState.products });
        } else if (Array.isArray(parsedState)) { // Legacy support for old format
           dispatch({ type: 'SET_PRODUCTS', payload: parsedState });
        }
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
        // Save the entire state object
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
