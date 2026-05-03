'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartRemedies, setCartRemedies] = useState([]);
  const [cartProducts, setCartProducts] = useState([]);

  // Load from sessionStorage on mount
  useEffect(() => {
    try {
      const r = sessionStorage.getItem('cart-remedies');
      const p = sessionStorage.getItem('cart-products');
      if (r) setCartRemedies(JSON.parse(r));
      if (p) setCartProducts(JSON.parse(p));
    } catch {}
  }, []);

  // Persist to sessionStorage on change
  useEffect(() => {
    sessionStorage.setItem('cart-remedies', JSON.stringify(cartRemedies));
  }, [cartRemedies]);

  useEffect(() => {
    sessionStorage.setItem('cart-products', JSON.stringify(cartProducts));
  }, [cartProducts]);

  const addRemedy = useCallback((remedy) => {
    setCartRemedies((prev) => {
      if (prev.some((r) => r._id === remedy._id)) return prev;
      return [...prev, remedy];
    });
  }, []);

  const removeRemedy = useCallback((id) => {
    setCartRemedies((prev) => prev.filter((r) => r._id !== id));
  }, []);

  const addProduct = useCallback((product) => {
    setCartProducts((prev) => {
      if (prev.some((p) => p._id === product._id)) return prev;
      return [...prev, product];
    });
  }, []);

  const removeProduct = useCallback((id) => {
    setCartProducts((prev) => prev.filter((p) => p._id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCartRemedies([]);
    setCartProducts([]);
    sessionStorage.removeItem('cart-remedies');
    sessionStorage.removeItem('cart-products');
  }, []);

  const totalCount = cartRemedies.length + cartProducts.length;

  return (
    <CartContext.Provider value={{
      cartRemedies, cartProducts, totalCount,
      addRemedy, removeRemedy, addProduct, removeProduct, clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
