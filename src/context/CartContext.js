// src/context/CartContext.js
import React, { createContext, useContext, useState } from "react";

const CartContext = createContext({});
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart  = (id)        => setCartItems((p) => p.filter((i) => i.id !== id));
  const clearCart       = ()          => setCartItems([]);
  const updateQty       = (id, qty)   => {
    if (qty <= 0) { removeFromCart(id); return; }
    setCartItems((p) => p.map((i) => i.id === id ? { ...i, qty } : i));
  };

  const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};
