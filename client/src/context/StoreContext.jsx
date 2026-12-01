import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../api/client';

const StoreContext = createContext(null);
const EMPTY_CART = {
  items: [],
  summary: { itemCount: 0, subtotal: 0, shippingCost: 0, tax: 0, total: 0, freeShippingThreshold: 10000, amountToFreeShipping: 10000 },
};

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => setToast({ message, type, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshCart = useCallback(async () => {
    try {
      setCart(await apiRequest('/cart'));
    } catch {
      // Ignore transient refresh failure
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (getAuthToken()) {
        try {
          setUser((await apiRequest('/auth/me')).user);
        } catch {
          setAuthToken(null);
        }
      }
      await refreshCart();
    })();
  }, [refreshCart]);

  const runCartMutation = useCallback(async (fn, okMsg) => {
    setCartLoading(true);
    try {
      setCart(await fn());
      if (okMsg) showToast(okMsg);
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setCartLoading(false);
    }
  }, [showToast]);

  const addToCart = (productId, quantity = 1) =>
    runCartMutation(() => apiRequest('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }), 'Added to cart');

  const updateCartQuantity = (productId, quantity) =>
    runCartMutation(
      () => apiRequest(`/cart/items/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
      quantity === 0 ? 'Item removed from cart' : ''
    );

  const removeFromCart = (productId) =>
    runCartMutation(() => apiRequest(`/cart/items/${productId}`, { method: 'DELETE' }), 'Item removed from cart');

  const clearCart = () => runCartMutation(() => apiRequest('/cart', { method: 'DELETE' }), 'Cart cleared');

  const authenticate = async (endpoint, payload, greetingPrefix) => {
    const data = await apiRequest(`/auth/${endpoint}`, { method: 'POST', body: JSON.stringify(payload) });
    setAuthToken(data.token);
    setUser(data.user);
    setCart(await apiRequest('/cart/merge', { method: 'POST' }));
    showToast(`${greetingPrefix} ${data.user.name}`);
    return data.user;
  };

  const login = (email, password) => authenticate('login', { email, password }, 'Signed in as');
  const register = (name, email, password) => authenticate('register', { name, email, password }, 'Welcome,');

  const logout = async () => {
    setAuthToken(null);
    setUser(null);
    await refreshCart();
    showToast('Signed out');
  };

  const placeOrder = async (customer) => {
    const order = await apiRequest('/orders', { method: 'POST', body: JSON.stringify({ customer }) });
    await refreshCart();
    showToast(`Order ${order.orderNumber} confirmed`);
    return order;
  };

  const getItemQuantity = (productId) => cart.items.find((i) => i.product?._id === productId)?.quantity || 0;

  return (
    <StoreContext.Provider
      value={{
        user, cart, cartLoading, toast, showToast, refreshCart,
        addToCart, updateCartQuantity, removeFromCart, clearCart,
        login, register, logout, placeOrder, getItemQuantity,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
