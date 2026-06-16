import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import { 
  User, Mail, Phone, Lock, Upload, Key, Save, 
  Shield, ShoppingBag, Heart, Sparkles, MapPin 
} from 'lucide-react';
import { useUser } from '../components/UserContext';

export default function UserProfile() {
  const { token, user, loginUser, cart, wishlistCount } = useUser();
  const [loading, setLoading] = useState(false);
  const [profilePic, setProfilePic] = useState(null);
  const [picPreview, setPicPreview] = useState('');
  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'security' | 'activity'
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        mobile: user.mobile || '',
        password: '',
        confirmPassword: ''
      });
      if (user.image) {
        setPicPreview(`/userimage/${user.image}`);
      } else {
        setPicPreview('');
      }
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      setPicPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password && formData.password !== formData.confirmPassword) {
      Swal.fire('Password Mismatch', 'Password and Confirm Password fields must match.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('mobile', formData.mobile);
      if (formData.password) {
        data.append('password', formData.password);
      }
      if (profilePic) {
        data.append('img', profilePic);
      }

      const response = await fetch('/api/user/profile/update', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: data
      });

      const result = await response.json();

      if (result.success && result.user) {
        loginUser(token, result.user);
        Swal.fire({
          icon: 'success',
          title: 'Profile Updated',
          text: 'Your customer profile details have been saved.',
          timer: 2000,
          showConfirmButton: false
        });
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      } else {
        Swal.fire('Failed to Update', result.message || 'Unknown error occurred.', 'error');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Connection Error', 'Failed to submit profile update to server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      
      {/* Header and Descriptive Title Block */}
      <div className="mb-12 text-center sm:text-left">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center sm:justify-start gap-3">
          <User className="text-emerald-500 h-10 w-10 animate-pulse" />
          Customer Operations Desk
        </h1>
        <p className="text-slate-500 dark:text-slate-450 mt-3 font-bold text-sm sm:text-base max-w-2xl leading-relaxed">
          Manage your personal details, configure password security, and explore real-time shopping logs inside your customized account console.
        </p>
      </div>

      {/* Modern spacious Tab Navigation System */}
      <div className="flex flex-wrap gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 mb-10 overflow-x-auto scrollbar-thin">
        <button
          type="button"
          onClick={() => setActiveTab('personal')}
          className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer border ${
            activeTab === 'personal'
              ? 'bg-emerald-600 text-white shadow-md border-emerald-600'
              : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-355 border-slate-200 dark:border-slate-800'
          }`}
        >
          <User size={16} /> Personal Profile
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer border ${
            activeTab === 'security'
              ? 'bg-emerald-600 text-white shadow-md border-emerald-600'
              : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-355 border-slate-200 dark:border-slate-800'
          }`}
        >
          <Lock size={16} /> Credentials &amp; Passwords
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer border ${
            activeTab === 'activity'
              ? 'bg-emerald-600 text-white shadow-md border-emerald-600'
              : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-355 border-slate-200 dark:border-slate-800'
          }`}
        >
          <Key size={16} /> Wellness &amp; Activity Panel
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <AnimatePresence mode="wait">
          
          {/* TAB 1: PERSONAL DETAILS */}
          {activeTab === 'personal' && (
            <motion.div
              key="personal"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-10"
            >
              {/* Avatar Upload Left column */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="relative group">
                  <img 
                    src={picPreview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'} 
                    alt="Avatar Preview" 
                    className="h-36 w-36 rounded-full object-cover border-4 border-emerald-500 shadow-lg group-hover:scale-98 transition-all"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150' }}
                  />
                  <label className="absolute bottom-0 right-0 bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-full cursor-pointer shadow-lg hover:scale-105 active:scale-95 transition-all">
                    <Upload size={18} />
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                  </label>
                </div>

                <h3 className="font-extrabold text-slate-900 dark:text-slate-200 mt-5 text-lg">
                  {user?.name || 'Customer Partner'}
                </h3>
                <p className="text-xs font-bold text-slate-450 mt-1 dark:text-slate-500">
                  Customer Account: active
                </p>
                
                <div className="w-full border-t border-slate-100 dark:border-slate-800 my-6"></div>
                
                <div className="space-y-1.5 text-xs text-slate-400 dark:text-slate-500 font-semibold leading-relaxed">
                  <p>Registered: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
                  <p className="italic mt-3">Images are stored securely on the Medicle static network uploads.</p>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm lg:col-span-2 space-y-8">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white pb-3 border-b border-dashed border-slate-150 dark:border-slate-850 flex items-center gap-2">
                  <Sparkles className="text-emerald-500 h-5 w-5" /> Account Details
                </h3>

                <div className="space-y-6">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-550 dark:text-slate-455 uppercase tracking-wider mb-2.5">Full Name</label>
                    <div className="relative">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Enter full name"
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-550/20 focus:border-emerald-500 transition-all font-bold text-sm text-slate-800 dark:text-slate-150"
                      />
                      <User className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    </div>
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-550 dark:text-slate-455 uppercase tracking-wider mb-2.5">Email Address</label>
                      <div className="relative">
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          placeholder="name@email.com"
                          className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-550/20 focus:border-emerald-500 transition-all font-bold text-sm text-slate-800 dark:text-slate-150"
                        />
                        <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-550 dark:text-slate-455 uppercase tracking-wider mb-2.5">Mobile Number</label>
                      <div className="relative">
                        <input
                          type="tel"
                          name="mobile"
                          value={formData.mobile}
                          onChange={handleChange}
                          required
                          placeholder="Enter phone number"
                          className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-550/20 focus:border-emerald-500 transition-all font-bold text-sm text-slate-800 dark:text-slate-150"
                        />
                        <Phone className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm px-8 py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-1"></div>
                        Saving details...
                      </>
                    ) : (
                      <>
                        <Save size={16} /> Save Profile Settings
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: SECURITY & CREDENTIALS */}
          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-3xl mx-auto space-y-8"
            >
              <div className="pb-4 border-b border-dashed border-slate-150 dark:border-slate-855">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Shield className="text-emerald-500 h-5 w-5 animate-pulse" /> Security Credentials
                </h3>
                <p className="text-slate-450 dark:text-slate-400 text-xs font-bold mt-1.5">
                  Update account credentials regularly to maintain strict ledger confidentiality.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-550 dark:text-slate-455 uppercase tracking-wider mb-2.5">New Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-555/20 focus:border-emerald-500 transition-all font-bold text-sm text-slate-800 dark:text-slate-150"
                    />
                    <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-550 dark:text-slate-455 uppercase tracking-wider mb-2.5">Confirm Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-555/20 focus:border-emerald-500 transition-all font-bold text-sm text-slate-800 dark:text-slate-150"
                    />
                    <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 flex gap-4 items-start">
                <Shield className="text-emerald-500 h-6 w-6 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-extrabold text-slate-850 dark:text-slate-200 text-xs block">Encrypt Data Notice</span>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-bold">
                    All user passwords are hashed using custom cryptographic algorithms before saving, guaranteeing 100% wallet confidentiality.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm px-8 py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
                >
                  {loading ? 'Saving security...' : 'Update Password Credentials'}
                </button>
              </div>
            </motion.div>
          )}

          {/* TAB 3: WELLNESS & ACTIVITY STATS */}
          {activeTab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 max-w-4xl mx-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* Active orders */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-5">
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                    <ShoppingBag size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black block">Active Cart</span>
                    <strong className="text-xl font-black text-slate-900 dark:text-white block mt-0.5">
                      {cartCount} {cartCount === 1 ? 'item' : 'items'}
                    </strong>
                  </div>
                </div>

                {/* Wishlist item counts */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-5">
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-xl border border-rose-100 dark:border-rose-900/40">
                    <Heart size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black block">Wishlist Saved</span>
                    <strong className="text-xl font-black text-slate-900 dark:text-white block mt-0.5">
                      {wishlistCount} {wishlistCount === 1 ? 'pill' : 'pills'}
                    </strong>
                  </div>
                </div>

                {/* Scannable cashback upi */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-5">
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-xl border border-amber-100 dark:border-amber-900/40">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black block">Hotline Key</span>
                    <strong className="text-sm font-black text-emerald-555 block mt-1">
                      7038265056@axl
                    </strong>
                  </div>
                </div>

              </div>

              {/* Quick operations guide */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h4 className="text-base font-black text-slate-855 dark:text-white">Quick Care Console Help Desk</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400 leading-relaxed font-semibold">
                  For immediate medication composition audits, alternative generics consulting, or digital wallet credits issues, please copy our dedicated customer hotline UPI reference identifier above or contact the administrator panel. Your family's vitality remains our triple-verified pharmacy commitment.
                </p>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </form>

    </div>
  );
}
