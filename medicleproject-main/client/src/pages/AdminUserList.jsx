import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, Shield, X, Save } from 'lucide-react';
import Swal from 'sweetalert2';

export const AdminUserList = ({ currentUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [editingId, setEditingId] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin_users');
      const result = await response.json();
      if (result.success) {
        setUsers(result.users || []);
      }
    } catch (err) {
      console.error('Failed to fetch admin users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingId(user.id);
      setUsername(user.username);
      setPassword(''); // Don't show existing password
    } else {
      setEditingId(null);
      setUsername('');
      setPassword('');
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setUsername('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      Swal.fire('Error', 'Username is required', 'warning');
      return;
    }
    if (!editingId && !password.trim()) {
      Swal.fire('Error', 'Password is required for new users', 'warning');
      return;
    }

    setIsSubmitting(true);
    const url = editingId ? `/api/admin_users/${editingId}` : '/api/admin_users';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Success!',
          text: result.message,
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
        handleCloseModal();
        fetchUsers();
      } else {
        Swal.fire('Error', result.message, 'error');
      }
    } catch (err) {
      Swal.fire('Error', 'Failed to save administrator', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    Swal.fire({
      title: 'Are you sure?',
      text: `Do you really want to remove administrator "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--danger))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Delete'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`/api/admin_users/${id}`, { method: 'DELETE' });
          const resData = await response.json();
          if (resData.success) {
            Swal.fire('Deleted!', 'Administrator removed successfully.', 'success');
            fetchUsers();
          } else {
            Swal.fire('Error', resData.message, 'error');
          }
        } catch (err) {
          Swal.fire('Error', 'Failed to delete administrator', 'error');
        }
      }
    });
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={24} style={{ color: 'hsl(var(--primary))' }} />
            System Users
          </h2>
          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem', marginTop: '4px' }}>
            Manage administrative accounts and their access credentials.
          </p>
        </div>
        <button className="btn btn-primary btn-icon" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Administrator
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            Loading administrators...
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(0,0,0,0.02)', borderBottom: '1px solid hsl(var(--border))' }}>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: 600, width: '10%' }}>ID</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: 600, width: '40%' }}>Username</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: 600, width: '20%' }}>Role</th>
                  <th style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 600, width: '30%' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? users.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid hsl(var(--border))', transition: 'background-color 0.2s' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 700, color: 'hsl(var(--text-muted))' }}>#{user.id}</td>
                    <td style={{ padding: '16px 20px', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'hsl(var(--primary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        {user.username}
                        {currentUser?.id === user.id && (
                          <span style={{ fontSize: '0.7rem', backgroundColor: 'hsla(var(--primary), 0.1)', color: 'hsl(var(--primary))', padding: '2px 8px', borderRadius: '12px', fontWeight: 800 }}>YOU</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      {user.id === 1 ? (
                        <span style={{ color: 'hsl(var(--warning))', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Shield size={14} /> Master Admin
                        </span>
                      ) : (
                        <span style={{ color: 'hsl(var(--text-main))' }}>Administrator</span>
                      )}
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-secondary btn-icon" 
                          style={{ padding: '6px 12px' }}
                          onClick={() => handleOpenModal(user)}
                        >
                          <Edit2 size={16} /> Edit
                        </button>
                        
                        <button 
                          className="btn btn-danger btn-icon" 
                          style={{ 
                            padding: '6px 12px',
                            opacity: (user.id === 1 || currentUser?.id === user.id) ? 0.4 : 1,
                            cursor: (user.id === 1 || currentUser?.id === user.id) ? 'not-allowed' : 'pointer'
                          }}
                          disabled={user.id === 1 || currentUser?.id === user.id}
                          onClick={() => handleDelete(user.id, user.username)}
                          title={user.id === 1 ? "Master Admin cannot be deleted" : (currentUser?.id === user.id ? "Cannot delete yourself" : "")}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" style={{ padding: '30px', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
                      No administrators found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '450px', margin: '20px', position: 'relative', animation: 'zoomIn 0.2s ease-out' }}>
            <button 
              onClick={handleCloseModal}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}
            >
              <X size={20} />
            </button>
            
            <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '1.25rem', color: 'hsl(var(--primary))' }}>
              {editingId ? 'Edit Administrator' : 'Add New Administrator'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Username <span className="text-danger">*</span></label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  Password {editingId && <span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: 'hsl(var(--text-muted))' }}>(Leave blank to keep unchanged)</span>}
                  {!editingId && <span className="text-danger">*</span>}
                </label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required={!editingId}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal} style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ flex: 1 }}>
                  <Save size={18} style={{ marginRight: '6px' }} /> {isSubmitting ? 'Saving...' : 'Save User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
