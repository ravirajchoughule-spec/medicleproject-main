import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Truck, Package, ShieldCheck, MapPin, 
  HelpCircle, ChevronRight, Activity, Clock
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useUser } from '../components/UserContext';

export const OrderTracking = () => {
  const { id } = useParams();
  const { token } = useUser();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    
    const fetchOrderTracking = async () => {
      try {
        const response = await fetch(`/api/user/orders/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();
        if (result.success) {
          setOrder(result.order);
        } else {
          Swal.fire('Error', 'Order not found.', 'error');
          navigate('/orders');
        }
      } catch (err) {
        console.error("Failed to load tracking information:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrderTracking();
  }, [id, token]);

  const trackingSteps = [
    { key: 'Pending', label: 'Order Placed', desc: 'Pharmacy order registered.', icon: Clock },
    { key: 'Confirmed', label: 'Confirmed', desc: 'Pharmacist approved prescription.', icon: ShieldCheck },
    { key: 'Packed', label: 'Packed', desc: 'Medicine packed in safe boxes.', icon: Package },
    { key: 'Shipped', label: 'Shipped', desc: 'Carrier loaded delivery logs.', icon: Truck },
    { key: 'Out For Delivery', label: 'Out for Delivery', desc: 'Arrived at your regional hub.', icon: Truck },
    { key: 'Delivered', label: 'Delivered', desc: 'Order received at doorstep.', icon: CheckCircleIcon }
  ];

  function CheckCircleIcon(props) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-11" />
        <path d="m9 11 3 3L22 4" />
      </svg>
    );
  }

  // Get index of current step
  const getCurrentStepIndex = (status) => {
    if (status === 'Cancelled') return -1;
    const idx = trackingSteps.findIndex(s => s.key === status);
    return idx !== -1 ? idx : 0;
  };

  if (loading) {
    return <div className="text-center py-20 font-bold text-slate-400">Loading order tracking timeline...</div>;
  }

  if (!order) return null;

  const currentIdx = getCurrentStepIndex(order.order_status);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Back Link */}
        <Link 
          to="/orders" 
          className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-450 transition-colors"
        >
          <ArrowLeft size={16} /> Back to My Orders History
        </Link>

        {/* Stepper Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8 transition-colors duration-300">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-6 gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Order Live Tracking</h1>
              <span className="text-[10px] text-slate-400 font-bold mt-1 block">Reference ID: #{order.id} | Method: {order.payment_method}</span>
            </div>
            
            <div className="text-left sm:text-right">
              <span className="block text-[10px] uppercase text-slate-400 font-bold">Estimated Delivery</span>
              <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">2-3 Business Days</strong>
            </div>
          </div>

          {order.order_status === 'Cancelled' ? (
            <div className="text-center py-10 bg-rose-50 dark:bg-rose-950/20 border border-rose-500/10 rounded-2xl p-6">
              <AlertTriangleIcon className="text-rose-500 mx-auto mb-2" size={32} />
              <h3 className="font-extrabold text-sm text-rose-500 uppercase tracking-wider">This Order has been Cancelled</h3>
              <p className="text-xs text-slate-400 mt-1">Refund transactions are automatically initialized.</p>
            </div>
          ) : (
            /* Visual Progress Stepper */
            <div className="relative">
              
              {/* Stepper Line for desktop */}
              <div className="absolute top-[28px] left-[5%] right-[5%] h-1 bg-slate-200 dark:bg-slate-850 hidden md:block z-0" />
              
              {/* Active Highlight Line */}
              {currentIdx > 0 && (
                <div 
                  className="absolute top-[28px] left-[5%] h-1 bg-emerald-500 hidden md:block z-0 transition-all duration-500" 
                  style={{ width: `${(currentIdx / (trackingSteps.length - 1)) * 90}%` }}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-6 gap-8 md:gap-4 relative z-10">
                {trackingSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const isCompleted = idx <= currentIdx;
                  const isActive = idx === currentIdx;

                  return (
                    <div key={idx} className="flex md:flex-col items-center gap-4 md:gap-3 text-left md:text-center group">
                      
                      {/* Step Dot Container */}
                      <div className={`h-14 w-14 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-900 shadow-md transition-all duration-300 ${
                        isCompleted 
                          ? 'bg-emerald-500 text-white shadow-emerald-500/10' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      } ${isActive ? 'scale-110 ring-4 ring-emerald-500/20 animate-pulse' : ''}`}>
                        <Icon size={20} />
                      </div>

                      {/* Labels */}
                      <div className="space-y-0.5">
                        <h4 className={`font-extrabold text-xs transition-colors duration-250 ${
                          isCompleted ? 'text-slate-800 dark:text-white' : 'text-slate-400'
                        }`}>
                          {step.label}
                        </h4>
                        <span className="block text-[9px] text-slate-400 leading-relaxed font-semibold">
                          {step.desc}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

        {/* Support alert */}
        <div className="bg-slate-100 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-850 flex items-center justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <h5 className="font-extrabold text-sm">Need help with this order?</h5>
            <p className="text-xs text-slate-400">If you experience delay or wrong deliveries, connect with our support line.</p>
          </div>
          <Link
            to="/support"
            className="py-2.5 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold text-xs transition-colors"
          >
            Help &amp; Support Hotline
          </Link>
        </div>

      </div>
    </div>
  );
};

function AlertTriangleIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
