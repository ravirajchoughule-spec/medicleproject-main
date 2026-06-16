import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Eye, Trash2 } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import Swal from 'sweetalert2';

export const PurchaseList = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchPurchases = async () => {
    try {
      const response = await fetch('/api/purchases');
      const result = await response.json();
      if (result.success) {
        setPurchases(result.p || []);
      }
    } catch (err) {
      console.error('Failed to load purchases history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Delete Product Register Entry?',
      text: 'Are you sure you want to delete this product register entry? This will adjust related counts and is permanent.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete Entry'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/purchases/${id}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.success) {
          setPurchases(prev => prev.filter(p => p.id !== id));
          Swal.fire({
            title: 'Deleted!',
            text: 'Entry has been removed.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error deleting product register.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const headers = ['Product Name', 'Supplier / Party', 'Batch ID', 'Packing', 'Received Qty', 'MRP', 'Rate', 'Total Amt', 'Import Date', 'Actions'];
  const searchKeys = ['pname', 'party_name', 'batchid', 'packing', 'qty', 'mrp', 'rate', 'adddate'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading purchases history...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Received Purchases History</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <ShoppingCart size={20} style={{ color: 'hsl(var(--primary))' }} /> Received Item Records
        </h4>

        <DataTable
          headers={headers}
          data={purchases}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>{row.pname}</td>
              <td>
                <Link to={`/admin/supplier/orders/${row.party}`} style={{ textDecoration: 'none', color: 'hsl(var(--primary))', fontWeight: 600 }}>
                  {row.party_name}
                </Link>
              </td>
              <td>{row.batchid || row.batchId || 'N/A'}</td>
              <td style={{ fontWeight: 600 }}>{row.packing}</td>
              <td>{row.qty}</td>
              <td>&#8377; {Number(row.mrp).toFixed(2)}</td>
              <td>&#8377; {Number(row.rate).toFixed(2)}</td>
              <td style={{ fontWeight: 700 }}>&#8377; {Number(row.amt).toFixed(2)}</td>
              <td>{row.adddate}</td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link 
                    to={`/admin/purchase/invoice/${row.p_billid}`} 
                    className="btn btn-secondary btn-icon" 
                    title="View Invoice Print"
                    style={{ padding: '6px' }}
                  >
                    <Eye size={14} />
                  </Link>
                  <button 
                    className="btn btn-danger btn-icon" 
                    title="Delete Entry"
                    onClick={() => handleDelete(row.id)}
                    style={{ padding: '6px', backgroundColor: 'hsl(var(--danger))', color: '#fff' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
};
