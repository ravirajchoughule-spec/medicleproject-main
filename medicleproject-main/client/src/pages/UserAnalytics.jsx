import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, DollarSign, ShoppingBag, PieChart as PieIcon } from 'lucide-react';
import { useUser } from '../components/UserContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function UserAnalytics() {
  const { token } = useUser();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/user/analytics', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();
        if (result.success) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to load user analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAnalytics();
    }
  }, [token]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] text-slate-500 dark:text-slate-400">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mr-3"></div>
        <span className="font-bold">Analyzing your health expenses...</span>
      </div>
    );
  }

  const summary = data?.summary || { total_orders: 0, total_spent: 0 };
  const monthly = data?.monthly || [];
  const categories = data?.categories || [];

  // Monthly Expenses Line Chart Data
  const lineChartData = {
    labels: monthly.map(m => m.month) || [],
    datasets: [
      {
        fill: true,
        label: 'Spending Amount (₹)',
        data: monthly.map(m => parseFloat(m.amount)) || [],
        borderColor: '#10b981', // emerald-500
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#059669',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#059669',
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { size: 13, weight: 'bold' },
        bodyFont: { size: 12 },
        padding: 12,
        borderRadius: 8,
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#64748b', font: { weight: 'bold' } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { weight: 'bold' } }
      }
    }
  };

  // Purchased medicines distribution doughnut
  const doughnutData = {
    labels: categories.map(c => c.pname.length > 15 ? c.pname.substring(0, 15) + '...' : c.pname) || [],
    datasets: [
      {
        label: 'Quantity Purchased',
        data: categories.map(c => c.qty) || [],
        backgroundColor: [
          '#10b981', // emerald-500
          '#3b82f6', // blue-500
          '#f59e0b', // amber-500
          '#ec4899', // pink-500
          '#8b5cf6', // purple-500
        ],
        borderWidth: 2,
        borderColor: 'transparent',
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#64748b',
          font: { weight: 'bold', size: 11 },
          padding: 15
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 12,
        borderRadius: 8,
      }
    },
    cutout: '65%'
  };

  // Monthly order volume bar chart
  const barChartData = {
    labels: monthly.map(m => m.month) || [],
    datasets: [
      {
        label: 'Purchase Vol (₹)',
        data: monthly.map(m => parseFloat(m.amount)) || [],
        backgroundColor: '#3b82f6', // blue-500
        borderRadius: 6,
      }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Page Title Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
          <BarChart3 className="text-emerald-500 h-8 w-8" />
          Customer Expenditure Analytics
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-bold text-sm">
          Monitor your medical spending history, categories, and monthly health statements.
        </p>
      </div>

      {/* KPI stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider block">Total Spent (Paid Orders)</span>
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white block mt-2">
              ₹{parseFloat(summary.total_spent).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-xl text-emerald-600 dark:text-emerald-400">
            <DollarSign className="h-6 w-6" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider block">Total Orders Placed</span>
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white block mt-2">
              {summary.total_orders} Orders
            </span>
          </div>
          <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-xl text-blue-600 dark:text-blue-400">
            <ShoppingBag className="h-6 w-6" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider block">Average Order Cost</span>
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white block mt-2">
              ₹{summary.total_orders > 0 ? (summary.total_spent / summary.total_orders).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0.00'}
            </span>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl text-amber-600 dark:text-amber-400">
            <TrendingUp className="h-6 w-6" />
          </div>
        </motion.div>
      </div>

      {/* Main Charts Area */}
      {monthly.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
          <ShoppingBag className="mx-auto text-slate-300 dark:text-slate-700 h-16 w-16 mb-4" />
          <h3 className="font-extrabold text-lg text-slate-800 dark:text-slate-200 mb-2">No Paid Orders Yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Once you place and successfully pay for your prescriptions or health products, visual expense analytics will populate here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Expenditure Trend Line Chart */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm lg:col-span-2">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <TrendingUp className="text-emerald-500 h-5 w-5" /> Spending Trend Over Time
            </h3>
            <div className="h-72">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </div>

          {/* Doughnut Category Split */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <PieIcon className="text-emerald-500 h-5 w-5" /> Top Ordered Medicines
            </h3>
            {categories.length > 0 ? (
              <div className="h-64 flex justify-center items-center">
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            ) : (
              <div className="h-64 flex flex-col justify-center items-center text-slate-400">
                <p className="text-xs font-bold">Category breakdown is not yet available.</p>
              </div>
            )}
          </div>

          {/* Monthly Volume Bar Chart */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm lg:col-span-3">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <BarChart3 className="text-blue-500 h-5 w-5" /> Order Value Distributions (₹)
            </h3>
            <div className="h-64">
              <Bar data={barChartData} options={lineChartOptions} />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
