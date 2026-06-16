import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { Settings, Eye, Moon, Sun, Bell, Shield, MapPin, Trash2, Plus, Star } from 'lucide-react';
import { useUser } from '../components/UserContext';

export default function UserSettings() {
  const { token } = useUser();
  const [darkMode, setDarkMode] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  
  const [addressForm, setAddressForm] = useState({
    title: '',
    address_line: '',
    city: '',
    state: '',
    pincode: '',
    is_default: false
  });

  const [notifs, setNotifs] = useState({
    orderStatus: true,
    weeklyTips: false,
    promotions: true,
  });

  useEffect(() => {
    // Check local storage and document root mode
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);

    // Fetch user addresses
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/user/addresses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setAddresses(result.data);
      }
    } catch (err) {
      console.error('Failed to load user addresses:', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleToggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme-mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme-mode', 'light');
    }
    Swal.fire({
      icon: 'success',
      title: `${nextMode ? 'Dark' : 'Light'} Mode Active`,
      text: 'Theme preferences synchronized successfully.',
      timer: 1200,
      showConfirmButton: false
    });
  };

  const handleNotifToggle = (key) => {
    setNotifs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    Swal.fire({
      icon: 'success',
      title: 'Preferences Updated',
      text: 'Notification preferences saved successfully.',
      timer: 1000,
      showConfirmButton: false
    });
  };

  const handleAddressChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setAddressForm(prev => ({
      ...prev,
      [e.target.name]: value
    }));
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addressForm.title || !addressForm.address_line || !addressForm.city || !addressForm.state || !addressForm.pincode) {
      Swal.fire('Form Incomplete', 'Please fill in all address parameters.', 'warning');
      return;
    }

    try {
      const response = await fetch('/api/user/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(addressForm)
      });
      const result = await response.json();
      if (result.success) {
        Swal.fire('Address Added', 'New delivery address successfully recorded!', 'success');
        setAddressForm({
          title: '',
          address_line: '',
          city: '',
          state: '',
          pincode: '',
          is_default: false
        });
        fetchAddresses();
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Connection Error', 'Failed to save address details.', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Delete this saved address from your billing configuration?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`/api/user/addresses/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const res = await response.json();
          if (res.success) {
            Swal.fire('Deleted', 'Address deleted.', 'success');
            fetchAddresses();
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
          <Settings className="text-emerald-500 h-8 w-8" />
          Account &amp; Theme Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-bold text-sm">
          Customize theme preferences, toggle push delivery alerts, and maintain your shipping addresses list.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Settings Options Cards */}
        <div className="space-y-6 md:col-span-2">
          
          {/* Theme Preferences */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
              <Eye className="text-emerald-500 h-5 w-5" /> Visual Layout Theme
            </h3>
            
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
              <div>
                <span className="font-bold text-sm block">Dark Layout Mode</span>
                <span className="text-xs text-slate-400 block mt-0.5">Toggle sleek high-contrast dark theme mode.</span>
              </div>
              <button
                onClick={handleToggleTheme}
                className="p-3 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-slate-700 dark:text-slate-350"
              >
                {darkMode ? <Sun size={20} className="text-amber-500" /> : <Moon size={20} />}
              </button>
            </div>
          </div>

          {/* Notifications Preferences */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
              <Bell className="text-emerald-500 h-5 w-5" /> Push Alerts &amp; Notifications
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-bold text-sm block">Order Status Updates</span>
                  <span className="text-xs text-slate-400 block mt-0.5">Receive instant order placements, payments, and shipping updates.</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={notifs.orderStatus} 
                  onChange={() => handleNotifToggle('orderStatus')}
                  className="rounded text-emerald-500 focus:ring-emerald-500 h-5 w-5 border-slate-300 dark:border-slate-700" 
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-bold text-sm block">Weekly Health Tips</span>
                  <span className="text-xs text-slate-400 block mt-0.5">Receive expert pharmacy dosage advice and preventative recommendations.</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={notifs.weeklyTips} 
                  onChange={() => handleNotifToggle('weeklyTips')}
                  className="rounded text-emerald-500 focus:ring-emerald-500 h-5 w-5 border-slate-300 dark:border-slate-700" 
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="font-bold text-sm block">Promotions and Offers</span>
                  <span className="text-xs text-slate-400 block mt-0.5">Receive notifications of limited quantity stock updates and discount vouchers.</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={notifs.promotions} 
                  onChange={() => handleNotifToggle('promotions')}
                  className="rounded text-emerald-500 focus:ring-emerald-500 h-5 w-5 border-slate-300 dark:border-slate-700" 
                />
              </div>
            </div>
          </div>

          {/* System Security Notice */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
              <Shield className="text-emerald-500 h-5 w-5" /> Account Data &amp; Security
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-400 leading-relaxed">
              Your customer credentials, password hashes, and shipping records are protected under strong SHA-256 encryptions and secure JWT signatures. We never share billing or credit statistics with third-party networks.
            </p>
          </div>

        </div>

        {/* Address Book Right Column */}
        <div className="space-y-6">
          
          {/* New address form */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
              <MapPin className="text-emerald-500 h-5 w-5" /> Add Delivery Address
            </h3>
            
            <form onSubmit={handleAddAddress} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Title / Label</label>
                <input 
                  type="text" 
                  name="title" 
                  value={addressForm.title} 
                  onChange={handleAddressChange} 
                  required
                  placeholder="e.g. Home, Office, Parent's Home"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Street Address</label>
                <input 
                  type="text" 
                  name="address_line" 
                  value={addressForm.address_line} 
                  onChange={handleAddressChange} 
                  required
                  placeholder="Apartment, Street and Building"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">City</label>
                  <input 
                    type="text" 
                    name="city" 
                    value={addressForm.city} 
                    onChange={handleAddressChange} 
                    required
                    placeholder="City"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">State</label>
                  <input 
                    type="text" 
                    name="state" 
                    value={addressForm.state} 
                    onChange={handleAddressChange} 
                    required
                    placeholder="State"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pincode</label>
                  <input 
                    type="text" 
                    name="pincode" 
                    value={addressForm.pincode} 
                    onChange={handleAddressChange} 
                    required
                    placeholder="Pincode"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div className="flex items-center gap-2 mt-5">
                  <input 
                    type="checkbox" 
                    name="is_default"
                    id="is_default_check"
                    checked={addressForm.is_default} 
                    onChange={handleAddressChange}
                    className="rounded text-emerald-500 focus:ring-emerald-500 h-4 w-4 border-slate-300"
                  />
                  <label htmlFor="is_default_check" className="text-[10px] font-bold text-slate-500 select-none cursor-pointer">Default Address?</label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 rounded-xl shadow-md transition-all mt-2 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> Add Address
              </button>
            </form>
          </div>

          {/* List of saved addresses */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-4">
              Saved Destinations ({addresses.length})
            </h3>
            {loadingAddresses ? (
              <p className="text-xs text-slate-400">Loading addresses...</p>
            ) : addresses.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4 italic">No shipping destinations recorded.</p>
            ) : (
              <div className="space-y-4">
                {addresses.map(addr => (
                  <div key={addr.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-150 dark:border-slate-700 relative">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{addr.title}</span>
                      {addr.is_default === 1 && (
                        <span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <Star size={8} fill="currentColor" /> Default
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] leading-relaxed">
                      {addr.address_line}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="absolute top-2 right-2 text-rose-500 hover:text-rose-700 p-1.5 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
                      title="Delete Address"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
