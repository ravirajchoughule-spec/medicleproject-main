import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  CreditCard, Copy, CheckCircle, AlertTriangle, ShieldCheck, 
  QrCode, ArrowRight, Activity
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useUser } from '../components/UserContext';

export const Payment = () => {
  const { token } = useUser();
  
  const location = useLocation();
  const navigate = useNavigate();
  
  const { orderId, totalAmount, paymentMethod } = location.state || {};
  const [txnId, setTxnId] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const upiId = "7038265056@axl";

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (!orderId || !totalAmount) {
      Swal.fire('Error', 'Invalid checkout session parameters.', 'error');
      navigate('/cart');
    }
    // Generate a random transaction ID for mockup purposes
    setTxnId('TXN' + new Date().getTime().toString().slice(3));
  }, [token, orderId, totalAmount]);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    Swal.fire({
      icon: 'success',
      title: 'UPI ID Copied!',
      text: 'Copy complete. Proceed to pay using your preferred UPI app.',
      timer: 1500,
      showConfirmButton: false
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaymentSubmit = async (successStatus = true) => {
    setLoading(true);

    try {
      const response = await fetch('/api/user/orders/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          order_id: orderId,
          upi_txn_id: txnId,
          success: successStatus
        })
      });

      const result = await response.json();
      if (result.success && successStatus) {
        navigate('/checkout/success', { state: { orderId, totalAmount, txnId } });
      } else {
        navigate('/checkout/failed', { state: { orderId } });
      }
    } catch (err) {
      Swal.fire('Payment Status Lost', 'Failed to synchronize payment logs with backend databases.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-md mx-auto space-y-6">
        
        <h1 className="text-2xl font-extrabold text-center tracking-tight">Select Payment Portal</h1>

        {/* Amount details card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl text-center space-y-3 transition-colors duration-300">
          <span className="text-[10px] text-slate-450 uppercase font-black tracking-wider">Amount Payable</span>
          <strong className="block text-3xl font-black text-emerald-600 dark:text-emerald-400">
            &#8377; {parseFloat(totalAmount || 0).toFixed(2)}
          </strong>
          <div className="text-xs text-slate-450 font-bold">
            Order Reference ID: <strong className="text-slate-850 dark:text-slate-200">#{orderId}</strong>
          </div>
        </div>

        {/* UPI Details Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 transition-colors duration-300">
          
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 justify-center">
            <QrCode size={18} className="text-emerald-500" /> UPI QR Code checkout
          </h3>

          {/* QR Code Graphic Mockup */}
          <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl">
            <div className="h-44 w-44 bg-white dark:bg-slate-900 border-4 border-slate-200 dark:border-slate-800 p-2 rounded-xl flex items-center justify-center relative group">
              <QrCode size={120} className="text-slate-800 dark:text-white" />
              <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded flex items-center justify-center">
                <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-3 py-1.5 rounded-lg shadow-md">
                  Active UPI Channel
                </span>
              </div>
            </div>
            <span className="block text-[10px] text-slate-400 font-bold mt-4">
              Scan QR code using Google Pay, PhonePe, or GPay app.
            </span>
          </div>

          {/* Copy UPI Section */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase text-center">Copy UPI ID Address</label>
            <div className="flex border border-slate-250 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950">
              <span className="flex-grow px-4 py-2.5 font-bold text-sm text-slate-700 dark:text-slate-200 select-all text-center">
                {upiId}
              </span>
              <button 
                onClick={handleCopyUpi}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-colors flex items-center gap-1.5"
              >
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                Copy ID
              </button>
            </div>
          </div>

          {/* Reference transaction key */}
          <div className="bg-slate-50 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-850 rounded-2xl text-xs space-y-1.5 font-semibold leading-relaxed">
            <div className="flex justify-between">
              <span className="text-slate-400">Transaction ID:</span>
              <strong className="text-slate-700 dark:text-slate-250 font-bold">{txnId}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gateway Mode:</span>
              <strong className="text-emerald-500">{paymentMethod} Channels</strong>
            </div>
          </div>

          {/* Gateway buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={() => handlePaymentSubmit(true)}
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg hover:shadow-emerald-500/20 transition-all flex justify-center items-center gap-2 hover:-translate-y-0.5 outline-none"
            >
              <ShieldCheck size={18} />
              {loading ? 'Processing Payment...' : 'I have Paid Successfully'}
            </button>
            
            <button
              onClick={() => handlePaymentSubmit(false)}
              className="w-full py-3 px-4 font-bold text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/10 rounded-xl transition-all flex justify-center items-center gap-1.5"
            >
              <AlertTriangle size={14} />
              Cancel &amp; Report Payment Failure
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
