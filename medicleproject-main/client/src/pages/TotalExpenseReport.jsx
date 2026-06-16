import React, { useState, useEffect } from 'react';
import { ClipboardList, Wallet, Calendar } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DataTable } from '../components/DataTable';

export const TotalExpenseReport = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReport = async () => {
    setLoading(true);
      try {
        let url = '/api/reports/expenses';
        if (startDate && endDate) {
          url += `?start=${startDate}&end=${endDate}`;
        }
        const response = await fetch(url);
        const result = await response.json();
        if (result.success) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to load expense report:', err);
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading purchases expense report...</div>;
  }

  const list = data?.list || [];
  const currentMonthExpenses = data?.curExp || 0;
  const lastMonthExpenses = data?.lastexp || 0;

  const headers = ['Product Name', 'Supplier / Party', 'Batch ID', 'Packing', 'Received Qty', 'Rate', 'Total Amt', 'Import Date'];
  const searchKeys = ['pname', 'vendor', 'batchid', 'packing', 'qty', 'rate', 'amt', 'adddate'];

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Monthly Purchases Expenditures</h2>
      </div>

      <div className="card" style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label className="form-label">From Date</label>
          <input 
            type="date" 
            className="form-input" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
          />
        </div>
        <div style={{ flex: 1 }}>
          <label className="form-label">To Date</label>
          <input 
            type="date" 
            className="form-input" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)} 
          />
        </div>
        <div>
          <button className="btn btn-primary" onClick={fetchReport} style={{ padding: '10px 24px' }}>
            Filter Report
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard 
          icon={Wallet} 
          value={`\u20B9 ${currentMonthExpenses.toFixed(2)}`} 
          label="Current Month Expenses" 
          color="danger" 
        />
        <StatCard 
          icon={Calendar} 
          value={`\u20B9 ${lastMonthExpenses.toFixed(2)}`} 
          label="Last Month Expenses" 
          color="blue" 
        />
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <ClipboardList size={20} style={{ color: 'hsl(var(--primary))' }} /> Purchases Expenditure (Current Month)
        </h4>

        <DataTable
          headers={headers}
          data={list}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>{row.pname}</td>
              <td style={{ fontWeight: 600 }}>{row.vendor}</td>
              <td>{row.batchid || row.batchId || 'N/A'}</td>
              <td>{row.packing}</td>
              <td>{row.qty}</td>
              <td>&#8377; {Number(row.rate).toFixed(2)}</td>
              <td style={{ fontWeight: 800, color: 'hsl(var(--danger))' }}>
                &#8377; {Number(row.amt).toFixed(2)}
              </td>
              <td>{row.adddate}</td>
            </tr>
          )}
        />
      </div>
    </div>
  );
};
