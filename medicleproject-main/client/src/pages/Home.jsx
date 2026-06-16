import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Pill, Award, ArrowRight, ShoppingCart, Heart, 
  Activity, Star, Plus, ShieldCheck, ChevronRight, Bell, 
  Calendar, Flame, HeartHandshake, Sparkles, Check, HelpCircle, 
  Truck, Zap
} from 'lucide-react';
import { useUser } from '../components/UserContext';
import Swal from 'sweetalert2';

export const Home = () => {
  const { user, token, addToCart, toggleWishlist } = useUser();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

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
    const fetchHomeData = async () => {
      try {
        const response = await fetch('/api/user/medicines');
        const result = await response.json();
        if (result.success) {
          setMedicines(result.data || []);
        }

        if (token) {
          const ordersRes = await fetch('/api/user/orders', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const ordersData = await ordersRes.json();
          if (ordersData.success) {
            setRecentOrders(ordersData.data.slice(0, 2) || []);
          }
        }
      } catch (err) {
        console.error("Failed to load home data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, [token]);

  // Slideshow timer
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % promoSlides.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  const promoSlides = [
    {
      title: "Save up to 72% on Medicines with Trusted Alternatives",
      desc: "Switch to generic alternative medicines recommended by top doctors. 100% triple verified by certified pharmacy audits.",
      bg: "from-sky-700 via-sky-650 to-blue-600 dark:from-slate-900 dark:to-slate-850",
      textColor: "text-white",
      tagColor: "bg-orange-500 text-white border-orange-600",
      tag: "Maximum Savings",
      icon: <Award className="h-24 w-24 text-sky-100/20" />
    },
    {
      title: "Insulated Triple-Layered Express Home Delivery",
      desc: "Get all prescriptions delivered in specialized climate-controlled materials to ensure safe medicine shelf life.",
      bg: "from-sky-700 via-sky-650 to-blue-600 dark:from-slate-900 dark:to-slate-850",
      textColor: "text-white",
      tagColor: "bg-emerald-650 text-white border-emerald-700",
      tag: "Express Shipping",
      icon: <Truck className="h-24 w-24 text-emerald-100/20" />
    },
    {
      title: "Secure Scannable UPI Checkout & Cashbacks",
      desc: "Receive instant 15% wallet credit when scanning our UPI merchant code 7038265056@axl at checkout.",
      bg: "from-sky-700 via-sky-650 to-blue-600 dark:from-slate-900 dark:to-slate-850",
      textColor: "text-white",
      tagColor: "bg-amber-500 text-white border-amber-600",
      tag: "UPI Exclusive",
      icon: <Flame className="h-24 w-24 text-amber-100/20" />
    }
  ];

  const categories = [
    { name: 'Tablets', icon: Pill, desc: 'Pills & Caps', color: 'bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 border-sky-100 dark:border-sky-900/40' },
    { name: 'Syrups', icon: Activity, desc: 'Liquids & Tonics', color: 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/40' },
    { name: 'Capsules', icon: Award, desc: 'Soft & Hard Gel', color: 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/40' },
    { name: 'Ointments', icon: Star, desc: 'Creams & Gels', color: 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border-rose-100 dark:border-rose-900/40' },
  ];

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (searchQuery.trim() !== '') {
      navigate(`/medicines?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handlePresetSearch = (term) => {
    setSearchQuery(term);
    navigate(`/medicines?search=${encodeURIComponent(term)}`);
  };

  const healthTips = [
    { 
      title: "Generic vs Brand Alternatives", 
      subtitle: "Why pay more for the same composition?",
      text: "Generic medicines contain exactly the same active chemical formula and composition as expensive brands, audited under identical medical checks, saving you up to 72% on prescription costs." 
    },
    { 
      title: "Medication Timings Guideline", 
      subtitle: "Optimize chemical absorption",
      text: "Take prescription tablets as detailed by your doctor. Consuming calcium or antacids alongside thyroid or iron supplements can decrease their absorption rate." 
    },
    { 
      title: "BP & Blood Sugar Track logs", 
      subtitle: "Daily preventative checks",
      text: "Logging blood sugar and pulse rates weekly allows your general physician to check chronic shifts early and calibrate dosages accurately." 
    }
  ];

  const valueProps = [
    { icon: <ShieldCheck className="h-6 w-6 text-sky-700 dark:text-sky-400" />, title: "100% Genuine Prescription Guarantee", desc: "Every alternative pill batch is triple-checked and verified by a licensed pharmacist." },
    { icon: <Truck className="h-6 w-6 text-sky-700 dark:text-sky-400" />, title: "Specialized Cold-Chain Shipping", desc: "Packed in insulated cold containers to guarantee chemical composition and drug durability." },
    { icon: <Zap className="h-6 w-6 text-sky-700 dark:text-sky-400" />, title: "Flat 15% UPI Savings", desc: "Use our scannable UPI merchant reference key 7038265056@axl at checkout for instant cashbacks." }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-24">
      
      {/* 1. TRUEMEDS HERO TERMINAL - HIGH TRUST PROFESSIONAL BLUE */}
      <section className="relative overflow-hidden pt-20 pb-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-sky-850 to-blue-800 text-white border-b border-blue-900 shadow-lg">
        
        {/* Soft background nodes */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-6xl mx-auto text-center space-y-10 relative z-10">
          
          <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-sky-100 px-4 py-2 rounded-full text-xs font-bold tracking-wide shadow-sm">
            <Sparkles size={12} className="text-orange-400 animate-pulse" /> Over 10 Lakh Customers Served | Certified Online Pharmacy
          </span>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            Order Medicines Online. <br className="hidden sm:inline" />
            <span className="text-orange-400">Save Up To 72% On Prescription Bills.</span>
          </h1>
          
          <p className="text-sky-150 text-base sm:text-lg max-w-3xl mx-auto font-semibold leading-relaxed">
            Acquire 100% authentic medicines, discover recommended generic alternatives, and save massive costs with quick insulated cold-chain shipping.
          </p>

          {/* Truemeds Sleek Search Terminal */}
          <div className="max-w-3xl mx-auto">
            <form 
              onSubmit={handleSearchSubmit} 
              className="shadow-2xl rounded-2xl border border-sky-600 bg-white p-2.5 transition-all focus-within:ring-4 focus-within:ring-orange-500/30"
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder="Search medicines (e.g. Paracetamol, Dolo, Cetirizine)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 rounded-xl bg-transparent text-slate-900 focus:outline-none text-base font-bold placeholder-slate-400"
                  />
                  <Search className="absolute left-4.5 top-4.5 text-slate-400 h-5 w-5" />
                </div>
                <button 
                  type="submit"
                  className="bg-orange-550 hover:bg-orange-600 text-white font-black text-sm px-10 py-4.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 hover:-translate-y-0.5"
                >
                  <Search size={14} /> Search Medicines
                </button>
              </div>
            </form>

            {/* Flat Pill Badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              <span className="text-[10px] font-black text-sky-200 uppercase tracking-wider mr-2">Trending Search:</span>
              {['Paracetamol', 'Amoxicillin', 'Syrups', 'Ointments'].map((term) => (
                <button
                  key={term}
                  onClick={() => handlePresetSearch(term)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 rounded-full px-4 py-1.5 text-xs font-bold text-sky-100 transition-all cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 2. SPATIAL CATEGORIES SEGMENT - HIGH TRUST BLUE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h3 className="font-extrabold text-3xl text-slate-900 dark:text-white tracking-tight">Search by Category</h3>
          <p className="text-slate-500 dark:text-slate-450 text-sm font-semibold mt-2">Filter and inspect available warehouse stocks dynamically in one click.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
                key={idx}
              >
                <Link
                  to={`/medicines?category=${encodeURIComponent(cat.name)}`}
                  className={`flex flex-col items-center text-center p-8 bg-white dark:bg-slate-900 border ${cat.color} rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer block`}
                >
                  <div className="p-4.5 rounded-2xl mb-4 bg-white dark:bg-slate-950 flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-800">
                    <Icon size={24} />
                  </div>
                  <h4 className="font-extrabold text-base text-slate-850 dark:text-slate-200">{cat.name}</h4>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-semibold block">{cat.desc}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. PROMOTIONS PANEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-[24px] shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          {promoSlides.map((slide, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: activeSlide === index ? 1 : 0 }}
              transition={{ duration: 0.5 }}
              className={`absolute inset-0 bg-gradient-to-r ${slide.bg} p-10 sm:p-12 flex flex-col justify-between ${
                activeSlide === index ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              {/* Floating large icon */}
              <div className="absolute right-12 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
                {slide.icon}
              </div>

              <div className="relative z-10 space-y-3">
                <span className={`inline-block px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${slide.tagColor}`}>
                  {slide.tag}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-2xl leading-tight text-white">
                  {slide.title}
                </h2>
                <p className="text-sky-100 text-xs sm:text-sm max-w-xl leading-relaxed font-bold">
                  {slide.desc}
                </p>
              </div>

              <div className="flex gap-4 items-center relative z-10">
                <Link 
                  to="/medicines"
                  className="inline-flex items-center gap-2 bg-orange-550 hover:bg-orange-600 text-white font-extrabold text-xs px-6 py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Buy Medicines Now <ArrowRight size={14} />
                </Link>
                
                {/* Dot Indicators */}
                <div className="flex gap-1.5 ml-auto">
                  {promoSlides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveSlide(i)}
                      className={`h-2.5 rounded-full transition-all duration-350 cursor-pointer ${
                        activeSlide === i ? 'w-6 bg-orange-550' : 'w-2.5 bg-white/40 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. HEALTH DESK PANEL */}
      {user && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white rounded-[24px] border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-sm relative overflow-hidden">
            
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 pb-8 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-5">
                <img 
                  src={user.image ? `/userimage/${user.image}` : '/img/avatar.png'} 
                  alt="Avatar" 
                  className="h-16 w-16 rounded-full object-cover border-2 border-sky-600 shadow-sm flex-shrink-0"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80' }}
                />
                <div>
                  <span className="text-[10px] text-sky-700 dark:text-sky-405 font-black uppercase tracking-widest block">My Personal Desk</span>
                  <h3 className="text-xl font-black mt-1 tracking-tight text-slate-900 dark:text-white">{user.name}</h3>
                  <span className="text-xs text-slate-450 dark:text-slate-400 block mt-1">{user.email} | {user.mobile}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/orders" className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 px-5 py-3 rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 shadow-sm text-slate-700 dark:text-slate-300">
                  My Orders
                </Link>
                <Link to="/profile" className="bg-orange-550 hover:bg-orange-600 text-white px-5 py-3 rounded-xl text-xs font-black transition-all shadow-sm">
                  Update Profile
                </Link>
              </div>
            </div>

            {/* Live Widgets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
              
              <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 space-y-1">
                <span className="text-slate-450 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest block">Expenditures Monitor</span>
                <strong className="text-2xl font-black text-slate-900 dark:text-white block mt-2">Active Care logs</strong>
                <Link to="/analytics" className="text-sky-750 dark:text-sky-450 hover:underline font-bold text-xs mt-2 block">View spending charts ➔</Link>
              </div>

              {recentOrders.length > 0 ? (
                <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">Active Shipment</span>
                    <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-black px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                      {recentOrders[0].order_status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="text-slate-450 dark:text-slate-400">Order ID: #ORD-{recentOrders[0].id}</span>
                    <Link to={`/orders/track/${recentOrders[0].id}`} className="text-sky-700 dark:text-sky-450 hover:underline font-black text-xs">Track timeline ➔</Link>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 flex flex-col justify-center text-center text-xs text-slate-400">
                  No orders registered yet. Carts are currently empty.
                </div>
              )}

              <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850">
                <span className="text-sky-700 dark:text-sky-450 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                  <Activity size={14} className="text-sky-700 dark:text-sky-450 animate-pulse" /> Wellness Advice of the Day
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-bold mt-3">
                  {healthTips[new Date().getDay() % healthTips.length].text}
                </p>
              </div>

            </div>

          </div>
        </section>
      )}

      {/* 5. GORGEOUS FEATURED MEDICINES CATALOG - SPACIOUS TRUEMEDS-STYLE CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-slate-200 dark:border-slate-800 pb-6 mb-12 gap-4">
          <div>
            <h3 className="font-extrabold text-3xl text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <Pill className="text-sky-700 dark:text-sky-400 animate-bounce" />
              Featured Medicines Catalog
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold mt-1.5 block">Authentic unexpired stocks inspected under warehouse guidelines.</p>
          </div>
          <Link to="/medicines" className="flex items-center gap-1 font-black text-xs text-sky-700 dark:text-sky-400 hover:underline group">
            Explore Complete Directory <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-88 w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800/80 animate-pulse p-5 space-y-4">
                <div className="h-40 bg-slate-100 dark:bg-slate-950 rounded-2xl" />
                <div className="h-4 bg-slate-100 dark:bg-slate-950 rounded w-2/3" />
                <div className="h-4 bg-slate-100 dark:bg-slate-950 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 max-w-xl mx-auto shadow-sm">
            <Activity size={56} className="text-slate-300 mx-auto mb-4" />
            <h3 className="font-extrabold text-xl text-slate-850 dark:text-white">Active Warehouse Catalog Clean</h3>
            <p className="text-sm text-slate-450 dark:text-slate-400 mt-2 leading-relaxed max-w-xs mx-auto">
              No stock batches satisfy active dates or positive quantity checks. Relaunch Admin panel to record fresh stock packages!
            </p>
          </div>
        ) : (
          /* TRUEMEDS-STYLE MEDICINES CARD GRID */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {medicines.slice(0, 8).map(med => {
              const isOutOfStock = Number(med.qty) <= 0;
              return (
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  key={med.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg hover:border-sky-500/20 transition-all duration-300 relative group"
                >
                  
                  {/* Heart Wishlist Trigger */}
                  <button
                    onClick={() => toggleWishlist(med.id)}
                    className="absolute top-4 right-4 p-2 rounded-full bg-slate-50 hover:bg-rose-50 dark:bg-slate-950 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 transition-colors duration-250 outline-none z-10 shadow-sm border border-slate-200 dark:border-slate-800"
                  >
                    <Heart size={15} />
                  </button>

                  <Link to={`/medicines/${med.id}`} className="block">
                    
                    {/* Illustration Card Box */}
                    <div className="h-36 w-full rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center mb-4 transition-colors group-hover:scale-[1.01] duration-300 relative overflow-hidden border border-slate-100 dark:border-slate-850">
                      <img 
                        src={getMedicineImage(med)} 
                        alt={med.pname} 
                        className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-300"
                        onError={(e) => { e.target.src = '/img/medicine_box.png' }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="inline-block text-[9px] bg-slate-100 dark:bg-slate-850 text-slate-550 dark:text-slate-455 px-2.5 py-0.5 rounded font-black uppercase tracking-wider">
                          {med.packing}
                        </span>
                        {isOutOfStock ? (
                          <span className="text-[9px] font-black text-rose-600 dark:text-rose-455 uppercase tracking-wider flex items-center gap-1 select-none">
                            <span className="h-2 w-2 rounded-full bg-rose-600" /> Out of Stock
                          </span>
                        ) : Number(med.qty) < 10 ? (
                          <span className="text-[9px] font-black text-rose-550 uppercase tracking-wider flex items-center gap-1 select-none">
                            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" /> Low Stock
                          </span>
                        ) : (
                          <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-450 uppercase tracking-wider flex items-center gap-1 select-none">
                            <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-455" /> In Stock
                          </span>
                        )}
                      </div>

                      <h4 className="font-extrabold text-sm sm:text-base text-slate-850 dark:text-white truncate">
                        {med.pname}
                      </h4>
                      {/* Generic Drug Formula Details */}
                      <p className="text-[10px] text-sky-700 dark:text-sky-400 italic font-bold">
                        Composition: {med.pname} IP 500mg
                      </p>
                      <p className="text-[10px] text-slate-450 dark:text-slate-550 font-bold">
                        Batch: {med.batchid} | Exp: {med.exp}
                      </p>
                    </div>
                  </Link>

                  {/* Card bottom price and buy */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                    <div>
                      <span className="block text-slate-400 text-[10px] line-through font-bold">&#8377; {(med.mrp * 1.15).toFixed(2)}</span>
                      <strong className="text-sky-700 dark:text-sky-450 font-black text-lg block mt-0.5">
                        &#8377; {parseFloat(med.mrp).toFixed(2)}
                      </strong>
                    </div>

                    {isOutOfStock ? (
                      <button
                        disabled
                        className="py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-850 text-slate-400 dark:text-slate-600 cursor-not-allowed font-extrabold text-xs transition-all outline-none border border-slate-200 dark:border-slate-800"
                      >
                        SOLD OUT
                      </button>
                    ) : (
                      <button
                        onClick={() => addToCart(med, 1)}
                        className="py-2 px-5 rounded-xl bg-orange-550 hover:bg-orange-600 text-white font-extrabold text-xs shadow-sm hover:shadow-md transition-all outline-none cursor-pointer flex items-center gap-1.5 hover:scale-105 active:scale-95"
                      >
                        <Plus size={14} /> ADD
                      </button>
                    )}
                  </div>

                </motion.div>
              );
            })}
          </div>
        )}

      </section>

      {/* 6. MODERN INTERACTIVE VALUE TILES */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-16 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          {valueProps.map((prop, idx) => (
            <div key={idx} className="flex gap-4 items-start">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 rounded-2xl flex-shrink-0">
                {prop.icon}
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-base text-slate-850 dark:text-white tracking-tight">{prop.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-relaxed">{prop.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. LIVE HEALTH INTERACTION TABS DESK */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        
        <div className="text-center max-w-md mx-auto mb-14">
          <h3 className="font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2">
            <HeartHandshake className="text-sky-700 dark:text-sky-450 animate-pulse" /> Health Tips Hub
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mt-1.5">Interactive checks to boost your family's daily vitality.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[24px] p-6 sm:p-10 shadow-sm flex flex-col md:flex-row gap-8 items-start">
          
          {/* Tab lists */}
          <div className="flex md:flex-col gap-2.5 w-full md:w-1/3 flex-row overflow-x-auto pb-4 md:pb-0">
            {healthTips.map((tip, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`text-left px-5 py-4 rounded-2xl text-xs font-black transition-all cursor-pointer border flex-shrink-0 w-full ${
                  activeTab === idx 
                    ? 'bg-sky-700 text-white shadow-md border-sky-700' 
                    : 'bg-slate-55 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 border-slate-200/50 dark:border-slate-800'
                }`}
              >
                <span className="block text-[10px] opacity-60 uppercase font-black tracking-widest">{tip.subtitle}</span>
                <span className="block mt-1 font-extrabold">{tip.title}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Panel */}
          <div className="flex-grow w-full md:w-2/3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <div className="bg-sky-50 dark:bg-sky-950/20 px-4.5 py-1.5 rounded-full inline-block border border-sky-100 dark:border-sky-900/50">
                  <span className="text-[10px] text-sky-700 dark:text-sky-400 font-black tracking-widest uppercase flex items-center gap-1.5">
                    <Check size={12} /> verified prescription tip
                  </span>
                </div>
                
                <h4 className="text-xl sm:text-2xl font-black text-slate-850 dark:text-white leading-tight">
                  {healthTips[activeTab].title}
                </h4>
                
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
                  {healthTips[activeTab].text}
                </p>

                <div className="pt-2">
                  <Link 
                    to="/medicines" 
                    className="inline-flex items-center gap-1.5 font-black text-xs text-sky-700 dark:text-sky-450 hover:underline group"
                  >
                    View Related Medicines <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </section>

    </div>
  );
};
