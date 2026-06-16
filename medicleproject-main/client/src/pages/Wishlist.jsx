import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Pill, ShoppingCart, HelpCircle, ArrowRight } from 'lucide-react';
import Swal from 'sweetalert2';
import { useUser } from '../components/UserContext';

export const Wishlist = () => {
  const { token, addToCart, toggleWishlist } = useUser();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/user/wishlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setFavorites(result.data || []);
      }
    } catch (err) {
      console.error("Failed to load customer wishlist:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchWishlist();
  }, [token]);

  const handleRemoveFavorite = async (stockId) => {
    const res = await toggleWishlist(stockId);
    if (res) {
      // Reload local list
      fetchWishlist();
    }
  };

  if (loading) {
    return <div className="text-center py-20 font-bold text-slate-400">Loading saved favorites...</div>;
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight">Saved Favorites</h1>
          <p className="text-xs text-slate-400 mt-1">
            Keep track of medicines and wellness items you order frequently.
          </p>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl mx-auto">
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 rounded-full w-fit mx-auto mb-4">
              <Heart size={36} className="text-rose-500 animate-pulse" />
            </div>
            <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">Your Saved Favorites List is Empty</h4>
            <p className="text-xs text-slate-440 mt-1 max-w-xs mx-auto leading-relaxed">
              Save prescription pills or wellness supplies by clicking the heart icon on any medicine card.
            </p>
            <Link 
              to="/medicines"
              className="mt-6 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition-all hover:-translate-y-0.5"
            >
              Browse Catalog <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {favorites.map(med => (
              <div
                key={med.wish_id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:shadow-xl hover:border-emerald-500/20 transition-all duration-300 relative group"
              >
                
                {/* Remove trigger */}
                <button
                  onClick={() => handleRemoveFavorite(med.id)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/20 text-rose-500 transition-colors outline-none"
                  title="Remove from Saved List"
                >
                  <Heart size={15} fill="currentColor" />
                </button>

                {/* Details Link */}
                <Link to={`/medicines/${med.id}`} className="block">
                  <div className="h-36 w-full rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center mb-4 group-hover:scale-[1.02] transition-transform duration-300 overflow-hidden relative border border-slate-100 dark:border-slate-850">
                    <img 
                      src={getMedicineImage(med)} 
                      alt={med.pname} 
                      className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-300"
                      onError={(e) => { e.target.src = '/img/medicine_box.png' }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                      {med.packing}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-white truncate">
                      {med.pname}
                    </h4>
                    <p className="text-[11px] text-slate-450 truncate">
                      Batch ID: {med.batchid}
                    </p>
                  </div>
                </Link>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                  <div>
                    <span className="block text-slate-400 text-[10px] line-through">&#8377; {(med.mrp * 1.15).toFixed(2)}</span>
                    <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                      &#8377; {parseFloat(med.mrp).toFixed(2)}
                    </strong>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(med, 1)}
                      className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-emerald-500/20 transition-all outline-none"
                      title="Add to Cart"
                    >
                      <ShoppingCart size={15} />
                    </button>
                    <Link
                      to={`/medicines/${med.id}`}
                      className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-[11px] px-3.5 py-2 rounded-xl transition-all"
                    >
                      Details
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
