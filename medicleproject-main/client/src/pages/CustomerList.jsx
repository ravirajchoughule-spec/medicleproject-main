import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Trash2, Edit3, X, Save } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';

export const CustomerList = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [editForm, setEditForm] = useState({ cname: '', cemail: '', ccontact: '', cadd: '' });

  const navigate = useNavigate();

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers');
      const result = await response.json();
      if (result.success) {
        setCustomers(result.clist || []);
      }
    } catch (err) {
      console.error('Failed to load customers list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (cid) => {
    Swal.fire({
      title: 'Delete Customer Profile?',
      text: 'This action is permanent and cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete Profile'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/customers/${cid}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.success) {
          setCustomers(prev => prev.filter(c => c.cid !== cid));
          Swal.fire({
            title: 'Deleted!',
            text: 'Customer profile has been removed.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error deleting customer.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const startEdit = (c) => {
    setEditingCustomer(c);
    setEditForm({
      cname: c.cname || '',
      cemail: c.cemail || '',
      ccontact: c.ccontact || '',
      cadd: c.cadd || ''
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    
    Swal.fire({
      title: 'Save Changes?',
      text: 'Do you want to update this customer profile?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Save'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/customers/${editingCustomer.cid}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(editForm),
        });
        const result = await response.json();

        if (result.success) {
          setCustomers(prev => prev.map(c => c.cid === editingCustomer.cid ? { ...c, ...editForm } : c));
          setEditingCustomer(null);
          Swal.fire({
            title: 'Saved!',
            text: 'Customer profile has been updated.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error updating customer.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const headers = ['Name', 'Email', 'Contact Number', 'Address', 'Actions'];
  const searchKeys = ['cname', 'cemail', 'ccontact', 'cadd'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading customer registries...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">All Registered Customers</h2>
        <button className="btn btn-primary" onClick={() => navigate('/admin/customer/add')}>
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <Users size={20} style={{ color: 'hsl(var(--primary))' }} /> Customer Directory
        </h4>

        <DataTable
          headers={headers}
          data={customers}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.cid}>
              <td style={{ fontWeight: 700 }}>{row.cname}</td>
              <td>{row.cemail}</td>
              <td>{row.ccontact}</td>
              <td style={{ maxWidth: '300px', whiteSpace: 'normal' }}>{row.cadd || '—'}</td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn btn-secondary btn-icon" 
                    title="Edit Customer Profile"
                    onClick={() => startEdit(row)}
                    style={{ padding: '6px' }}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button 
                    className="btn btn-danger btn-icon" 
                    title="Delete Customer Profile"
                    onClick={() => handleDelete(row.cid)}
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

      {/* Editing Customer Modal Overlay */}
      {editingCustomer && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="card" style={{
            maxWidth: '500px',
            width: '100%',
            marginBottom: 0,
            boxShadow: 'var(--shadow-lg)',
            position: 'relative'
          }}>
            <button 
              onClick={() => setEditingCustomer(null)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                color: 'hsl(var(--text-muted))'
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>
              Edit Customer Profile
            </h3>

            <form onSubmit={handleSaveEdit}>
              <FormInput
                label="Customer Name"
                name="cname"
                value={editForm.cname}
                onChange={handleEditChange}
                required
              />

              <FormInput
                label="Customer Email"
                type="email"
                name="cemail"
                value={editForm.cemail}
                onChange={handleEditChange}
                required
              />

              <FormInput
                label="Customer Contact Number"
                type="number"
                name="ccontact"
                value={editForm.ccontact}
                onChange={handleEditChange}
                required
              />

              <FormInput
                label="Customer Address"
                name="cadd"
                value={editForm.cadd}
                onChange={handleEditChange}
                textarea
              />

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  onClick={() => setEditingCustomer(null)} 
                  className="btn btn-secondary"
                  style={{ flexGrow: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ flexGrow: 1 }}
                >
                  <Save size={18} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
