import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import { HelpCircle, ChevronDown, ChevronUp, Search, PhoneCall, Mail, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HelpSupport() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(null);

  const faqs = [
    {
      question: 'How do I place an order for medicines?',
      answer: 'Browse our Medicines catalog, add items to your cart, set your delivery address in Checkout, and select UPI to view a mockup QR code. Upon confirming, physical warehouse levels are immediately decremented.'
    },
    {
      question: 'How does stock levels subtraction work?',
      answer: 'When you place an order, our database decrements the physical stock levels inside the "stocks" table using "greatest(0, qty - quantity)". This prevents double-booking and ensures stock accuracy.'
    },
    {
      question: 'Can I cancel an order and get refunds?',
      answer: 'Yes! If your order is still "Pending" or "Confirmed", click the "Cancel Order" button in your Order History. This will cancel the order, transition the payment status to "Refunded", and return the items back to active inventory stocks.'
    },
    {
      question: 'How do I track my active delivery dispatch?',
      answer: 'Visit the "My Orders" tab and select "Track Order". This displays an active step progress timeline (Order Placed ➔ Confirmed ➔ Packed ➔ Shipped ➔ Out for Delivery ➔ Delivered) mapped to database states.'
    },
    {
      question: 'Where do I scan or copy the UPI ID?',
      answer: 'During UPI QR Checkout, scan the code or click the copy button to copy the hot address "7038265056@axl" to your clipboard, and paste it into any UPI application.'
    }
  ];

  const filteredFaqs = faqs.filter(
    faq => faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
           faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-3">
          <HelpCircle className="text-emerald-500 h-8 w-8" />
          Help &amp; Customer Support
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2.5 font-bold text-sm">
          Find rapid answers to standard checkout questions, stock rules, order tracking, and payment processing.
        </p>

        {/* Search Bar */}
        <div className="relative mt-6 max-w-md mx-auto">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
        </div>
      </div>

      {/* Grid: Help channels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <Link
          to="/contact"
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center hover:-translate-y-0.5 transition-all"
        >
          <PhoneCall className="mx-auto text-emerald-500 h-6 w-6 mb-3" />
          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 mb-1">UPI Hotline Support</h4>
          <p className="text-[10px] text-slate-450 dark:text-slate-400">Scan &amp; copy UPI queries.</p>
        </Link>

        <Link
          to="/contact"
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center hover:-translate-y-0.5 transition-all"
        >
          <MessageSquare className="mx-auto text-blue-500 h-6 w-6 mb-3" />
          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 mb-1">Create Support Ticket</h4>
          <p className="text-[10px] text-slate-450 dark:text-slate-400">Response within 24 hours.</p>
        </Link>

        <Link
          to="/orders"
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center hover:-translate-y-0.5 transition-all"
        >
          <Mail className="mx-auto text-amber-500 h-6 w-6 mb-3" />
          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 mb-1">Order Returns Log</h4>
          <p className="text-[10px] text-slate-450 dark:text-slate-400">Track and cancel orders.</p>
        </Link>
      </div>

      {/* Accordion FAQ Area */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6 sm:p-8">
        <h3 className="font-extrabold text-base text-slate-850 dark:text-slate-100 mb-6">Frequently Asked Questions</h3>
        
        {filteredFaqs.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No results match your search term.</p>
        ) : (
          <div className="space-y-4">
            {filteredFaqs.map((faq, index) => {
              const isOpen = activeIndex === index;
              return (
                <div key={index} className="border-b border-slate-100 dark:border-slate-800 last:border-b-0 pb-4 last:pb-0">
                  <button
                    onClick={() => toggleAccordion(index)}
                    className="w-full flex items-center justify-between text-left font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 hover:text-emerald-500 dark:hover:text-emerald-400 py-2 cursor-pointer transition-colors"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-2"
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
