import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardList, AlertCircle, HelpCircle, Package, Truck, CheckCircle2, 
  MapPin, Printer, Ban, Activity, ChevronRight, X, CreditCard
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useUser } from '../components/UserContext';

export const Orders = () => {
  const { token } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active details modal
  const [activeOrder, setActiveOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/user/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setOrders(result.data || []);
      }
    } catch (err) {
      console.error("Failed to load customer orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [token]);

  const loadOrderDetails = async (orderId) => {
    setDetailsLoading(true);
    try {
      const response = await fetch(`/api/user/orders/${orderId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setOrderDetails(result);
        setActiveOrder(orderId);
      } else {
        Swal.fire('Error', 'Failed to retrieve order details.', 'error');
      }
    } catch (err) {
      console.error("Failed to fetch order details:", err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    Swal.fire({
      title: 'Cancel Order?',
      text: 'Are you sure you want to cancel this order? This action will return items to active inventory.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Cancel Order'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`/api/user/orders/cancel/${orderId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const res = await response.json();
          if (res.success) {
            Swal.fire('Cancelled!', 'Your order has been successfully cancelled and stocks returned.', 'success');
            fetchOrders(); // reload
            if (activeOrder === orderId) {
              setActiveOrder(null);
            }
          } else {
            Swal.fire('Cancellation Failed', res.message || 'Cannot cancel this order.', 'error');
          }
        } catch (err) {
          Swal.fire('Server Connection Failed', 'Failed to submit cancellation request.', 'error');
        }
      }
    });
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400';
      case 'Confirmed':
      case 'Packed':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400';
      case 'Shipped':
      case 'Out For Delivery':
        return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400';
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-450';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800';
    }
  };

  if (loading) {
    return <div className="text-center py-20 font-bold text-slate-400">Loading order history logs...</div>;
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight">Order History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track shipping progress, download invoices, or manage active medicine orders.
          </p>
        </div>

        {/* Split view */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Orders List */}
          <div className="lg:col-span-7 space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
                <ClipboardList size={40} className="text-slate-400 mx-auto mb-4 animate-bounce" />
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">No Orders Placed Yet</h4>
                <p className="text-xs text-slate-450 mt-1">Place your first pharmacy order to see transaction logs.</p>
              </div>
            ) : (
              orders.map(order => (
                <div 
                  key={order.id}
                  onClick={() => loadOrderDetails(order.id)}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm hover:shadow-md cursor-pointer transition-all duration-300 flex justify-between items-center gap-4 ${
                    activeOrder === order.id 
                      ? 'border-emerald-500 bg-emerald-50/10' 
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <strong className="text-sm font-extrabold dark:text-white">Order #{order.id}</strong>
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${getStatusBadge(order.order_status)}`}>
                        {order.order_status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 font-semibold space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span>Date: {new Date(order.order_date).toLocaleString()}</span>
                      </div>
                      <div>Total Amount: <strong className="text-emerald-600 dark:text-emerald-450 font-bold">&#8377; {order.total_amount}</strong></div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    Details <ChevronRight size={16} />
                  </div>

                </div>
              ))
            )}
          </div>

          {/* Right: Active Order Drawer Panel */}
          <div className="lg:col-span-5">
            {detailsLoading ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-10 text-center text-slate-400 text-xs shadow-xl animate-pulse">
                Fetching order specifications...
              </div>
            ) : orderDetails ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 transition-colors duration-300 print:shadow-none print:border-0 print:p-0">
                
                {/* Header */}
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Invoice Details</h3>
                    <span className="text-[10px] text-slate-400">ID: #{orderDetails.order.id}</span>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2 print:hidden">
                    <button
                      onClick={handlePrintReceipt}
                      className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
                      title="Print Invoice Receipt"
                    >
                      <Printer size={15} />
                    </button>
                    {(orderDetails.order.order_status === 'Pending' || orderDetails.order.order_status === 'Confirmed') && (
                      <button
                        onClick={() => handleCancelOrder(orderDetails.order.id)}
                        className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 text-rose-500 transition-colors border border-rose-500/10"
                        title="Cancel Order"
                      >
                        <Ban size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Delivery soon & Payment Enabled alerts */}
                {orderDetails.order.order_status === 'Confirmed' && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 border border-emerald-500/10 rounded-2xl flex flex-col gap-2 print:hidden">
                    <div className="flex items-center gap-2">
                      <Truck className="text-emerald-500 flex-shrink-0 animate-bounce" size={20} />
                      <strong className="text-xs text-emerald-600 dark:text-emerald-450 uppercase font-black tracking-wider">🚚 Delivery soon</strong>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                      Your order has been confirmed by our pharmacist team and is scheduled for doorstep courier dispatch shortly.
                    </p>
                  </div>
                )}

                {orderDetails.order.order_status === 'Confirmed' && orderDetails.order.payment_status === 'Pending' && (
                  <div className="bg-amber-50 dark:bg-amber-950/20 p-4 border border-amber-500/10 rounded-2xl flex flex-col gap-2 print:hidden">
                    <div className="flex items-center gap-2">
                      <CreditCard className="text-amber-500 flex-shrink-0" size={20} />
                      <strong className="text-xs text-amber-600 dark:text-amber-400 uppercase font-black tracking-wider">💳 Payment Option Enabled</strong>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                      UPI/QR Code payment is now open for this prescription delivery. Click below to complete your checkout transaction.
                    </p>
                    <button
                      onClick={() => navigate('/checkout/payment', { 
                        state: { 
                          orderId: orderDetails.order.id, 
                          totalAmount: orderDetails.order.total_amount, 
                          paymentMethod: orderDetails.order.payment_method 
                        } 
                      })}
                      className="mt-1 w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md transition-all flex justify-center items-center gap-1.5 cursor-pointer hover:scale-102 active:scale-98"
                    >
                      Complete Payment Now
                    </button>
                  </div>
                )}

                {/* Tracking Progress timeline link */}
                {orderDetails.order.order_status !== 'Cancelled' && (
                  <div className="bg-slate-50 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-850 rounded-2xl print:hidden flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Truck className="text-emerald-500 flex-shrink-0" size={24} />
                      <div className="text-xs">
                        <span className="block text-[10px] uppercase text-slate-400 font-bold">Delivery Tracking</span>
                        <strong className="text-slate-800 dark:text-slate-200">Current Phase: {orderDetails.order.order_status}</strong>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/orders/track/${orderDetails.order.id}`)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] px-3.5 py-2 rounded-xl transition-all shadow-md cursor-pointer hover:scale-102 active:scale-98"
                    >
                      Track Live
                    </button>
                  </div>
                )}

                {/* Shipping Destination */}
                <div className="space-y-2 text-xs">
                  <span className="block text-[10px] uppercase text-slate-400 font-bold flex items-center gap-1.5">
                    <MapPin size={12} /> Shipping Destination
                  </span>
                  {orderDetails.address ? (
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-850 rounded-xl font-semibold text-slate-700 dark:text-slate-350 leading-relaxed capitalize">
                      <strong className="block text-[11px] font-black text-slate-850 dark:text-white mb-0.5">{orderDetails.address.title} Address</strong>
                      {orderDetails.address.address_line}, {orderDetails.address.city}, {orderDetails.address.state} - <strong>{orderDetails.address.pincode}</strong>
                    </div>
                  ) : (
                    <span className="text-rose-500 font-bold">Address record unavailable.</span>
                  )}
                </div>

                {/* Items */}
                <div className="space-y-3">
                  <span className="block text-[10px] uppercase text-slate-400 font-bold flex items-center gap-1.5">
                    <Package size={12} /> Order Medicines List
                  </span>
                  <div className="space-y-3 border-t border-slate-100 dark:border-slate-850 pt-3">
                    {orderDetails.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-xs">
                        <div className="font-semibold text-slate-700 dark:text-slate-300">
                          <strong>{item.pname}</strong> <span className="text-slate-400 text-[10px] font-normal">x{item.qty}</span>
                        </div>
                        <strong className="text-slate-850 dark:text-slate-200">&#8377; {item.total}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing Summary */}
                <div className="space-y-3 border-t border-slate-100 dark:border-slate-850 pt-4 text-xs text-slate-650 dark:text-slate-350">
                  <div className="flex justify-between">
                    <span>Subtotal Sum:</span>
                    <strong>&#8377; {orderDetails.order.subtotal}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping Charges:</span>
                    <span>{Number(orderDetails.order.delivery_charges) === 0 ? 'Free Delivery' : `\u20B9 ${orderDetails.order.delivery_charges}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (GST):</span>
                    <strong>&#8377; {orderDetails.order.tax}</strong>
                  </div>
                  
                  {orderDetails.order.upi_txn_id && (
                    <div className="flex justify-between text-slate-400">
                      <span>UPI Txn ID:</span>
                      <span className="font-mono text-[10px] select-all">{orderDetails.order.upi_txn_id}</span>
                    </div>
                  )}

                  <div className="border-t border-slate-100 dark:border-slate-850 pt-4 flex justify-between items-center">
                    <span className="text-sm font-extrabold text-slate-850 dark:text-white">Total Amount Paid:</span>
                    <strong className="text-2xl font-black text-emerald-600 dark:text-emerald-450">
                      &#8377; {orderDetails.order.total_amount}
                    </strong>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-10 text-center text-slate-400 text-xs shadow-xl font-bold">
                Select an order from the list to view active timelines, printable invoices, or cancellation procedures.
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
