import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from './useAuth';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    if (user) {
      api.get('/api/wishlist/ids')
        .then(res => setWishlistIds(res.data || []))
        .catch(err => console.error('Failed to fetch wishlist ids', err));
    } else {
      setWishlistIds([]);
    }
  }, [user]);

  const toggleWishlist = async (productId) => {
    if (!user) return false;
    
    const isWishlisted = wishlistIds.includes(productId);
    try {
      if (isWishlisted) {
        await api.delete(`/api/wishlist/${productId}`);
        setWishlistIds(prev => prev.filter(id => id !== productId));
      } else {
        await api.post(`/api/wishlist/${productId}`);
        setWishlistIds(prev => [...prev, productId]);
      }
      return true;
    } catch (err) {
      console.error('Failed to toggle wishlist', err);
      return false;
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistIds, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
