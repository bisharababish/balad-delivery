import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  addToCart: (product: Product, restaurantName: string, restaurantId: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
  getItemCount: () => number;
}

export const [CartProvider, useCart] = createContextHook<CartState>(() => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    try {
      const cartData = await AsyncStorage.getItem('cart');
      const savedRestaurantId = await AsyncStorage.getItem('cartRestaurantId');
      if (cartData) {
        setItems(JSON.parse(cartData));
      }
      if (savedRestaurantId) {
        setRestaurantId(savedRestaurantId);
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  }, []);

  const saveCart = useCallback(async () => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(items));
      if (restaurantId) {
        await AsyncStorage.setItem('cartRestaurantId', restaurantId);
      } else {
        await AsyncStorage.removeItem('cartRestaurantId');
      }
    } catch (error) {
      console.error('Failed to save cart:', error);
    }
  }, [items, restaurantId]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  useEffect(() => {
    saveCart();
  }, [saveCart]);

  const removeFromCart = useCallback((productId: string) => {
    setItems(prevItems => {
      const newItems = prevItems.filter(item => item.product.id !== productId);
      if (newItems.length === 0) {
        setRestaurantId(null);
      }
      return newItems;
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setItems(prevItems => prevItems.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      ));
    }
  }, [removeFromCart]);

  const addToCart = useCallback((product: Product, restaurantName: string, newRestaurantId: string) => {
    if (restaurantId && restaurantId !== newRestaurantId) {
      // Clear cart if adding from different restaurant
      setItems([]);
    }
    
    setRestaurantId(newRestaurantId);
    
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.product.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...prevItems, { product, quantity: 1, restaurantName }];
      }
    });
  }, [restaurantId]);

  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurantId(null);
  }, []);

  const getTotalAmount = useCallback(() => {
    return items.reduce((total, item) => {
      const price = item.product.discountPrice || item.product.price;
      return total + (price * item.quantity);
    }, 0);
  }, [items]);

  const getItemCount = useCallback(() => {
    return items.reduce((count, item) => count + item.quantity, 0);
  }, [items]);

  return useMemo(() => ({
    items,
    restaurantId,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalAmount,
    getItemCount,
  }), [items, restaurantId, addToCart, removeFromCart, updateQuantity, clearCart, getTotalAmount, getItemCount]);
});