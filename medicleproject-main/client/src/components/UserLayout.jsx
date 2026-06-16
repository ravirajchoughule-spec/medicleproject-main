import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShoppingCart, Heart, User, LogOut, Search, Menu, X, 
  Sun, Moon, Home, LayoutDashboard, Settings, Info, PhoneCall, HelpCircle, FileText,
  Bell
} from 'lucide-react';
import { useUser } from './UserContext';

export const UserLayout = ({ children }) => {
  const { user, cart, wishlistCount, logoutUser, token } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Custom red circle cursor follower states and tracking
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorHovering, setCursorHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      if (!cursorVisible) setCursorVisible(true);
    };

    const handleMouseLeave = () => {
      setCursorVisible(false);
    };

    const handleMouseEnter = () => {
      setCursorVisible(true);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!target || !(target instanceof Element)) return;
      
      const isClickable = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.closest('a') || 
        target.closest('button') || 
        window.getComputedStyle(target).cursor === 'pointer' ||
        target.classList.contains('sidebar-link') ||
        target.classList.contains('profile-dropdown-item');
        
      setCursorHovering(isClickable);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [cursorVisible]);

  const fetchUnreadNotificationsCount = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/user/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        const unread = result.data.filter(n => !n.is_read).length;
        setUnreadNotifCount(unread);
      }
    } catch (err) {
      console.error("Failed to load notifications count:", err);
    }
  };

  useEffect(() => {
    fetchUnreadNotificationsCount();
    const interval = setInterval(fetchUnreadNotificationsCount, 15000);
    return () => clearInterval(interval);
  }, [token]);

  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);

  const [themeColor, setThemeColor] = useState('blue');

  const colors = {
    blue: { primary: '206 83% 41%', hover: '206 83% 34%' },
    emerald: { primary: '142 76% 36%', hover: '142 76% 29%' },
    purple: { primary: '271 76% 53%', hover: '271 76% 46%' },
    indigo: { primary: '239 84% 67%', hover: '239 84% 59%' },
    orange: { primary: '24 89% 50%', hover: '24 89% 43%' }
  };

  const hexToHsl = (hex) => {
    hex = hex.replace(/^#/, '');
    let r = parseInt(hex.substring(0, 2), 16) / 255;
    let g = parseInt(hex.substring(2, 4), 16) / 255;
    let b = parseInt(hex.substring(4, 6), 16) / 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) {
      h = s = 0;
    } else {
      let d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);
    return {
      primary: `${h} ${s}% ${l}%`,
      hover: `${h} ${s}% ${Math.max(10, l - 8)}%`
    };
  };

  const applyThemeColor = (colorKey) => {
    let selected;
    if (colorKey.startsWith('#')) {
      selected = hexToHsl(colorKey);
    } else {
      selected = colors[colorKey] || colors.blue;
    }
    
    document.documentElement.style.setProperty('--primary', selected.primary);
    document.documentElement.style.setProperty('--primary-hover', selected.hover);
    document.documentElement.style.setProperty('--shadow-primary', `0 6px 20px -4px hsla(${selected.primary.replace(/%/g, '')}, 0.2)`);
    document.documentElement.style.setProperty('--color-primary', `hsl(${selected.primary})`);
    document.documentElement.style.setProperty('--color-primary-hover', `hsl(${selected.hover})`);
  };

  // Sync and initialize states (dark mode and theme color)
  useEffect(() => {
    // 1. Dark Mode
    const mode = localStorage.getItem('theme-mode');
    if (mode === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    // 2. Theme Color
    const savedColor = localStorage.getItem('theme-color') || 'blue';
    setThemeColor(savedColor);
    applyThemeColor(savedColor);
  }, []);

  const handleColorChange = (colorKey) => {
    setThemeColor(colorKey);
    applyThemeColor(colorKey);
    localStorage.setItem('theme-color', colorKey);
  };

  const toggleDarkMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme-mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme-mode', 'light');
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync close menu on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim() !== '') {
      navigate(`/medicines?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/medicines', label: 'Medicines', icon: FileText },
    { to: '/analytics', label: 'Analytics', icon: LayoutDashboard },
    { to: '/about', label: 'About Us', icon: Info },
    { to: '/contact', label: 'Contact', icon: PhoneCall },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300 user-custom-cursor-active">
      
      {/* Hide the default browser cursor inside the User Portal */}
      <style>{`
        .user-custom-cursor-active, .user-custom-cursor-active * {
          cursor: none !important;
        }
      `}</style>

      {/* Premium Solid Red Center Dot Pointer */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: '#f43f5e', // Radiant Crimson Red
        pointerEvents: 'none',
        transform: `translate3d(${mousePos.x - 4}px, ${mousePos.y - 4}px, 0)`,
        zIndex: 100000,
        opacity: cursorVisible ? 1 : 0,
        willChange: 'transform',
        boxShadow: '0 0 6px rgba(244, 63, 94, 0.6)'
      }} />

      {/* Premium Red Circle Cursor Follower */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: cursorHovering ? '42px' : '24px',
        height: cursorHovering ? '42px' : '24px',
        borderRadius: '50%',
        border: '2.5px solid #f43f5e', // Radiant Crimson Red
        backgroundColor: cursorHovering ? 'rgba(244, 63, 94, 0.12)' : 'transparent',
        boxShadow: cursorHovering ? '0 0 12px rgba(244, 63, 94, 0.35)' : 'none',
        pointerEvents: 'none',
        transform: `translate3d(${mousePos.x - (cursorHovering ? 21 : 12)}px, ${mousePos.y - (cursorHovering ? 21 : 12)}px, 0)`,
        transition: 'width 0.18s ease, height 0.18s ease, transform 0.08s cubic-bezier(0.1, 0.8, 0.2, 1), background-color 0.2s ease, box-shadow 0.2s ease',
        zIndex: 99999,
        opacity: cursorVisible ? 1 : 0,
        willChange: 'transform, width, height'
      }} />

      {/* Premium Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <img 
              src="/img/medical 5.png" 
              alt="Logo" 
              className="h-9 sm:h-10 w-auto dark:brightness-0 dark:invert transition-all duration-300"
            />
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-primary hidden lg:inline">
              Medicle
            </span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-grow max-w-[200px] lg:max-w-xs xl:max-w-sm 2xl:max-w-md relative">
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
            />
            <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-3 2xl:gap-6">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 font-bold text-[13px] 2xl:text-sm transition-all whitespace-nowrap ${
                    isActive 
                      ? 'text-primary' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-primary'
                  }`}
                >
                  <Icon size={16} />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* User Interface actions */}
          <div className="flex items-center gap-3">
            
            {/* Premium Theme Color Picker Only */}
            <div className="hidden sm:flex items-center gap-2 border-r border-slate-200 dark:border-slate-800 pr-3 mr-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Theme</span>
              <div className="relative flex items-center">
                <input
                  type="color"
                  value={themeColor.startsWith('#') ? themeColor : '#1272BD'}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-20"
                  title="Choose custom theme color"
                />
                <button 
                  className="h-6 w-6 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm hover:scale-105 active:scale-95 transition-all duration-250 cursor-pointer"
                  style={{ backgroundColor: themeColor.startsWith('#') ? themeColor : themeColor === 'blue' ? '#1272BD' : themeColor === 'emerald' ? '#16A34A' : themeColor === 'purple' ? '#8B5CF6' : themeColor === 'indigo' ? '#6366F1' : '#F97316' }}
                  title="Click to pick a custom theme color"
                >
                  <span className="text-[10px] font-black text-white drop-shadow-sm">🎨</span>
                </button>
              </div>
            </div>

            {/* Dark Mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400"
              title="Toggle Light/Dark Theme"
            >
              {darkMode ? <Sun size={20} className="text-amber-500" /> : <Moon size={20} />}
            </button>

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 relative"
              title="My Wishlist"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-rose-500 text-white font-extrabold text-[10px] flex items-center justify-center animate-bounce">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Notifications Link */}
            {user && (
              <Link
                to="/notifications"
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 relative"
                title="My Notifications"
              >
                <Bell size={20} />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-amber-500 text-white font-extrabold text-[10px] flex items-center justify-center animate-bounce">
                    {unreadNotifCount}
                  </span>
                )}
              </Link>
            )}

            {/* Cart Link */}
            <Link
              to="/cart"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 relative"
              title="Shopping Cart"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-warning text-white font-extrabold text-[10px] flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile dropdown */}
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileDropdownOpen(prev => !prev)}
                  className="flex items-center gap-2 p-1 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  <img 
                    src={user.image ? `/userimage/${user.image}` : '/img/avatar.png'} 
                    alt="Profile" 
                    className="h-8 w-8 rounded-full object-cover border border-primary"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80' }}
                  />
                  <span className="font-bold text-xs max-w-[80px] truncate hidden sm:inline dark:text-slate-200">
                    {user.name}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-3 duration-250">
                    <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-primary">
                      <User size={16} /> My Profile
                    </Link>
                    <Link to="/orders" className="flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-primary">
                      <FileText size={16} /> My Orders
                    </Link>
                    <Link to="/settings" className="flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-primary">
                      <Settings size={16} /> settings
                    </Link>
                    <Link to="/support" className="flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-primary">
                      <HelpCircle size={16} /> Help &amp; Support
                    </Link>
                    <hr className="border-slate-100 dark:border-slate-700 my-1" />
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    >
                      <LogOut size={16} /> Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link 
                to="/login"
                className="bg-primary hover:bg-primary-hover text-white font-extrabold text-sm px-7 py-2.5 rounded-xl shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap text-center min-w-[100px]"
              >
                Sign In
              </Link>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="xl:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-4 px-6 space-y-3 z-40 transition-all animate-in slide-in-from-top-5 duration-300">
          <form onSubmit={handleSearchSubmit} className="relative w-full mb-4">
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
            />
            <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
          </form>
          {navLinks.map(link => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-3 py-2 font-bold text-sm rounded-lg px-3 transition-colors ${
                  isActive 
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={18} />
                {link.label}
              </Link>
            );
          })}
          
          {/* Mobile Theme Color Selector */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-2 flex justify-between items-center px-3">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Custom Theme Color</span>
            <div className="relative flex items-center">
              <input
                type="color"
                value={themeColor.startsWith('#') ? themeColor : '#1272BD'}
                onChange={(e) => handleColorChange(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-20"
                title="Choose custom theme color"
              />
              <button 
                className="h-8 w-8 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-md hover:scale-105 active:scale-95 transition-all duration-250 cursor-pointer"
                style={{ backgroundColor: themeColor.startsWith('#') ? themeColor : themeColor === 'blue' ? '#1272BD' : themeColor === 'emerald' ? '#16A34A' : themeColor === 'purple' ? '#8B5CF6' : themeColor === 'indigo' ? '#6366F1' : '#F97316' }}
                title="Click to pick a custom theme color"
              >
                <span className="text-xs text-white drop-shadow-sm">🎨</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero / Children mounted */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12 transition-colors duration-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <img 
                src="/img/medical 5.png" 
                alt="Logo" 
                className="h-10 w-auto brightness-0 invert"
              />
              <span className="font-extrabold text-xl tracking-tight text-white">
                Medicle
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your digital health partner, providing quality medicines, quick checks, dynamic billing, and secure e-commerce shipping straight to your doorstep.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-extrabold text-sm text-white mb-4 uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/medicines" className="hover:text-emerald-400 transition-colors">Medicine Directory</Link></li>
              <li><Link to="/cart" className="hover:text-emerald-400 transition-colors">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-emerald-400 transition-colors">Saved Favorites</Link></li>
              <li><Link to="/orders" className="hover:text-emerald-400 transition-colors">My Order History</Link></li>
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="font-extrabold text-sm text-white mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-emerald-400 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact Details</Link></li>
              <li><Link to="/support" className="hover:text-emerald-400 transition-colors">Help &amp; Support</Link></li>
              <li><Link to="/admin" className="hover:text-emerald-400 text-slate-500 font-bold transition-colors">Admin Dashboard Login</Link></li>
            </ul>
          </div>

          {/* Help Contact info */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-sm text-white mb-4 uppercase tracking-wider">Help &amp; Hotline</h4>
            <p className="text-xs">Have questions or need assistance? Connect with our support line:</p>
            <div className="bg-slate-800 p-4 rounded-xl text-center border border-slate-700">
              <span className="block text-slate-400 text-[10px] uppercase font-bold">Customer Support UPI ID</span>
              <strong className="block text-emerald-400 text-sm mt-1">7038265056@axl</strong>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-850 mt-8 pt-8 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Medicle Inc. All rights reserved. Created with absolute visual premium aesthetics.
        </div>
      </footer>

    </div>
  );
};
