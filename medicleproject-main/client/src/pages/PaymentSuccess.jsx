import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, ArrowRight, ClipboardList, ShieldCheck } from 'lucide-react';

export const PaymentSuccess = () => {
  const location = useLocation();
  const { orderId, totalAmount, txnId } = location.state || {};

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center text-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Animated Success Checkmark Box */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-lg mb-6 animate-bounce">
        <CheckCircle size={56} className="text-emerald-500" />
      </div>

      <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Payment Received!</h2>
      <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
        Your payment has been successfully authorized. Your order has been placed in our active packing queue.
      </p>

      {/* Transaction info block */}
      <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl max-w-sm w-full shadow-md space-y-3.5 text-xs text-slate-650 dark:text-slate-350 transition-colors duration-300">
        <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2.5">
          <span>Order ID:</span>
          <strong className="text-slate-850 dark:text-slate-200">#{orderId || 'N/A'}</strong>
        </div>
        <div className="flex justify-between">
          <span>Amount Paid:</span>
          <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">&#8377; {parseFloat(totalAmount || 0).toFixed(2)}</strong>
        </div>
        <div className="flex justify-between">
          <span>Transaction ID:</span>
          <span className="font-mono text-[10px] text-slate-400">{txnId || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span>Payment Gateway:</span>
          <span className="text-emerald-500 font-bold uppercase flex items-center gap-1"><ShieldCheck size={14} /> Secured</span>
        </div>
      </div>

      {/* Navigation shortcuts */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full max-w-sm">
        <Link
          to="/orders"
          className="flex-grow py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 font-extrabold text-xs transition-all flex items-center justify-center gap-2 outline-none"
        >
          <ClipboardList size={16} /> Track My Orders
        </Link>
        <Link
          to="/"
          className="flex-grow py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 outline-none"
        >
          Go to Home <ArrowRight size={16} />
        </Link>
      </div>

    </div>
  );
};
