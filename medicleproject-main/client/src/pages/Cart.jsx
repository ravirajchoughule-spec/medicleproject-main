import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, ShoppingBag, Plus, Minus, ArrowRight, ShieldCheck, 
  Percent, CreditCard, ShoppingCart
} from 'lucide-react';
import { useUser } from '../components/UserContext';
import Swal from 'sweetalert2';

export const Cart = () => {
  const { cart, token, updateCartQty, removeFromCart } = useUser();
  const navigate = useNavigate();

  const getMedicineImage = (med) => {
    const name = (med?.pname || '').toLowerCase();
    const pack = (med?.packing || '').toLowerCase();
    if (name.includes('syrup') || pack.includes('syrup') || name.includes('liquid') || pack.includes('liquid')) {
      return '/img/medicine_bottle.png';
    }
    if (name.includes('capsule') || pack.includes('capsule') || name.includes('gel') || pack.includes('gel')) {
      return '/img/medicine_capsules.png';
    }
    const encodedName = encodeURIComponent(med?.pname || 'Medicine');
    return `https://placehold.co/400x300/f8fafc/334155?text=${encodedName}`;
  };

  const subtotal = parseFloat(cart.reduce((sum, item) => sum + (item.mrp * item.quantity), 0).toFixed(2));
  
  // Dynamic delivery fees: free if purchase > 500, else flat 40
  const deliveryCharges = subtotal > 500 || subtotal === 0 ? 0 : 40;
  
  // Standard GST tax: 12%
  const tax = parseFloat((subtotal * 0.12).toFixed(2));
  const totalAmount = parseFloat((subtotal + deliveryCharges + tax).toFixed(2));

  const handleCheckoutProceed = () => {
    if (!token) {
      Swal.fire({
        title: 'Authentication Required',
        text: 'Please login or register to check out and finalize your order.',
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#059669',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Sign In Now'
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/login');
        }
      });
      return;
    }
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col justify-center items-center text-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-lg mb-6">
          <ShoppingBag size={48} className="text-emerald-500" />
        </div>
        <h3 className="text-xl font-extrabold text-slate-800 dark:text-white">Your Shopping Cart is Empty</h3>
        <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
          Looks like you haven't added any prescription medicines or health supplies to your basket yet.
        </p>
        <Link 
          to="/medicines"
          className="mt-6 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg hover:shadow-emerald-500/20 transition-all hover:-translate-y-0.5"
        >
          Browse Medicines Catalog <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <h1 className="text-3xl font-extrabold tracking-tight">Shopping Basket</h1>
        
        {/* Cart Grid Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left items details */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map(item => (
              <div 
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm hover:shadow-md transition-all duration-300"
              >
                
                {/* Product spec */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="h-16 w-16 bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-850 flex-shrink-0 flex items-center justify-center relative">
                    <img 
                      src={getMedicineImage(item)} 
                      alt={item.pname} 
                      className="h-full w-full object-cover"
                      onError={(e) => { e.target.src = '/img/medicine_box.png' }}
                    />
                  </div>
                  <div className="space-y-1 truncate">
                    <span className="inline-block text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                      {item.packing}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-white truncate">
                      {item.pname}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      Batch ID: {item.batchid} | Rate: &#8377; {item.mrp}
                    </p>
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                  
                  {/* Quantity selector */}
                  <div className="flex items-center border border-slate-350 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-850 overflow-hidden">
                    <button 
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="px-4 font-black text-xs text-slate-800 dark:text-white">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Multiplier total */}
                  <div className="text-right sm:w-24">
                    <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                      &#8377; {parseFloat((item.mrp * item.quantity).toFixed(2))}
                    </strong>
                  </div>

                  {/* Trash action */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 transition-colors outline-none"
                    title="Remove Item"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              </div>
            ))}
          </div>

          {/* Right bill checkout details card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl transition-colors duration-300">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-6 flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
                <CreditCard size={18} className="text-emerald-500" /> Order Summary
              </h3>

              <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-350">
                <div className="flex justify-between">
                  <span>Subtotal sum:</span>
                  <strong className="text-slate-800 dark:text-slate-200">&#8377; {subtotal.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Shipping fee:</span>
                  {deliveryCharges === 0 ? (
                    <strong className="text-emerald-500 font-bold uppercase">Free Shipping</strong>
                  ) : (
                    <strong className="text-slate-800 dark:text-slate-200">&#8377; {deliveryCharges.toFixed(2)}</strong>
                  )}
                </div>
                <div className="flex justify-between">
                  <span>Tax GST (12%):</span>
                  <strong className="text-slate-800 dark:text-slate-200">&#8377; {tax.toFixed(2)}</strong>
                </div>
                
                {deliveryCharges > 0 && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/10 p-3 rounded-xl border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold leading-relaxed flex items-center gap-2">
                    <Percent size={14} className="flex-shrink-0 animate-bounce" /> Add &#8377; {parseFloat((500 - subtotal).toFixed(2))} more to get Free Delivery!
                  </div>
                )}

                <div className="border-t border-slate-100 dark:border-slate-850 pt-4 mt-4 flex justify-between items-center">
                  <span className="text-sm font-extrabold text-slate-800 dark:text-white">Net Total Payable:</span>
                  <strong className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    &#8377; {totalAmount.toFixed(2)}
                  </strong>
                </div>
              </div>

              <button
                onClick={handleCheckoutProceed}
                className="w-full mt-6 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg hover:shadow-emerald-500/20 transition-all flex justify-center items-center gap-2 hover:-translate-y-0.5 outline-none"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>

            </div>

            {/* Guarantees */}
            <div className="bg-slate-100 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-850 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-350">
                <ShieldCheck size={16} className="text-emerald-500 flex-shrink-0" /> Secure Checkout Gateway
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Your online pharmacy orders are protected by tokenized JWT encryption layers and verified check-in procedures.
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
