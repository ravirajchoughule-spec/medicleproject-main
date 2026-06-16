import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Pill, ArrowLeft, ShoppingCart, Heart, ShieldCheck, 
  Award, HelpCircle, Truck, PackageCheck, HeartHandshake, Plus, Minus
} from 'lucide-react';
import { useUser } from '../components/UserContext';
import Swal from 'sweetalert2';

export const MedicineDetail = () => {
  const { id } = useParams();
  const { addToCart, toggleWishlist } = useUser();
  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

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

  useEffect(() => {
    const fetchMedicineDetail = async () => {
      try {
        const response = await fetch(`/api/user/medicines/${id}`);
        const result = await response.json();
        if (result.success) {
          setMedicine(result.data);
        } else {
          Swal.fire('Error', 'Medicine stock item not found.', 'error');
          navigate('/medicines');
        }
      } catch (err) {
        console.error("Failed to load medicine details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedicineDetail();
  }, [id]);

  const handleQtyChange = (type) => {
    if (!medicine) return;
    if (type === 'inc') {
      if (quantity >= medicine.qty) {
        Swal.fire('Out of Stock', `Only ${medicine.qty} units available.`, 'warning');
        return;
      }
      setQuantity(prev => prev + 1);
    } else {
      setQuantity(prev => Math.max(1, prev - 1));
    }
  };

  const handleAddToCart = () => {
    if (!medicine) return;
    addToCart(medicine, quantity);
  };

  const handleBuyNow = () => {
    if (!medicine) return;
    addToCart(medicine, quantity);
    navigate('/cart');
  };

  const handleWishlistToggle = async () => {
    if (!medicine) return;
    const res = await toggleWishlist(medicine.id);
    if (res) {
      setWishlisted(prev => !prev);
    }
  };

  if (loading) {
    return <div className="text-center py-20 font-bold text-slate-400">Loading medicine specifications...</div>;
  }

  if (!medicine) return null;

  const saving = parseFloat((medicine.mrp * 0.15).toFixed(2));

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Back Link */}
        <Link 
          to="/medicines" 
          className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-450 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Medicines Catalog
        </Link>

        {/* Details Grid */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl grid grid-cols-1 md:grid-cols-12 gap-10 items-start transition-colors duration-300">
          
          {/* Left image wrapper */}
          <div className="md:col-span-5 w-full bg-slate-50 dark:bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-200 dark:border-slate-850 aspect-square relative">
            <img 
              src={getMedicineImage(medicine)} 
              alt={medicine.pname} 
              className="h-full w-full object-cover transition-transform hover:scale-105 duration-300"
              onError={(e) => { e.target.src = '/img/medicine_box.png' }}
            />
          </div>

          {/* Right details content */}
          <div className="md:col-span-7 space-y-6">
            
            {/* Headers */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-block text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full font-black uppercase tracking-wider">
                  {medicine.packing}
                </span>
                {Number(medicine.qty) <= 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black bg-rose-50 dark:bg-rose-950/20 text-rose-600 px-3 py-1 rounded-full uppercase tracking-wider">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Out of Stock
                  </span>
                ) : Number(medicine.qty) < 10 ? (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black bg-rose-50 dark:bg-rose-950/20 text-rose-500 px-3 py-1 rounded-full uppercase tracking-wider">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" /> Low Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 px-3 py-1 rounded-full uppercase tracking-wider">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available Qty: {medicine.qty}
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                {medicine.pname}
              </h1>
            </div>

            {/* Specifications Cards Grid */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-850">
              <div>
                <span className="block text-[10px] uppercase text-slate-400 font-bold">Batch Serial Number</span>
                <strong className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{medicine.batchid}</strong>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-slate-400 font-bold">Expiration Date Logs</span>
                <strong className="text-sm font-extrabold text-rose-500">{medicine.exp}</strong>
              </div>
            </div>

            {/* Price Calculations */}
            <div className="space-y-1 pt-2">
              <span className="block text-xs text-slate-400">Total MRP (Inclusive of all taxes)</span>
              <div className="flex items-baseline gap-3">
                <strong className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  &#8377; {parseFloat(medicine.mrp).toFixed(2)}
                </strong>
                <span className="text-sm text-slate-400 line-through">&#8377; {(medicine.mrp * 1.15).toFixed(2)}</span>
                <span className="text-xs font-black text-rose-500 uppercase tracking-wider">
                  Save &#8377; {saving} (15% Off)
                </span>
              </div>
            </div>

            {/* Quantity select */}
            {Number(medicine.qty) > 0 && (
              <div className="flex items-center gap-4 pt-2">
                <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">Select Quantity:</span>
                <div className="flex items-center border border-slate-350 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-850 overflow-hidden">
                  <button 
                    onClick={() => handleQtyChange('dec')}
                    className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-5 font-black text-sm text-slate-800 dark:text-white">
                    {quantity}
                  </span>
                  <button 
                    onClick={() => handleQtyChange('inc')}
                    className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
              {Number(medicine.qty) <= 0 ? (
                <button
                  disabled
                  className="flex-grow py-3 px-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-650 cursor-not-allowed font-extrabold text-sm flex items-center justify-center gap-2 outline-none"
                >
                  <PackageCheck size={18} /> Out of Stock
                </button>
              ) : (
                <>
                  <button
                    onClick={handleAddToCart}
                    className="flex-grow sm:flex-grow-0 py-3 px-6 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-extrabold text-sm text-slate-850 dark:text-slate-100 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 outline-none"
                  >
                    <ShoppingCart size={18} /> Add to Cart
                  </button>
                  
                  <button
                    onClick={handleBuyNow}
                    className="flex-grow py-3 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-extrabold text-sm text-white shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 outline-none"
                  >
                    <PackageCheck size={18} /> Buy Medicine Now
                  </button>
                </>
              )}

              <button
                onClick={handleWishlistToggle}
                className={`p-3 rounded-xl border transition-all ${
                  wishlisted 
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/20 text-rose-500' 
                    : 'border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-rose-500'
                } outline-none`}
                title="Add to Favorite Wishlist"
              >
                <Heart size={18} />
              </button>
            </div>

            {/* Support policies cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-150 dark:border-slate-850 text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-3 text-xs font-semibold">
                <Truck className="text-emerald-500" size={24} />
                <span>Contactless Insulated Home Shipping</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <Award className="text-emerald-500" size={24} />
                <span>100% Quality Assured Pharmacy Log</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <HeartHandshake className="text-emerald-500" size={24} />
                <span>Hassle-Free Return Refund Policy</span>
              </div>
            </div>

          </div>

        </div>

        {/* Disclaimer warning memo */}
        <div className="bg-slate-100 dark:bg-slate-900/50 p-6 rounded-2xl text-xs text-slate-400 leading-relaxed border border-slate-200 dark:border-slate-850">
          <strong>Healthcare Disclaimer:</strong> Medicle Customer Pharmacy Portal does not issue dynamic diagnoses or substitute qualified healthcare practitioner services. Always consult a general physician regarding drug administration boundaries, side-effects, or allergies before consumption.
        </div>

      </div>
    </div>
  );
};
