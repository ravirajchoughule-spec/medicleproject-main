import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { Bell, ShieldAlert, ShoppingBag, CheckCircle, Clock, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUser } from '../components/UserContext';

export default function Notifications() {
  const { token } = useUser();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/user/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setNotifications(result.data || []);
      }
    } catch (err) {
      console.error('Failed to load live database notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token]);

  const handleMarkAllRead = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/user/notifications/read-all', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
        Swal.fire({
          icon: 'success',
          title: 'Marked as Read',
          text: 'All your alerts have been marked as read successfully.',
          timer: 1500,
          showConfirmButton: false
        });
      }
    } catch (err) {
      Swal.fire('Error', 'Failed to communicate with server.', 'error');
    }
  };

  const handleDeleteNotif = async (id) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/user/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete alert record:', err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="text-emerald-500 h-5 w-5" />;
      case 'warning':
        return <ShieldAlert className="text-rose-500 h-5 w-5" />;
      case 'order':
        return <ShoppingBag className="text-blue-500 h-5 w-5" />;
      default:
        return <Bell className="text-slate-400 dark:text-slate-350 h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mx-auto mb-4"></div>
        <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">Retrieving your notifications...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Bell className="text-emerald-500 h-8 w-8 animate-pulse" />
            System Notifications
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-bold text-sm">
            Keep track of shipping dispatch schedules, payment status transits, and order confirmations.
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={handleMarkAllRead}
              className="px-4 py-2 text-xs font-extrabold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow"
            >
              Mark all read
            </button>
          </div>
        )}
      </div>

      {/* Notifications list */}
      {notifications.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-16 text-center shadow-md">
          <div className="bg-emerald-50 dark:bg-emerald-950/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bell className="text-emerald-500 h-10 w-10" />
          </div>
          <h3 className="font-extrabold text-xl text-slate-900 dark:text-white mb-2">Your inbox is clean!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
            You do not have any unread delivery alerts, prescription approvals, or medicine order updates.
          </p>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-2 mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all cursor-pointer hover:-translate-y-0.5"
          >
            Explore Medicines Catalog <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif, index) => {
            const isRead = notif.is_read === 1;
            return (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={notif.id}
                className={`p-6 rounded-2xl border bg-white dark:bg-slate-900 shadow-sm flex items-start justify-between gap-4 transition-all hover:shadow-md ${
                  isRead 
                    ? 'border-slate-200 dark:border-slate-800' 
                    : 'border-emerald-500/30 dark:border-emerald-500/20 bg-gradient-to-r from-emerald-50/10 to-transparent dark:from-emerald-950/10'
                }`}
              >
                <div className="flex gap-4">
                  <div className={`p-3 rounded-xl flex-shrink-0 mt-0.5 ${
                    isRead ? 'bg-slate-50 dark:bg-slate-800' : 'bg-emerald-50 dark:bg-emerald-950/20'
                  }`}>
                    {getIcon(notif.type)}
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                      <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-150">
                        {notif.title}
                      </h3>
                      {!isRead && (
                        <span className="bg-emerald-500 h-2.5 w-2.5 rounded-full ring-4 ring-emerald-500/20 animate-pulse"></span>
                      )}
                    </div>
                    <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-bold">
                      {notif.message}
                    </p>
                    
                    <div className="flex items-center gap-1.5 mt-3 text-[10px] text-slate-400 dark:text-slate-500 font-bold">
                      <Clock size={12} />
                      {new Date(notif.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteNotif(notif.id)}
                  className="text-slate-400 hover:text-rose-500 p-2 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Delete Alert Log"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

    </div>
  );
}
