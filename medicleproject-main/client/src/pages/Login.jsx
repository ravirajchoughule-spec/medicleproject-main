import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, User, Lock, ShieldCheck, Palette, Sun, Moon } from 'lucide-react';

export const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Theme options states
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const themeRef = useRef(null);

  // Load custom HSL variables and light/dark theme from localStorage on initial boot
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

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (themeRef.current && !themeRef.current.contains(event.target)) {
        setThemeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Convert HEX color to HSL values dynamically
  const hexToHSL = (hex) => {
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
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  // Persist primary theme colors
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (result.success) {
        onLoginSuccess(result.user);
      } else {
        setError(result.message || 'Incorrect username or password');
      }
    } catch (err) {
      setError('Server connection failed. Please ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: darkMode 
        ? 'linear-gradient(135deg, hsl(222, 47%, 6%) 0%, hsl(223, 47%, 14%) 100%)' 
        : 'linear-gradient(135deg, hsl(220, 33%, 97%) 0%, hsl(220, 33%, 90%) 100%)',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      color: darkMode ? '#fff' : 'hsl(var(--text-main))',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 20px',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      position: 'relative',
      transition: 'background 0.3s ease, color 0.3s ease'
    }}>
      
      {/* Floating Theme Options Controls */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        zIndex: 1000
      }}>
        {/* Dark/Light Theme Mode Toggle */}
        <button 
          type="button"
          onClick={toggleDarkMode}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          style={{
            padding: '10px',
            cursor: 'pointer',
            background: darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
            border: darkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
            color: darkMode ? '#fff' : 'hsl(var(--text-main))',
            outline: 'none'
          }}
        >
          {darkMode ? (
            <Sun size={20} style={{ color: 'hsl(var(--warning))' }} />
          ) : (
            <Moon size={20} style={{ color: 'hsl(var(--text-muted))' }} />
          )}
        </button>

        {/* Theme Customizer Color Picker Dropdown */}
        <div style={{ position: 'relative' }} ref={themeRef}>
          <button 
            type="button"
            onClick={() => setThemeDropdownOpen(prev => !prev)}
            title="Change Application Theme Color"
            style={{
              padding: '10px',
              cursor: 'pointer',
              background: darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
              border: darkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              color: 'hsl(var(--primary))',
              outline: 'none'
            }}
          >
            <Palette size={20} />
          </button>

          {themeDropdownOpen && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              width: '240px',
              backgroundColor: 'hsl(var(--bg-card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow-lg)',
              padding: '16px',
              zIndex: 200,
              color: 'hsl(var(--text-main))',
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
                    type="button"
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
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '60px',
        maxWidth: '1000px',
        width: '100%',
        alignItems: 'center',
        zIndex: 5
      }}>
        {/* Left Side Branding */}
        <div style={{ paddingRight: '20px', textAlign: 'center' }}>
          <img 
            src="/img/medical 5.png" 
            alt="Medical Software Logo" 
            style={{ 
              maxWidth: '280px', 
              height: 'auto', 
              marginBottom: '24px', 
              filter: darkMode ? 'brightness(0) invert(1)' : 'none',
              transition: 'filter 0.3s ease'
            }} 
          />
          <h1 style={{ 
            fontSize: '2.2rem', 
            fontWeight: 800, 
            marginBottom: '16px', 
            lineHeight: 1.2,
            color: darkMode ? '#fff' : 'hsl(var(--text-main))'
          }}>
            Medical Billing &amp;<br />Management System
          </h1>
        </div>

        {/* Right Side Glass Card */}
        <div style={{
          background: darkMode ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.75)',
          border: darkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid hsl(var(--border))',
          borderRadius: '16px',
          padding: '40px',
          boxShadow: darkMode ? '0 20px 40px rgba(0, 0, 0, 0.4)' : 'var(--shadow-lg)',
          backdropFilter: 'blur(12px)',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: darkMode ? '#fff' : 'hsl(var(--text-main))' }}>
              <span style={{ color: 'hsl(var(--primary))' }}>Admin</span> Login
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ 
                display: 'block', 
                fontSize: '0.88rem', 
                fontWeight: 600, 
                marginBottom: '8px', 
                color: darkMode ? 'hsl(215, 20%, 80%)' : 'hsl(var(--text-muted))' 
              }}>
                Username
              </label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ 
                  position: 'absolute', 
                  left: '16px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: darkMode ? 'hsl(215, 20%, 65%)' : 'hsl(var(--text-muted))' 
                }} />
                <input
                  type="text"
                  required
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 16px 14px 46px',
                    backgroundColor: darkMode ? 'rgba(255, 255, 255, 0.03)' : 'hsl(var(--bg-main))',
                    border: darkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: darkMode ? '#fff' : 'hsl(var(--text-main))',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'all 0.25s ease'
                  }}
                />
              </div>
              <span style={{ 
                fontSize: '0.78rem', 
                color: darkMode ? 'hsl(215, 15%, 55%)' : 'hsl(var(--text-muted))', 
                marginTop: '6px', 
                display: 'block' 
              }}>
                Your unique administrative username.
              </span>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ 
                display: 'block', 
                fontSize: '0.88rem', 
                fontWeight: 600, 
                marginBottom: '8px', 
                color: darkMode ? 'hsl(215, 20%, 80%)' : 'hsl(var(--text-muted))' 
              }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ 
                  position: 'absolute', 
                  left: '16px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: darkMode ? 'hsl(215, 20%, 65%)' : 'hsl(var(--text-muted))' 
                }} />
                <input
                  type="password"
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 16px 14px 46px',
                    backgroundColor: darkMode ? 'rgba(255, 255, 255, 0.03)' : 'hsl(var(--bg-main))',
                    border: darkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: darkMode ? '#fff' : 'hsl(var(--text-main))',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'all 0.25s ease'
                  }}
                />
              </div>
              <span style={{ 
                fontSize: '0.78rem', 
                color: darkMode ? 'hsl(215, 15%, 55%)' : 'hsl(var(--text-muted))', 
                marginTop: '6px', 
                display: 'block' 
              }}>
                Your unique administrative password.
              </span>
            </div>

            {error && (
              <div style={{
                color: 'hsl(var(--danger))',
                fontWeight: 600,
                fontSize: '0.88rem',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary-hover)) 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: 'var(--shadow-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
            >
              <ShieldCheck size={18} />
              {loading ? 'Authenticating...' : 'Admin Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
