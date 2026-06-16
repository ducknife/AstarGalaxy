import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from './useAuth';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  const fetchCart = async () => {
    if (!user) {
      setCartCount(0);
      return;
    }
    try {
      const res = await api.get('/api/cart');
      const count = res.data?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
      setCartCount(count);
    } catch (err) {
      console.error('Failed to fetch cart', err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) return false;
    try {
      const res = await api.post(`/api/cart/${productId}?quantity=${quantity}`);
      const count = res.data?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
      setCartCount(count);
      return true;
    } catch (err) {
      console.error('Failed to add to cart', err);
      return false;
    }
  };

  return (
    <CartContext.Provider value={{ cartCount, addToCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
