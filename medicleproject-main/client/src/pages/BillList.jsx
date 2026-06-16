import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, Eye, Trash2 } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import Swal from 'sweetalert2';

export const BillList = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBills = async () => {
    try {
      const response = await fetch('/api/sales');
      const result = await response.json();
      if (result.success) {
        setBills(result.bill || []);
      }
    } catch (err) {
      console.error('Failed to load sales bills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Delete Bill Record?',
      text: 'Are you sure you want to delete this bill record? This action is permanent.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete Bill'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/sales/${id}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.success) {
          setBills(prev => prev.filter(b => b.id !== id));
          Swal.fire({
            title: 'Deleted!',
            text: 'Bill record has been removed.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error deleting bill record.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const headers = ['Invoice ID', 'Customer Name', 'Billing Date', 'Invoice Net Total', 'Actions'];
  const searchKeys = ['id', 'cname', 'pdate', 'ttl'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading billing history records...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Sales Invoice History</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <FileText size={20} style={{ color: 'hsl(var(--primary))' }} /> Sales Registers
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
              <td style={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
                &#8377; {Number(row.ttl).toFixed(2)}
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link 
                    to={`/admin/sale/invoice/${row.id}`} 
                    className="btn btn-secondary btn-icon" 
                    title="View Invoice Print"
                    style={{ padding: '6px' }}
                  >
                    <Eye size={14} />
                  </Link>
                  <button 
                    className="btn btn-danger btn-icon" 
                    title="Delete Bill"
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
