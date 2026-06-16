import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MapPin, Plus, CreditCard, ShieldCheck, ArrowRight, X, 
  AlertCircle, ChevronRight, FileText
} from 'lucide-react';
import { useUser } from '../components/UserContext';
import Swal from 'sweetalert2';

export const Checkout = () => {
  const { cart, token, clearCart } = useUser();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [addrLoading, setAddrLoading] = useState(true);

  // Add Address Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [addrTitle, setAddrTitle] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const navigate = useNavigate();

  const fetchAddresses = async () => {
    setAddrLoading(true);
    try {
      const response = await fetch('/api/user/addresses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setAddresses(result.data || []);
        if (result.data.length > 0) {
          // Select default or first
          const def = result.data.find(a => Number(a.is_default) === 1);
          setSelectedAddrId(def ? def.id : result.data[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load address directory:", err);
    } finally {
      setAddrLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchAddresses();
  }, [token]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addrLine || !addrCity || !addrState || !addrPincode) {
      Swal.fire('Input Error', 'Please fill out all address fields completely.', 'warning');
      return;
    }

    try {
      const response = await fetch('/api/user/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: addrTitle,
          address_line: addrLine,
          city: addrCity,
          state: addrState,
          pincode: addrPincode,
          is_default: isDefault
        })
      });
      const result = await response.json();
      if (result.success) {
        setModalOpen(false);
        // Clear form
        setAddrLine('');
        setAddrCity('');
        setAddrState('');
        setAddrPincode('');
        setIsDefault(false);
        // Reload list
        fetchAddresses();
        Swal.fire('Address Added', 'Shipping address added successfully.', 'success');
      } else {
        Swal.fire('Error', result.message || 'Failed to save address.', 'error');
      }
    } catch (err) {
      Swal.fire('Server Connection Error', 'Failed to connect to the server.', 'error');
    }
  };

  const subtotal = parseFloat(cart.reduce((sum, item) => sum + (item.mrp * item.quantity), 0).toFixed(2));
  const deliveryCharges = subtotal > 500 ? 0 : 40;
  const tax = parseFloat((subtotal * 0.12).toFixed(2));
  const totalAmount = parseFloat((subtotal + deliveryCharges + tax).toFixed(2));

  const handlePlaceOrder = async () => {
    if (!selectedAddrId) {
      Swal.fire('Address Required', 'Please select or add a shipping address first.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/user/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          address_id: selectedAddrId,
          subtotal,
          delivery_charges: deliveryCharges,
          tax,
          total_amount: totalAmount,
          payment_method: paymentMethod,
          cartItems: cart
        })
      });

      const result = await response.json();
      if (result.success) {
        const orderId = result.orderId;
        clearCart();
        // Redirect to payments page, passing orderId and totalAmount as state parameters
        navigate('/checkout/payment', { state: { orderId, totalAmount, paymentMethod } });
      } else {
        Swal.fire('Checkout Failed', result.message || 'Error occurred.', 'error');
      }
    } catch (err) {
      Swal.fire('Server Error', 'Failed to submit order transaction.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col justify-center items-center text-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <h3 className="text-xl font-extrabold text-slate-800 dark:text-white">Your checkout bag is empty.</h3>
        <Link 
          to="/medicines"
          className="mt-6 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg transition-all"
        >
          Browse Medicines Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <h1 className="text-3xl font-extrabold tracking-tight">Checkout Details</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left panel: Address, payments select */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Shipping Address Panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm transition-colors duration-300">
              <div className="flex justify-between items-center mb-6 border-b border-slate-100 dark:border-slate-850 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin size={18} className="text-emerald-500" /> Shipping Destination Address
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-1.5 font-bold text-xs text-emerald-600 dark:text-emerald-400 hover:underline outline-none"
                >
                  <Plus size={14} /> Add New Address
                </button>
              </div>

              {addrLoading ? (
                <div className="text-center py-6 text-slate-400 text-xs">Loading shipping addresses...</div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl p-4 bg-slate-50 dark:bg-slate-900/50">
                  <AlertCircle size={24} className="text-slate-400 mx-auto mb-2 animate-bounce" />
                  <p className="text-xs text-slate-400 font-bold">No shipping addresses found.</p>
                  <p className="text-[10px] text-slate-400 mt-1 mb-4">Please add a shipping address before completing order.</p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-colors outline-none"
                  >
                    Add Address
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map(addr => (
                    <div 
                      key={addr.id}
                      onClick={() => setSelectedAddrId(addr.id)}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all duration-300 relative ${
                        selectedAddrId === addr.id 
                          ? 'border-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/10 shadow-md' 
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <strong className="text-sm font-extrabold capitalize dark:text-white">{addr.title}</strong>
                        {Number(addr.is_default) === 1 && (
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed font-semibold">
                        {addr.address_line},<br />
                        {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm transition-colors duration-300">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-6 flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
                <CreditCard size={18} className="text-emerald-500" /> Select Payment Method
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                  { id: 'UPI', label: 'UPI Payment', desc: 'Confirm txn via copy UPI' },
                  { id: 'QR_CODE', label: 'QR Scan Code', desc: 'Scan and pay instantly' },
                  { id: 'PayU', label: 'PayU Checkout', desc: 'Pay with cards/netbanking' },
                  { id: 'Razorpay', label: 'Razorpay Gate', desc: 'Instant Razorpay gateway' }
                ].map(method => (
                  <div
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-4 border rounded-2xl cursor-pointer text-center space-y-1.5 transition-all duration-300 ${
                      paymentMethod === method.id
                        ? 'border-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/10 shadow-md scale-[1.02]'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-350'
                    }`}
                  >
                    <strong className="block text-xs font-black dark:text-white">{method.label}</strong>
                    <span className="block text-[9px] text-slate-400 font-semibold">{method.desc}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl transition-colors duration-300">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-6 flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
                <FileText size={18} className="text-emerald-500" /> Final Checkout Review
              </h3>

              {/* Items listing review */}
              <div className="max-h-48 overflow-y-auto mb-6 pr-1.5 space-y-3.5 border-b border-slate-100 dark:border-slate-850 pb-4">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center gap-2 text-xs">
                    <div className="truncate font-semibold text-slate-700 dark:text-slate-300">
                      <strong>{item.pname}</strong> <span className="text-slate-400">x{item.quantity}</span>
                    </div>
                    <strong className="text-slate-800 dark:text-slate-200">&#8377; {parseFloat((item.mrp * item.quantity).toFixed(2))}</strong>
                  </div>
                ))}
              </div>

              {/* Costings */}
              <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-350">
                <div className="flex justify-between">
                  <span>Cart Subtotal:</span>
                  <strong>&#8377; {subtotal.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Shipping fee:</span>
                  <span>{deliveryCharges === 0 ? 'Free Delivery' : `\u20B9 ${deliveryCharges.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Tax (12%):</span>
                  <strong>&#8377; {tax.toFixed(2)}</strong>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-855 pt-4 mt-4 flex justify-between items-center">
                  <span className="text-sm font-extrabold text-slate-800 dark:text-white">Amount Payable:</span>
                  <strong className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    &#8377; {totalAmount.toFixed(2)}
                  </strong>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full mt-6 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg hover:shadow-emerald-500/20 transition-all flex justify-center items-center gap-2 hover:-translate-y-0.5 outline-none"
              >
                <ShieldCheck size={18} />
                {loading ? 'Submitting Order...' : 'Place Order & Pay'}
              </button>

            </div>
          </div>

        </div>

      </div>

      {/* Add New Address Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl max-w-md w-full p-6 relative animate-in fade-in zoom-in duration-200 text-slate-900 dark:text-white">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-250 outline-none"
            >
              <X size={20} />
            </button>
            <h3 className="text-lg font-extrabold mb-4">Add Shipping Destination</h3>
            
            <form onSubmit={handleAddAddress} className="space-y-4">
              
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Address Label / Title</label>
                <select
                  value={addrTitle}
                  onChange={(e) => setAddrTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm font-semibold"
                >
                  <option value="Home">Home Address</option>
                  <option value="Office">Office / Workplace</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* Address Line */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Physical Address Line</label>
                <input
                  type="text"
                  required
                  placeholder="Street name, house no., area details"
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                />
              </div>

              {/* City and State */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">City</label>
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">State</label>
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                  />
                </div>
              </div>

              {/* Pincode */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Pincode / Postal Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 400001"
                  value={addrPincode}
                  onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, '').slice(0,6))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm font-semibold"
                />
              </div>

              {/* Default checkbox */}
              <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-600 dark:text-slate-400 mt-2">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500/20 h-4 w-4 bg-slate-50"
                />
                Set as Default shipping destination
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-grow py-2.5 px-4 font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-250 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-grow py-2.5 px-4 font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-md"
                >
                  Confirm Address
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
