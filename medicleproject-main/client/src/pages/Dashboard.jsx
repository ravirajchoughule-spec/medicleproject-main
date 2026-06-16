import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, 
  Truck, 
  FileText, 
  Activity, 
  TrendingUp, 
  PlusCircle, 
  UserPlus, 
  ShoppingCart, 
  CalendarRange, 
  Clock, 
  AlertCircle,
  FileBarChart,
  ClipboardList,
  CreditCard
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/dashboard');
        const result = await response.json();
        if (result.success) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading dashboard metrics...</div>;
  }

  // Fallback structures if database fields are blank
  const stats = {
    customers: data?.ttl?.ttlcount || 0,
    suppliers: data?.ttp?.ttlparty || 0,
    invoices: data?.ttl_bill?.ttl_b || 0,
    medicines: data?.ttl_med?.ttl_m || 0,
    salesToday: data?.ttl_sell || 0,
    expenseToday: data?.ttl_exp || 0,
    oosCount: data?.ttl_out?.ttlo || 0,
    expiredCount: data?.ttlexp?.ttle || 0
  };

  // Chart configuration
  const chartLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartDataValues = [12, 19, 15, 25, 22, 30, 45, 35, 52, 48, 60, 68];

  const chartData = {
    labels: chartLabels,
    datasets: [{
      label: "Monthly Sales Value (x1000 \u20B9)",
      fill: true,
      data: chartDataValues,
      borderColor: "rgb(26, 188, 156)",
      backgroundColor: "rgba(26, 188, 156, 0.12)",
      tension: 0.4,
      pointBackgroundColor: "rgb(26, 188, 156)",
      pointBorderColor: "#fff",
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: "#7f8c8d",
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            weight: 600
          }
        }
      },
      y: {
        grid: {
          color: "#f1f2f6"
        },
        ticks: {
          color: "#7f8c8d",
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            weight: 600
          }
        }
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Dashboard</h2>
        <span className="badge success" style={{ padding: '8px 16px', fontSize: '0.82rem' }}>
          <Clock size={14} style={{ verticalAlign: 'middle' }} /> &nbsp; Live Management System
        </span>
      </div>

      {/* Numerical Stats Grid */}
      <div className="stats-grid">
        <StatCard icon={Users} value={stats.customers} label="Total Customers" color="emerald" />
        <StatCard icon={Truck} value={stats.suppliers} label="Suppliers / Parties" color="blue" />
        <StatCard icon={FileText} value={stats.invoices} label="Total Invoices" color="warning" />
        <StatCard icon={Activity} value={stats.medicines} label="Active Medicines" color="emerald" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {/* Today's Transactions Panel */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h4 className="card-title text-primary">
            <TrendingUp size={20} style={{ color: 'hsl(var(--primary))' }} /> Today's Transactions
          </h4>
          <div className="table-responsive" style={{ border: 'none', boxShadow: 'none' }}>
            <table className="table" style={{ border: 'none' }}>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 700, paddingLeft: 0 }}>Total Sales Cashflows</td>
                  <td style={{ textAlign: 'right', fontWeight: 800, color: 'hsl(var(--success))', fontSize: '1.1rem' }}>
                    &#8377; {stats.salesToday.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700, paddingLeft: 0 }}>Total Purchases (Expenses)</td>
                  <td style={{ textAlign: 'right', fontWeight: 800, color: 'hsl(var(--danger))', fontSize: '1.1rem' }}>
                    &#8377; {stats.expenseToday.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Inventory Stock Warning Panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Link to="/admin/purchase/stocks?filter=oos" style={{ textDecoration: 'none' }}>
            <div className="stat-card" style={{ border: '1px solid hsla(var(--danger), 0.25)', flexGrow: 1 }}>
              <div className="stat-icon danger" style={{ background: 'hsla(var(--danger), 0.08)', color: 'hsl(var(--danger))' }}>
                <AlertCircle size={24} />
              </div>
              <div className="stat-info">
                <span className="stat-value" style={{ color: 'hsl(var(--danger))' }}>{stats.oosCount}</span>
                <span className="stat-label" style={{ color: 'hsl(var(--danger))' }}>Out of Stock Products</span>
              </div>
            </div>
          </Link>

          <Link to="/admin/purchase/stocks?filter=exp" style={{ textDecoration: 'none' }}>
            <div className="stat-card" style={{ border: '1px solid hsla(var(--warning), 0.25)', flexGrow: 1 }}>
              <div className="stat-icon warning" style={{ background: 'hsla(var(--warning), 0.08)', color: 'hsl(var(--warning))' }}>
                <AlertCircle size={24} />
              </div>
              <div className="stat-info">
                <span className="stat-value" style={{ color: 'hsl(var(--warning))' }}>{stats.expiredCount}</span>
                <span className="stat-label" style={{ color: 'hsl(var(--warning))' }}>Expired Medicines</span>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', color: 'hsl(var(--text-main))' }}>
        Quick Administrative Operations
      </h3>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        <Link to="/admin/sale/billing" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <PlusCircle size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>New Invoice</span>
          </div>
        </Link>

        <Link to="/admin/customer/add" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <UserPlus size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Add Customer</span>
          </div>
        </Link>

        <Link to="/admin/purchase/add" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <ShoppingCart size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>New Purchase</span>
          </div>
        </Link>

        <Link to="/admin/supplier/add" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <Truck size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Add Supplier</span>
          </div>
        </Link>

        <Link to="/admin/expense/sales" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <FileBarChart size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Sales Reports</span>
          </div>
        </Link>

        <Link to="/admin/purchase/list" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <ClipboardList size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Purchase Records</span>
          </div>
        </Link>

        <Link to="/admin/expense/credits" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quick-op-card">
            <CreditCard size={32} style={{ color: 'hsl(var(--primary))' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Manage Credits</span>
          </div>
        </Link>
      </div>

      {/* visual Trend chart */}
      <div className="card" style={{ padding: '24px' }}>
        <h4 className="card-title text-primary">
          <FileText size={20} style={{ color: 'hsl(var(--primary))' }} /> Visual Sales Trend Analytics
        </h4>
        <div style={{ height: '320px', width: '100%', position: 'relative' }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};
