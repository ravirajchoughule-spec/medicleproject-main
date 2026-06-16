import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Trash2, ShieldAlert } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import { AlertBadge } from '../components/AlertBadge';
import Swal from 'sweetalert2';

export const StocksList = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  const fetchStocks = async () => {
    try {
      const response = await fetch('/api/stocks');
      const result = await response.json();
      if (result.success) {
        let list = result.p || [];
        
        // Handle filter queries driven from dashboard warnings
        const params = new URLSearchParams(location.search);
        const filter = params.get('filter');
        
        if (filter === 'oos') {
          list = list.filter(item => Number(item.qty) === 0);
        } else if (filter === 'exp') {
          list = list.filter(item => Number(item.isExpired) === 1);
        }
        
        setStocks(list);
      }
    } catch (err) {
      console.error('Failed to load inventory stock list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
  }, [location.search]);

  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Delete Stock Record?',
      text: 'Are you sure you want to delete this stock record? This will adjust active inventory levels and is permanent.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete Stock'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/stocks/${id}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.success) {
          setStocks(prev => prev.filter(s => s.id !== id));
          Swal.fire({
            title: 'Deleted!',
            text: 'Stock item has been removed.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error deleting stock item.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const getExpiryIndicator = (item) => {
    if (Number(item.isExpired) === 1) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span className="dot danger" style={{ animation: 'none' }} />
          <AlertBadge status="expired" />
        </span>
      );
    }

    // Check if within 30 days
    const expDate = new Date(item.exp).getTime();
    const currentDate = new Date().getTime();
    const daysRemaining = Math.floor((expDate - currentDate) / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 30) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span className="blink-dot" />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--warning))' }}>EXPIRING SOON</span>
        </span>
      );
    }

    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <span className="dot success" />
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--success))' }}>STABLE</span>
      </span>
    );
  };

  const headers = ['Medicine Name', 'Supplier / Party', 'Batch ID', 'Packing', 'Stock Qty', 'MRP', 'Rate', 'Total Amt', 'Added Date', 'Expiry / Status', 'Actions'];
  const searchKeys = ['pname', 'party_name', 'batchid', 'packing', 'qty', 'mrp', 'rate', 'exp'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading inventory stocks list...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Available Stocks &amp; Inventory</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <ClipboardList size={20} style={{ color: 'hsl(var(--primary))' }} /> Stocks Directory
        </h4>

        {location.search.includes('filter=oos') && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: 'hsla(var(--danger), 0.1)',
            color: 'hsl(var(--danger))',
            fontWeight: 700,
            fontSize: '0.88rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={16} /> Viewing Critical Out of Stock Alerts
          </div>
        )}

        {location.search.includes('filter=exp') && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: 'hsla(var(--warning), 0.1)',
            color: 'hsl(var(--warning))',
            fontWeight: 700,
            fontSize: '0.88rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={16} /> Viewing Expired Stock Alerts
          </div>
        )}

        <DataTable
          headers={headers}
          data={stocks}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>{row.pname}</td>
              <td>
                <Link to={`/admin/supplier/orders/${row.party}`} style={{ textDecoration: 'none', color: 'hsl(var(--primary))', fontWeight: 600 }}>
                  {row.party_name}
                </Link>
              </td>
              <td>{row.batchid}</td>
              <td style={{ fontWeight: 600 }}>{row.packing}</td>
              <td style={{ fontWeight: 800, color: Number(row.qty) === 0 ? 'hsl(var(--danger))' : 'inherit' }}>
                {row.qty}
              </td>
              <td>&#8377; {Number(row.mrp).toFixed(2)}</td>
              <td>&#8377; {Number(row.rate).toFixed(2)}</td>
              <td style={{ fontWeight: 700 }}>&#8377; {Number(row.amt).toFixed(2)}</td>
              <td>{row.adddate}</td>
              <td style={{ minWidth: '150px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontWeight: 600 }}>{row.exp}</span>
                  {getExpiryIndicator(row)}
                </div>
              </td>
              <td>
                <button 
                  className="btn btn-danger btn-icon" 
                  title="Delete Stock Record"
                  onClick={() => handleDelete(row.id)}
                  style={{ padding: '6px', backgroundColor: 'hsl(var(--danger))', color: '#fff' }}
                >
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
};
