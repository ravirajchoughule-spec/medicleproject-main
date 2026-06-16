import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, ArrowLeft, RefreshCw, HelpCircle } from 'lucide-react';

export const PaymentFailed = () => {
  const location = useLocation();
  const { orderId } = location.state || {};

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center text-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Animated Error Box */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-lg mb-6 animate-pulse">
        <AlertCircle size={56} className="text-rose-500" />
      </div>

      <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Payment Failed!</h2>
      <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
        Unfortunately, your payment could not be processed. If funds were debited, they will be automatically refunded within 3-5 working days.
      </p>

      {/* Transaction status card */}
      <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-3xl max-w-sm w-full shadow-md text-xs text-slate-650 dark:text-slate-350 transition-colors duration-300">
        <div className="flex justify-between items-center">
          <span>Order Reference:</span>
          <strong className="text-slate-850 dark:text-slate-200 font-extrabold">#{orderId || 'N/A'}</strong>
        </div>
        <div className="flex justify-between items-center mt-3 border-t border-slate-100 dark:border-slate-850 pt-3">
          <span>Payment Status:</span>
          <span className="text-rose-500 font-black uppercase">Declined</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full max-w-sm">
        <Link
          to="/support"
          className="flex-grow py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 outline-none"
        >
          <HelpCircle size={16} /> Contact Support
        </Link>
        <Link
          to="/cart"
          className="flex-grow py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 outline-none"
        >
          <RefreshCw size={16} /> Retry Checkout
        </Link>
      </div>

      <Link 
        to="/" 
        className="mt-6 inline-flex items-center gap-1.5 font-bold text-xs text-slate-400 hover:text-emerald-500 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Dashboard Home
      </Link>

    </div>
  );
};
