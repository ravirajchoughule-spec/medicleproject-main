import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Lock, Mail, Phone, Eye, EyeOff, UserPlus } from 'lucide-react';
import Swal from 'sweetalert2';
import { useUser } from '../components/UserContext';

export const UserLogin = () => {
  const { loginUser } = useUser();
  const [loginKey, setLoginKey] = useState(''); // can be email or mobile
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginKey || !password) {
      Swal.fire('Input Error', 'Please enter your username (Email/Mobile) and password.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginKey, password })
      });
      const result = await response.json();
      
      if (result.success) {
        if (rememberMe) {
          localStorage.setItem('remembered-user', loginKey);
        } else {
          localStorage.removeItem('remembered-user');
        }
        loginUser(result.token, result.user);
        navigate('/');
      } else {
        Swal.fire('Authentication Failed', result.message || 'Incorrect credentials.', 'error');
      }
    } catch (err) {
      Swal.fire('Server Connection Failed', 'Please verify your network connection and server state.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setForgotModalOpen(false);
    Swal.fire({
      icon: 'success',
      title: 'Reset Link Dispatched',
      text: `We have sent a password restoration link to ${resetEmail}. Check your inbox!`,
      confirmButtonColor: '#1272BD'
    });
    setResetEmail('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden">
      
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-5xl bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-all duration-300">
        
        {/* Left Side: Medical Branding Banner */}
        <div className="md:col-span-5 bg-gradient-to-br from-primary to-primary-hover dark:from-slate-950 dark:to-slate-900 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden border-b md:border-b-0 md:border-r border-slate-200/20 dark:border-slate-800/20">
          <div className="absolute -right-16 -top-16 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="space-y-6 relative z-10">
            <Link to="/" className="inline-flex items-center gap-2">
              <img src="/img/medical 5.png" alt="Logo" className="h-10 w-auto brightness-0 invert" />
              <span className="font-extrabold text-2xl tracking-tight text-white">Medicle</span>
            </Link>
            
            <div className="space-y-3">
              <h3 className="text-2xl font-extrabold tracking-tight">Your Trusted Digital Health Desk</h3>
              <p className="text-sky-100 text-xs font-semibold leading-relaxed">
                Unlock flat 15% UPI instant cashbacks, inspect approved warehouse medicine batches, and discover verified generic alternatives.
              </p>
            </div>
          </div>
          
          {/* Trust stats */}
          <div className="space-y-4 pt-10 sm:pt-0 relative z-10 border-t border-white/10 mt-8 md:mt-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white/10 border border-white/10 flex-shrink-0 text-orange-400">
                <ShieldCheck size={18} />
              </div>
              <div className="text-xs">
                <strong className="block text-white font-extrabold">100% Genuine Care</strong>
                <span className="text-sky-200 font-semibold text-[10px]">Triple certified pharmacist audits</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white/10 border border-white/10 flex-shrink-0 text-orange-400">
                <UserPlus size={18} />
              </div>
              <div className="text-xs">
                <strong className="block text-white font-extrabold">10 Lakh+ Customers</strong>
                <span className="text-sky-200 font-semibold text-[10px]">Verified online healthcare portal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form details */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white dark:bg-slate-900 transition-colors duration-300">
          <div className="max-w-md w-full mx-auto space-y-6">
            
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Sign in to your Account
              </h2>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-450 font-bold">
                Discover the smartest way to order medicines. Or{' '}
                <Link to="/register" className="font-extrabold text-primary hover:underline">
                  create a new registry ➔
                </Link>
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              
              {/* Username/Email/Mobile input */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Email Address / Mobile Number
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type="text"
                    required
                    placeholder="e.g. name@mail.com or 9876543210"
                    value={loginKey}
                    onChange={(e) => setLoginKey(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User size={18} />
                  </div>
                </div>
              </div>

              {/* Password input */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Password
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-650 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Extras */}
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer font-extrabold text-slate-500 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-200 dark:border-slate-800 text-primary focus:ring-primary/20 h-4 w-4 bg-slate-50 dark:bg-slate-950"
                  />
                  Remember Me
                </label>

                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="font-extrabold text-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-extrabold text-white bg-orange-550 hover:bg-orange-600 focus:outline-none transition-all flex justify-center items-center gap-2 hover:-translate-y-0.5 cursor-pointer"
              >
                <ShieldCheck size={18} />
                {loading ? 'Signing In...' : 'Sign In'}
              </button>

            </form>
          </div>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl max-w-md w-full p-6 relative animate-in fade-in zoom-in duration-200 text-slate-900 dark:text-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">Restoration Password Access</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Enter your registered customer email below. We'll transmit restoration credentials.
            </p>
            <form onSubmit={handleForgotPasswordSubmit}>
              <div className="mb-4">
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="flex-grow py-2.5 px-4 font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-grow py-2.5 px-4 font-bold text-xs text-white bg-primary hover:bg-primary-hover rounded-xl transition-colors"
                >
                  Send Restoration link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
