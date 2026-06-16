import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  FileText,
  ShoppingCart,
  Truck,
  Wallet,
  Menu,
  ChevronDown,
  UserCog,
  LogOut,
  X,
  Plus,
  List,
  Palette,
  Sun,
  Moon,
  Bell,
  Shield
} from 'lucide-react';

export const Layout = ({ children, user, onLogout }) => {
  const [sidebarActive, setSidebarActive] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [openMenus, setOpenMenus] = useState({
    customers: false,
    sales: false,
    purchases: false,
    suppliers: false,
    expenses: false
  });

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

  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const themeRef = useRef(null);

  // Load custom theme and light/dark mode from localStorage on initial boot
  useEffect(() => {
    const h = localStorage.getItem('theme-h');
    const s = localStorage.getItem('theme-s');
    const l = localStorage.getItem('theme-l');
    if (h && s && l) {
      document.documentElement.style.setProperty('--primary', `${h} ${s}% ${l}%`);
      document.documentElement.style.setProperty('--primary-hover', `${h} ${s}% ${l - 7}%`);
      document.documentElement.style.setProperty('--primary-glow', `hsla(${h}, ${s}%, ${l}%, 0.35)`);
    }

    const mode = localStorage.getItem('theme-mode');
    if (mode === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(event.target)) {
        setThemeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  const fetchPendingOrdersCount = async () => {
    try {
      const response = await fetch('/api/admin/customer-orders/pending-count');
      const result = await response.json();
      if (result.success) {
        setPendingOrdersCount(result.count || 0);
      }
    } catch (err) {
      console.error('Failed to fetch pending online orders count:', err);
    }
  };

  useEffect(() => {
    fetchPendingOrdersCount();
    const interval = setInterval(fetchPendingOrdersCount, 15000);
    return () => clearInterval(interval);
  }, []);

  // Sync open submenus based on active routes on load
  useEffect(() => {
    const path = location.pathname;
    setOpenMenus({
      customers: path.includes('customer'),
      sales: path.includes('sale') || path.includes('bill') || path.includes('online-orders'),
      purchases: path.includes('purchase') || path.includes('stock'),
      suppliers: path.includes('party') || path.includes('supplier'),
      expenses: path.includes('exp') || path.includes('credit')
    });
    setSidebarActive(false); // Close mobile drawer on route change
  }, [location.pathname]);

  const toggleSubmenu = (menu) => {
    setOpenMenus(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  const handleLogoutClick = () => {
    if (confirm('Log out of the system?')) {
      onLogout();
    }
  };

  const isActive = (paths) => {
    if (Array.isArray(paths)) {
      return paths.some(p => location.pathname === p);
    }
    return location.pathname === paths;
  };

  const isGroupActive = (prefix) => {
    return location.pathname.includes(prefix);
  };

  // Convert HEX to HSL values dynamically
  const hexToHSL = (hex) => {
    hex = hex.replace(/^#/, '');
    
    let r = parseInt(hex.substring(0, 2), 16) / 255;
    let g = parseInt(hex.substring(2, 4), 16) / 255;
    let b = parseInt(hex.substring(4, 6), 16) / 255;
    
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
      h = s = 0; // achromatic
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
    
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  // Set selected custom values to theme CSS variables & local storage
  const changeThemeColor = (h, s, l) => {
    document.documentElement.style.setProperty('--primary', `${h} ${s}% ${l}%`);
    document.documentElement.style.setProperty('--primary-hover', `${h} ${s}% ${l - 7}%`);
    document.documentElement.style.setProperty('--primary-glow', `hsla(${h}, ${s}%, ${l}%, 0.35)`);
    
    localStorage.setItem('theme-h', h);
    localStorage.setItem('theme-s', s);
    localStorage.setItem('theme-l', l);
  };

  const handleCustomColorChange = (e) => {
    const hex = e.target.value;
    const { h, s, l } = hexToHSL(hex);
    changeThemeColor(h, s, l);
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

  const colorPresets = [
    { name: 'Emerald', hex: '#1abc9c', h: 162, s: 76, l: 41 },
    { name: 'Royal Blue', hex: '#3b82f6', h: 220, s: 90, l: 56 },
    { name: 'Orchid Purple', hex: '#8b5cf6', h: 258, s: 90, l: 66 },
    { name: 'Sunset Orange', hex: '#f97316', h: 25, s: 95, l: 53 },
    { name: 'Crimson Rose', hex: '#f43f5e', h: 350, s: 89, l: 60 }
  ];

  return (
    <div className="app-shell admin-custom-cursor-active">
      {/* Hide the default browser cursor inside the Admin Panel */}
      <style>{`
        .admin-custom-cursor-active, .admin-custom-cursor-active * {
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

      {/* Mobile Drawer Overlay Backdrop */}
      <div 
        className={`sidebar-overlay ${sidebarActive ? 'active' : ''}`}
        onClick={() => setSidebarActive(false)}
      />

      {/* Sidebar Sidebar */}
      <aside className={`sidebar ${sidebarActive ? 'active' : ''}`}>
        <div className="sidebar-logo">
          <Link to="/admin">
            <img src="/img/medical 5.png" alt="Medical Software Logo" style={{ height: '48px' }} />
          </Link>
          <button 
            className="header-toggle" 
            onClick={() => setSidebarActive(false)}
            style={{ display: 'flex', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <ul className="sidebar-menu">
          <li>
            <Link to="/admin" className={`sidebar-link ${isActive('/admin') ? 'active' : ''}`}>
              <LayoutDashboard />
              <span>Dashboard</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/medical-details" className={`sidebar-link ${isActive('/admin/medical-details') ? 'active' : ''}`}>
              <Stethoscope />
              <span>Medical Details</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/system-users" className={`sidebar-link ${isActive('/admin/system-users') ? 'active' : ''}`}>
              <Shield />
              <span>System Users</span>
            </Link>
          </li>

          {/* Customers Group */}
          <li>
            <div 
              className={`sidebar-link ${isGroupActive('customer') ? 'active' : ''}`} 
              onClick={() => toggleSubmenu('customers')}
              style={{ cursor: 'pointer', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Users />
                <span>Customers</span>
              </div>
              <ChevronDown 
                size={16} 
                style={{ 
                  transform: openMenus.customers ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s'
                }} 
              />
            </div>
            {openMenus.customers && (
              <ul className="sidebar-submenu">
                <li>
                  <Link to="/admin/customer/add" className={`sidebar-link ${isActive('/admin/customer/add') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <Plus size={14} /> Add Customer
                  </Link>
                </li>
                <li>
                  <Link to="/admin/customer/list" className={`sidebar-link ${isActive('/admin/customer/list') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <List size={14} /> All Customers
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Sales Group */}
          <li>
            <div 
              className={`sidebar-link ${isGroupActive('sale') || isGroupActive('bill') ? 'active' : ''}`} 
              onClick={() => toggleSubmenu('sales')}
              style={{ cursor: 'pointer', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FileText />
                <span>Sales / Billing</span>
              </div>
              <ChevronDown 
                size={16} 
                style={{ 
                  transform: openMenus.sales ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s'
                }} 
              />
            </div>
            {openMenus.sales && (
              <ul className="sidebar-submenu">
                <li>
                  <Link to="/admin/sale/billing" className={`sidebar-link ${isActive('/admin/sale/billing') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <Plus size={14} /> Sell Medicine
                  </Link>
                </li>
                <li>
                  <Link to="/admin/sale/bills" className={`sidebar-link ${isActive('/admin/sale/bills') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <List size={14} /> Bill History
                  </Link>
                </li>
                <li>
                  <Link to="/admin/online-orders" className={`sidebar-link ${isActive('/admin/online-orders') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ShoppingCart size={14} /> Online Orders
                    </div>
                    {pendingOrdersCount > 0 && (
                      <span className="badge-pulse" style={{
                        backgroundColor: 'hsl(var(--danger))',
                        color: '#fff',
                        borderRadius: '100px',
                        padding: '1px 6px',
                        fontSize: '0.68rem',
                        fontWeight: 'bold'
                      }}>
                        {pendingOrdersCount}
                      </span>
                    )}
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Purchases & Stocks Group */}
          <li>
            <div 
              className={`sidebar-link ${isGroupActive('purchase') || isGroupActive('stock') ? 'active' : ''}`} 
              onClick={() => toggleSubmenu('purchases')}
              style={{ cursor: 'pointer', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <ShoppingCart />
                <span>Purchases</span>
              </div>
              <ChevronDown 
                size={16} 
                style={{ 
                  transform: openMenus.purchases ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s'
                }} 
              />
            </div>
            {openMenus.purchases && (
              <ul className="sidebar-submenu">
                <li>
                  <Link to="/admin/purchase/add" className={`sidebar-link ${isActive('/admin/purchase/add') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <Plus size={14} /> Add Purchase
                  </Link>
                </li>
                <li>
                  <Link to="/admin/purchase/list" className={`sidebar-link ${isActive('/admin/purchase/list') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <List size={14} /> Purchase List
                  </Link>
                </li>
                <li>
                  <Link to="/admin/purchase/stocks" className={`sidebar-link ${isActive('/admin/purchase/stocks') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <List size={14} /> Stocks Inventory
                  </Link>
                </li>
                <li>
                  <Link to="/admin/purchase/deliveries" className={`sidebar-link ${isActive('/admin/purchase/deliveries') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <Truck size={14} /> Delivery Tracking
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Suppliers / Parties Group */}
          <li>
            <div 
              className={`sidebar-link ${isGroupActive('party') || isGroupActive('supplier') ? 'active' : ''}`} 
              onClick={() => toggleSubmenu('suppliers')}
              style={{ cursor: 'pointer', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Truck />
                <span>Suppliers</span>
              </div>
              <ChevronDown 
                size={16} 
                style={{ 
                  transform: openMenus.suppliers ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s'
                }} 
              />
            </div>
            {openMenus.suppliers && (
              <ul className="sidebar-submenu">
                <li>
                  <Link to="/admin/supplier/add" className={`sidebar-link ${isActive('/admin/supplier/add') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <Plus size={14} /> Add Supplier
                  </Link>
                </li>
                <li>
                  <Link to="/admin/supplier/list" className={`sidebar-link ${isActive('/admin/supplier/list') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <List size={14} /> Supplier List
                  </Link>
                </li>
                <li>
                  <Link to="/admin/supplier/tracking" className={`sidebar-link ${isActive('/admin/supplier/tracking') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    <Truck size={14} /> Supplier Tracking
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Expenses Group */}
          <li>
            <div 
              className={`sidebar-link ${isGroupActive('exp') || isGroupActive('credit') ? 'active' : ''}`} 
              onClick={() => toggleSubmenu('expenses')}
              style={{ cursor: 'pointer', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Wallet />
                <span>Expense &amp; Credits</span>
              </div>
              <ChevronDown 
                size={16} 
                style={{ 
                  transform: openMenus.expenses ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s'
                }} 
              />
            </div>
            {openMenus.expenses && (
              <ul className="sidebar-submenu">
                <li>
                  <Link to="/admin/expense/sales" className={`sidebar-link ${isActive('/admin/expense/sales') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    Total Sales Report
                  </Link>
                </li>
                <li>
                  <Link to="/admin/expense/purchases" className={`sidebar-link ${isActive('/admin/expense/purchases') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    Total Expense Report
                  </Link>
                </li>
                <li>
                  <Link to="/admin/expense/credits" className={`sidebar-link ${isActive('/admin/expense/credits') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    Customer Credits
                  </Link>
                </li>
                <li>
                  <Link to="/admin/expense/notes" className={`sidebar-link ${isActive('/admin/expense/notes') ? 'active' : ''}`} style={{ padding: '8px 12px', fontSize: '0.88rem' }}>
                    Notes Scheduler
                  </Link>
                </li>
              </ul>
            )}
          </li>
        </ul>
      </aside>

      <div className="main-wrapper">
        {/* Sticky Header Nav */}
        <header className="header-nav">
          <button className="header-toggle" onClick={() => setSidebarActive(true)}>
            <Menu />
          </button>
          
          <div />

          <div style={{ display: 'flex', alignItems: 'center' }}>
            
            {/* Dark/Light Theme Mode Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="user-profile"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              style={{ padding: '8px', cursor: 'pointer', background: 'none', border: 'none', marginRight: '8px' }}
            >
              {darkMode ? (
                <Sun size={20} style={{ color: 'hsl(var(--warning))', transition: 'transform 0.25s' }} />
              ) : (
                <Moon size={20} style={{ color: 'hsl(var(--text-muted))', transition: 'transform 0.25s' }} />
              )}
            </button>

            {/* Online Orders Notification Bell */}
            <div style={{ position: 'relative', marginRight: '8px' }}>
              <button 
                onClick={() => navigate('/admin/online-orders')}
                className="user-profile"
                title={`${pendingOrdersCount} Pending Online Orders`}
                style={{ padding: '8px', cursor: 'pointer', background: 'none', border: 'none', position: 'relative' }}
              >
                <Bell size={20} style={{ color: pendingOrdersCount > 0 ? 'hsl(var(--warning))' : 'hsl(var(--text-muted))' }} />
                {pendingOrdersCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    backgroundColor: 'hsl(var(--danger))',
                    color: '#fff',
                    borderRadius: '50%',
                    padding: '2px 6px',
                    fontSize: '0.68rem',
                    fontWeight: 'bold',
                    border: '2px solid hsl(var(--bg-card))',
                    minWidth: '18px',
                    height: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {pendingOrdersCount}
                  </span>
                )}
              </button>
            </div>

            {/* Theme Customizer Color Picker Dropdown */}
            <div style={{ position: 'relative', marginRight: '16px' }} ref={themeRef}>
              <button 
                onClick={() => setThemeDropdownOpen(prev => !prev)}
                className="user-profile"
                title="Change Application Theme Color"
                style={{ padding: '8px', cursor: 'pointer', background: 'none', border: 'none' }}
              >
                <Palette size={20} style={{ color: 'hsl(var(--primary))', transition: 'transform 0.25s' }} />
              </button>

              {themeDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  width: '240px',
                  backgroundColor: 'hsl(var(--bg-card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '16px',
                  zIndex: 200,
                  animation: 'slideDropdown 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, marginBottom: '12px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>
                    Choose Theme Color
                  </h4>

                  {/* Preset Buttons Grid */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                    {colorPresets.map(preset => (
                      <button
                        key={preset.name}
                        onClick={() => changeThemeColor(preset.h, preset.s, preset.l)}
                        title={preset.name}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: preset.hex,
                          border: '2px solid #fff',
                          boxShadow: '0 0 0 1px hsl(var(--border))',
                          cursor: 'pointer',
                          transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => { e.target.style.transform = 'scale(1.15)' }}
                        onMouseLeave={(e) => { e.target.style.transform = 'scale(1)' }}
                      />
                    ))}
                  </div>

                  {/* Custom Color Input */}
                  <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Custom Pick:</span>
                    <input
                      type="color"
                      onChange={handleCustomColorChange}
                      style={{
                        border: 'none',
                        background: 'none',
                        width: '40px',
                        height: '32px',
                        cursor: 'pointer',
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Profile Section */}
            <div className="user-profile" ref={dropdownRef} onClick={() => setProfileDropdownOpen(prev => !prev)}>
              <img 
                src={user?.image ? `/userimage/${user.image}` : '/img/avatar.png'} 
                alt="User" 
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80' }}
              />
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'hsl(var(--text-main))' }}>
                {user?.username || 'Admin'}
              </span>
              <ChevronDown size={14} style={{ color: 'hsl(var(--text-muted))' }} />

              {/* Profile Dropdown */}
              <ul className={`profile-dropdown ${profileDropdownOpen ? 'show' : ''}`}>
                <li>
                  <Link to="/admin/profile" className="profile-dropdown-item">
                    <UserCog size={16} /> Profile Settings
                  </Link>
                </li>
                <li>
                  <div className="profile-dropdown-item danger" onClick={handleLogoutClick}>
                    <LogOut size={16} /> Log out
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </header>

        {/* Content Panel */}
        <main className="page-container">
          {children}
        </main>
      </div>
    </div>
  );
};
