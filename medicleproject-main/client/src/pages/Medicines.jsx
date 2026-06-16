import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Pill, Search, ShoppingCart, Heart, HelpCircle, ArrowUpDown, Tag, Plus } from 'lucide-react';
import { useUser } from '../components/UserContext';
import Swal from 'sweetalert2';

export const Medicines = () => {
  const { cart, addToCart, toggleWishlist } = useUser();
  const [medicines, setMedicines] = useState([]);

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
  const [loading, setLoading] = useState(true);

  // Search, filter, and sorting states
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';
  const initialCategory = queryParams.get('category') || 'All';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('default');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const url = `/api/user/medicines?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&sort=${sort}`;
      const response = await fetch(url);
      const result = await response.json();
      if (result.success) {
        setMedicines(result.data || []);
      }
    } catch (err) {
      console.error("Failed to load medicines list:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [search, category, sort]);

  // Handle URL updates
  useEffect(() => {
    const searchParam = queryParams.get('search') || '';
    const catParam = queryParams.get('category') || 'All';
    setSearch(searchParam);
    setCategory(catParam);
  }, [location.search]);

  // Categories list
  const categoryOptions = ['All', 'Tablets', 'Syrups', 'Capsules', 'Ointments'];

  // Paginated items
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = medicines.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(medicines.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="page-header flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Medicine Catalog</h1>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Find and order authentic warehouse medicines, capsules, and health syrups online.
            </p>
          </div>
          
          {/* Quick Stats */}
          <div className="flex gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-center text-xs">
              <span className="block text-slate-400 uppercase font-black tracking-wider text-[9px]">Available Medicines</span>
              <strong className="text-primary font-extrabold text-sm">{medicines.length} in stock</strong>
            </div>
          </div>
        </div>

        {/* Filter controls panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-center transition-colors duration-300">
          
          {/* Search */}
          <div className="md:col-span-5 relative">
            <input
              type="text"
              placeholder="Search by name, packing..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold transition-all"
            />
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          </div>

          {/* Category drop */}
          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-semibold transition-all"
            >
              <option value="">-- Choose Category --</option>
              {categoryOptions.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowUpDown size={16} className="text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-semibold transition-all"
            >
              <option value="default">Sort by: Popularity</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>
          </div>

        </div>

        {/* Medicines Catalog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 h-80 rounded-2xl animate-pulse p-4 space-y-4">
                <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : currentItems.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <HelpCircle size={48} className="text-slate-400 mx-auto mb-4" />
            <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">No Medicines Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              We couldn't locate any matching medicine batches in our active stock ledger. Verify your filters!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {currentItems.map(med => (
              <div
                key={med.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:shadow-xl hover:border-emerald-500/20 transition-all duration-300 relative group"
              >
                
                {/* Wishlist toggle */}
                <button
                  onClick={() => toggleWishlist(med.id)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 transition-colors duration-250 outline-none"
                >
                  <Heart size={15} />
                </button>

                {/* Details link */}
                <Link to={`/medicines/${med.id}`} className="block">
                  {/* Placeholder Image */}
                  <div className="h-36 w-full rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center mb-4 transition-colors group-hover:scale-[1.02] duration-300 overflow-hidden relative border border-slate-100 dark:border-slate-850">
                    <img 
                      src={getMedicineImage(med)} 
                      alt={med.pname} 
                      className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-300"
                      onError={(e) => { e.target.src = '/img/medicine_box.png' }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="inline-block text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                        {med.packing}
                      </span>
                      {Number(med.qty) <= 0 ? (
                        <span className="text-[9px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-455" /> Out of Stock
                        </span>
                      ) : Number(med.qty) < 10 ? (
                        <span className="text-[9px] font-black text-rose-500 uppercase tracking-wider flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" /> Low Stock
                        </span>
                      ) : (
                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-wider flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" /> In Stock
                        </span>
                      )}
                    </div>
                    
                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-white truncate">
                      {med.pname}
                    </h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      Batch ID: {med.batchid} | Expiry: {med.exp}
                    </p>
                  </div>
                </Link>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                  <div>
                    <span className="block text-slate-400 text-[10px] line-through">&#8377; {(med.mrp * 1.15).toFixed(2)}</span>
                    <strong className="text-primary font-extrabold text-sm">
                      &#8377; {parseFloat(med.mrp).toFixed(2)}
                    </strong>
                  </div>

                  <div className="flex gap-2">
                    {Number(med.qty) <= 0 ? (
                      <button
                        disabled
                        className="py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-850 text-slate-400 dark:text-slate-600 cursor-not-allowed font-extrabold text-xs transition-all outline-none border border-slate-200 dark:border-slate-800"
                      >
                        SOLD OUT
                      </button>
                    ) : (
                      <button
                        onClick={() => addToCart(med, 1)}
                        className="py-2 px-5 rounded-xl bg-warning hover:bg-warning-hover text-white font-extrabold text-xs shadow-sm hover:shadow transition-all outline-none cursor-pointer flex items-center gap-1.5 hover:scale-105 active:scale-95"
                      >
                        <Plus size={14} /> ADD
                      </button>
                    )}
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

        {/* Pagination controls */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-6 mt-8">
            <span className="text-xs font-bold text-slate-400">
              Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, medicines.length)} of {medicines.length} items
            </span>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-extrabold text-xs transition-all"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                    currentPage === i + 1 
                      ? 'bg-emerald-600 text-white shadow-md' 
                      : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-extrabold text-xs transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
