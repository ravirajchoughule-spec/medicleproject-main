import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, Plus, Trash2, Edit3, X, Save, Eye } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import { FormInput } from '../components/FormInput';
import { AlertBadge } from '../components/AlertBadge';
import Swal from 'sweetalert2';

export const SupplierList = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', contact: '', website: '', contract_status: 'active' });

  const navigate = useNavigate();

  const fetchSuppliers = async () => {
    try {
      const response = await fetch('/api/parties');
      const result = await response.json();
      if (result.success) {
        setSuppliers(result.data || []);
      }
    } catch (err) {
      console.error('Failed to load supplier directories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Delete Supplier Record?',
      text: 'Are you sure you want to delete this supplier record? This might orphan related purchase lists.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete Supplier'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/parties/${id}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.success) {
          setSuppliers(prev => prev.filter(s => s.id !== id));
          Swal.fire({
            title: 'Deleted!',
            text: 'Supplier record has been removed.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error deleting supplier.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const startEdit = (s) => {
    setEditingSupplier(s);
    setEditForm({
      name: s.name || '',
      email: s.email || '',
      contact: s.contact || '',
      website: s.website || '',
      contract_status: s.contract_status || 'active'
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    
    Swal.fire({
      title: 'Save Profile Updates?',
      text: 'Do you want to update this supplier profile details?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Save Changes'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`/api/parties/${editingSupplier.id}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(editForm),
        });
        const result = await response.json();

        if (result.success) {
          setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? { ...s, ...editForm } : s));
          setEditingSupplier(null);
          Swal.fire({
            title: 'Saved!',
            text: 'Supplier profile has been updated.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          Swal.fire('Error', result.message || 'Error updating supplier profile.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const headers = ['Name', 'Email', 'Contact Phone', 'Website', 'Purchases', 'Contract Status', 'Actions'];
  const searchKeys = ['name', 'email', 'contact', 'website', 'contract_status'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading supplier directories...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Registered Suppliers &amp; Parties</h2>
        <button className="btn btn-primary" onClick={() => navigate('/admin/supplier/add')}>
          <Plus size={18} /> Add Supplier
        </button>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <Truck size={20} style={{ color: 'hsl(var(--primary))' }} /> Supplier Registry
        </h4>

        <DataTable
          headers={headers}
          data={suppliers}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>{row.name}</td>
              <td>{row.email}</td>
              <td>{row.contact}</td>
              <td>{row.website ? <a href={`http://${row.website}`} target="_blank" rel="noreferrer" style={{ color: 'hsl(var(--primary))' }}>{row.website}</a> : '—'}</td>
              <td style={{ fontWeight: 700 }}>{row.ttl_purchases || 0}</td>
              <td>
                <AlertBadge status={row.contract_status} />
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link 
                    to={`/admin/supplier/orders/${row.id}`} 
                    className="btn btn-secondary btn-icon" 
                    title="View Vendor Bills"
                    style={{ padding: '6px' }}
                  >
                    <Eye size={14} />
                  </Link>
                  <button 
                    className="btn btn-secondary btn-icon" 
                    title="Edit Supplier"
                    onClick={() => startEdit(row)}
                    style={{ padding: '6px' }}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button 
                    className="btn btn-danger btn-icon" 
                    title="Delete Supplier Record"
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

      {/* Editing Supplier Modal Overlay */}
      {editingSupplier && (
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
              onClick={() => setEditingSupplier(null)}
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
              Edit Supplier Profile
            </h3>

            <form onSubmit={handleSaveEdit}>
              <FormInput
                label="Supplier / Party Name"
                name="name"
                value={editForm.name}
                onChange={handleEditChange}
                required
              />

              <FormInput
                label="Supplier Email Address"
                type="email"
                name="email"
                value={editForm.email}
                onChange={handleEditChange}
                required
              />

              <FormInput
                label="Supplier Contact Phone"
                name="contact"
                value={editForm.contact}
                onChange={handleEditChange}
                required
              />

              <FormInput
                label="Supplier Website URL"
                name="website"
                value={editForm.website}
                onChange={handleEditChange}
              />

              <div className="form-group">
                <label className="form-label">Contract Status</label>
                <select
                  name="contract_status"
                  value={editForm.contract_status}
                  onChange={handleEditChange}
                  className="form-input"
                >
                  <option value="active">Active</option>
                  <option value="expire">Expired / Inactive</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  onClick={() => setEditingSupplier(null)} 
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
                  <Save size={18} /> Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
