import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Eye, Trash2 } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import Swal from 'sweetalert2';

export const VendorPurchases = () => {
  const { id } = useParams();
  const [data, setData] = useState([]);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchVendorOrders = async () => {
    try {
      const response = await fetch(`/api/parties/orders/${id}`);
      const result = await response.json();
      if (result.success) {
        setData(result.data || []);
        setVendor(result.v);
      }
    } catch (err) {
      console.error('Failed to load supplier order statement:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorOrders();
  }, [id]);

  const handleDelete = async (bid) => {
    Swal.fire({
      title: 'Delete Purchase Invoice?',
      text: 'Are you sure you want to delete this purchase invoice record? This is permanent.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete Invoice'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/purchases/bill/${bid}/${id}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.success) {
          setData(prev => prev.filter(item => item.id !== bid));
          Swal.fire({
            title: 'Deleted!',
            text: 'Invoice record has been removed.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error deleting invoice.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const headers = ['Purchase Invoice ID', 'Transaction Date', 'Gross Sum', 'GST (%)', 'Discount (%)', 'Net Total Paid', 'Actions'];
  const searchKeys = ['id', 'idate', 'total', 'gst', 'discount', 'net_ttl'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading supplier statements...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button 
          onClick={() => navigate('/admin/supplier/list')} 
          className="btn btn-secondary"
          style={{ padding: '8px 14px' }}
        >
          <ArrowLeft size={16} /> Back to Suppliers
        </button>
        <h2 className="page-title">Supplier Purchases: {vendor?.name || 'Partner'}</h2>
      </div>

      {/* Supplier Profile card detail */}
      <div className="card" style={{ padding: '20px 28px', backgroundColor: 'rgba(0,0,0,0.02)', borderStyle: 'dashed' }}>
        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Supplier Website</span>
            <p style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '2px' }}>{vendor?.website || '—'}</p>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Supplier Email</span>
            <p style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '2px' }}>{vendor?.email}</p>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Active Contracts</span>
            <p style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '2px', textTransform: 'capitalize' }}>{vendor?.contract_status}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <ShoppingCart size={20} style={{ color: 'hsl(var(--primary))' }} /> Received Purchase Bills Statement
        </h4>

        <DataTable
          headers={headers}
          data={data}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>#PBILL-{row.id}</td>
              <td>{row.idate}</td>
              <td>&#8377; {Number(row.total).toFixed(2)}</td>
              <td>{row.gst}%</td>
              <td>{row.discount}%</td>
              <td style={{ fontWeight: 800, color: 'hsl(var(--danger))' }}>
                &#8377; {Number(row.net_ttl).toFixed(2)}
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link 
                    to={`/admin/purchase/invoice/${row.id}`} 
                    className="btn btn-secondary btn-icon" 
                    title="View Receipt Invoice"
                    style={{ padding: '6px' }}
                  >
                    <Eye size={14} /> Receipt
                  </Link>
                  <button 
                    className="btn btn-danger btn-icon" 
                    title="Delete Receipt"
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
