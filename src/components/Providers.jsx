import { createContext, useState, useEffect, useContext } from 'react';

export const CartContext = createContext();
export const AuthContext = createContext();

export default function Providers({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  // Auth Logic
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Fetch cart from API
  const fetchCart = async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${apiBase}/cart`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch (e) {
      console.error('Lỗi khi lấy giỏ hàng:', e);
    }
  };

  useEffect(() => {
    if (!loading) {
      fetchCart();
    }
  }, [user, loading]);

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCartItems([]);
  };

  const addToCart = async (product, quantity = 1) => {
    if (!user) {
      alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
      // Optionally redirect to login if possible, but window.location.href = '/login' might lose state.
      return false;
    }
    
    // Optimistic update
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });

    try {
      const token = localStorage.getItem('token');
      await fetch(`${apiBase}/cart`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ product_id: product.id, quantity })
      });
      // Optionally refetch to ensure perfect sync
      // fetchCart();
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const removeFromCart = async (productId) => {
    if (!user) return;
    
    // Optimistic update
    setCartItems(prev => prev.filter(item => item.id !== productId));
    
    try {
      const token = localStorage.getItem('token');
      await fetch(`${apiBase}/cart/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.error(e);
    }
  };

  const clearCart = async () => {
    if (!user) return;
    setCartItems([]);
    try {
      const token = localStorage.getItem('token');
      await fetch(`${apiBase}/cart`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      <CartContext.Provider value={{ 
        cartItems, 
        addToCart, 
        removeFromCart, 
        clearCart,
        cartCount: cartItems.reduce((acc, item) => acc + item.quantity, 0)
      }}>
        {children}
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export const useCart = () => useContext(CartContext);
