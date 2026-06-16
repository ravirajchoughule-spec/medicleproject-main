import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, User, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';

export const UserRegister = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Client-side validations
    if (!name || !email || !mobile || !password || !confirmPassword) {
      Swal.fire('Form Incomplete', 'Please fill out all fields.', 'warning');
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire('Password Mismatch', 'Password and Confirm Password do not match.', 'error');
      return;
    }

    if (password.length < 6) {
      Swal.fire('Weak Password', 'Password must be at least 6 characters long.', 'warning');
      return;
    }

    // 10-digit mobile check
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(mobile)) {
      Swal.fire('Invalid Contact', 'Please enter a valid 10-digit mobile number.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/user/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, mobile, password })
      });
      
      const result = await response.json();
      
      if (result.success) {
        Swal.fire({
          icon: 'success',
          title: 'Account Registered!',
          text: 'You have registered successfully. Proceeding to sign in page...',
          timer: 2000,
          showConfirmButton: false
        });
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        Swal.fire('Registration Failed', result.message || 'Error occurred.', 'error');
      }
    } catch (err) {
      Swal.fire('Server Connection Failed', 'Please verify your network connection and server state.', 'error');
    } finally {
      setLoading(false);
    }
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
                Create a Customer Account
              </h2>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-455 font-bold">
                Already registered with us?{' '}
                <Link to="/login" className="font-extrabold text-primary hover:underline">
                  Sign In here ➔
                </Link>
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Full Name
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User size={16} />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Email Address
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type="email"
                    required
                    placeholder="e.g. name@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail size={16} />
                  </div>
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Mobile Number
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type="tel"
                    required
                    placeholder="Enter 10-digit number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0,10))}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone size={16} />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Password
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock size={16} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-650 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative rounded-md shadow-sm">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white text-sm font-semibold transition-all"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock size={16} />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-extrabold text-white bg-orange-550 hover:bg-orange-600 focus:outline-none transition-all flex justify-center items-center gap-2 hover:-translate-y-0.5 cursor-pointer"
              >
                <UserPlus size={18} />
                {loading ? 'Creating Account...' : 'Register Account'}
              </button>

            </form>
          </div>
        </div>

      </div>

    </div>
  );
};
