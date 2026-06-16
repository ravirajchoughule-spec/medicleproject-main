import React, { createContext, useState, useEffect, useContext } from 'react';
import Swal from 'sweetalert2';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('user-token') || '');
  const [cart, setCart] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Initialize and verify user token on initial boot
  useEffect(() => {
    const verifySession = async () => {
      if (token) {
        try {
          const response = await fetch('/api/user/profile', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const result = await response.json();
          if (result.success) {
            setUser(result.user);
            fetchWishlistCount();
          } else {
            // Token expired or invalid
            logoutUser();
          }
        } catch (err) {
          console.error("Token verification failed:", err);
        }
      }
      setLoading(false);
    };
    verifySession();

    // Load persistent cart
    const savedCart = localStorage.getItem('user-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart([]);
      }
    }
  }, [token]);

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('user-cart', JSON.stringify(cart));
  }, [cart]);

  const fetchWishlistCount = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/user/wishlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setWishlistCount(result.data.length || 0);
      }
    } catch (err) {
      console.error("Failed to load wishlist count:", err);
    }
  };

  const loginUser = (userToken, userData) => {
    localStorage.setItem('user-token', userToken);
    setToken(userToken);
    setUser(userData);
    Swal.fire({
      icon: 'success',
      title: `Welcome, ${userData.name}!`,
      text: 'Logged in successfully.',
      timer: 2000,
      showConfirmButton: false
    });
  };

  const logoutUser = () => {
    localStorage.removeItem('user-token');
    localStorage.removeItem('user-cart');
    setToken('');
    setUser(null);
    setCart([]);
    setWishlistCount(0);
  };

  const addToCart = (item, qty = 1) => {
    if (!token) {
      Swal.fire({
        title: 'Authentication Required',
        text: 'Please log in to your account to add medicines to your cart and place orders.',
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Log In Now'
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = '/login';
        }
      });
      return;
    }
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        const nextQty = existing.quantity + qty;
        if (nextQty > item.qty) {
          Swal.fire('Out of Stock', `Cannot add more than ${item.qty} units.`, 'warning');
          return prev;
        }
        Swal.fire({
          icon: 'success',
          title: 'Cart Updated',
          text: `Incremented quantity of ${item.pname} in your cart.`,
          timer: 1500,
          showConfirmButton: false
        });
        return prev.map(i => i.id === item.id ? { ...i, quantity: nextQty } : i);
      } else {
        if (qty > item.qty) {
          Swal.fire('Out of Stock', `Cannot add more than ${item.qty} units.`, 'warning');
          return prev;
        }
        Swal.fire({
          icon: 'success',
          title: 'Added to Cart',
          text: `${item.pname} has been added to your shopping cart.`,
          timer: 1500,
          showConfirmButton: false
        });
        return [...prev, { ...item, quantity: qty }];
      }
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
    Swal.fire({
      icon: 'success',
      title: 'Item Removed',
      text: 'Medicine removed from cart.',
      timer: 1000,
      showConfirmButton: false
    });
  };

  const updateCartQty = (id, newQty) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        if (newQty > item.qty) {
          Swal.fire('Out of Stock', `Only ${item.qty} units available.`, 'warning');
          return item;
        }
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = async (stockId) => {
    if (!token) {
      Swal.fire('Login Required', 'Please login to save favorites.', 'info');
      return false;
    }
    try {
      const response = await fetch('/api/user/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ stock_id: stockId })
      });
      const result = await response.json();
      if (result.success) {
        fetchWishlistCount();
        Swal.fire({
          icon: 'success',
          title: result.status === 'added' ? 'Added to Wishlist' : 'Removed from Wishlist',
          timer: 1000,
          showConfirmButton: false
        });
        return true;
      }
    } catch (err) {
      console.error("Wishlist action failed:", err);
    }
    return false;
  };

  return (
    <UserContext.Provider value={{
      user,
      token,
      cart,
      wishlistCount,
      loading,
      loginUser,
      logoutUser,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      toggleWishlist,
      fetchWishlistCount
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
