import React, { useState, useEffect } from 'react';
import { FileBarChart, Wallet, Calendar } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DataTable } from '../components/DataTable';

export const TotalSalesReport = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch('/api/reports/sales');
        const result = await response.json();
        if (result.success) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to load sales report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading sales analytics report...</div>;
  }

  const bills = data?.bill || [];
  const currentMonthSales = data?.curExp || 0;
  const lastMonthSales = data?.lastexp || 0;

  const headers = ['Invoice ID', 'Customer Name', 'Billing Date', 'Subtotal', 'Tax (GST)', 'Discount', 'Invoice Net Total'];
  const searchKeys = ['id', 'cname', 'pdate', 'exp'];

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Monthly Sales Cashflows</h2>
      </div>

      <div className="stats-grid">
        <StatCard 
          icon={Wallet} 
          value={`\u20B9 ${currentMonthSales.toFixed(2)}`} 
          label="Current Month Sales" 
          color="emerald" 
        />
        <StatCard 
          icon={Calendar} 
          value={`\u20B9 ${lastMonthSales.toFixed(2)}`} 
          label="Last Month Sales" 
          color="blue" 
        />
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <FileBarChart size={20} style={{ color: 'hsl(var(--primary))' }} /> Sales Cashflows List (Current Month)
        </h4>

        <DataTable
          headers={headers}
          data={bills}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>#INV-{row.id}</td>
              <td style={{ fontWeight: 600 }}>{row.cname}</td>
              <td>{row.pdate}</td>
              <td>&#8377; {Number(row.ttl || 0).toFixed(2)}</td>
              <td>{row.gst}%</td>
              <td>{row.disc}%</td>
              <td style={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
                &#8377; {Number(row.exp || 0).toFixed(2)}
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
};
