import React from 'react';
import { motion } from 'framer-motion';
import { Info, ShieldCheck, HeartPulse, Truck, UserCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutUs() {
  const values = [
    {
      icon: <ShieldCheck className="h-6 w-6 text-emerald-500" />,
      title: '100% Quality Assured',
      description: 'Every medicine, supplement, and test batch is strictly checked by licensed clinical experts for expiration records.'
    },
    {
      icon: <HeartPulse className="h-6 w-6 text-rose-500" />,
      title: 'Patient-First Focus',
      description: 'We prioritize customer care, dosage guides, and dynamic invoices over profit margins, ensuring fair medical prices.'
    },
    {
      icon: <Truck className="h-6 w-6 text-blue-500" />,
      title: 'Fast Doorstep Shipping',
      description: 'Physical stocks ordered by 12:00 PM are packed and shipped instantly via our local courier partner networks.'
    },
    {
      icon: <UserCheck className="h-6 w-6 text-amber-500" />,
      title: 'Licensed Pharmacists',
      description: 'Our pharmacy system employs full-time licensed drug experts and billing administrators for accurate dosage handling.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Hero Headline */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs px-3.5 py-1.5 rounded-full mb-4 uppercase tracking-widest border border-emerald-500/25"
        >
          <Info size={12} /> About Medicle Pharmacy
        </motion.div>
        
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
          Your Trusted Digital <span className="text-emerald-500">Health Partner</span>
        </h1>
        <p className="text-slate-550 dark:text-slate-400 mt-4 text-base font-bold leading-relaxed">
          Medicle is an integrated digital platform that provides verified medicines, healthcare products, and dynamic checkout billing directly to your devices.
        </p>
      </div>

      {/* Grid: Graphic / Story */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
        <div className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-850 dark:text-slate-100 tracking-tight">
            How Medicle Redefines Digital Care
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-semibold">
            Originally created as a centralized billing and stocks administrative panel, Medicle has expanded to include a premium, responsive customer interface. Our application integrates secure SHA-256 database authentication, dynamic shopping carts, and rapid UPI payments into a single ecosystem.
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-semibold">
            We work directly with certified global medical suppliers to manage warehouse batch levels. When a customer confirms a payment checkout, our database immediately decrements physical stock levels, ensuring zero inventory double-booking conflicts.
          </p>
          
          <div className="flex gap-4 pt-2">
            <Link
              to="/medicines"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-3 rounded-full shadow-md transition-all cursor-pointer"
            >
              Order Medicines Now
            </Link>
            <Link
              to="/support"
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-extrabold text-xs px-5 py-3 rounded-full transition-all"
            >
              Help &amp; Support
            </Link>
          </div>
        </div>

        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&h=400"
            alt="Pharmacy Staff"
            className="rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 object-cover w-full h-80"
          />
          <div className="absolute -bottom-6 -left-6 bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl hidden sm:block max-w-[200px]">
            <span className="block text-emerald-400 text-2xl font-black">100%</span>
            <span className="block text-[10px] text-slate-400 font-extrabold uppercase mt-1">Verified Drug Quality</span>
          </div>
        </div>
      </div>

      {/* Corporate Values */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center mb-12 tracking-tight">Our Core Values</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((v, i) => (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={i}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center"
            >
              <div className="mx-auto w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-4">
                {v.icon}
              </div>
              <h3 className="font-extrabold text-sm text-slate-850 dark:text-slate-200 mb-2">{v.title}</h3>
              <p className="text-slate-550 dark:text-slate-400 text-xs leading-relaxed font-semibold">{v.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
