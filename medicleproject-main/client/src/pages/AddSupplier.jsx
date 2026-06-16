import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, ArrowLeft } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';

export const AddSupplier = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    Swal.fire({
      title: 'Register Supplier?',
      text: 'Are you sure you want to add this supplier to your database?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Add Supplier'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setLoading(true);
      setMessage('');

      try {
        const response = await fetch('/api/parties', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name, email, contact, website }),
        });

        const result = await response.json();
        if (result.success) {
          Swal.fire({
            title: 'Registered!',
            text: 'Supplier has been registered successfully.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          }).then(() => {
            navigate('/admin/supplier/list');
          });
        } else {
          setMessage(result.message || 'Failed to save supplier.');
          Swal.fire('Error', result.message || 'Failed to save supplier.', 'error');
        }
      } catch (err) {
        setMessage('Failed to connect to the server.');
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header">
        <button 
          onClick={() => navigate('/admin/supplier/list')} 
          className="btn btn-secondary"
          style={{ padding: '8px 14px' }}
        >
          <ArrowLeft size={16} /> Back to List
        </button>
        <h2 className="page-title">Add Supplier</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <Truck size={20} style={{ color: 'hsl(var(--primary))' }} /> Register Vendor / Supplier
        </h4>

        {message && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: 'hsla(var(--danger), 0.1)',
            color: 'hsl(var(--danger))',
            fontWeight: 600,
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <FormInput
            label="Supplier / Party Name"
            type="text"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Enter supplier name"
          />

          <FormInput
            label="Supplier Email Address"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="e.g. vendor@business.com"
          />

          <FormInput
            label="Supplier Contact Phone"
            type="text"
            name="contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
            placeholder="e.g. +91 9876543210"
          />

          <FormInput
            label="Supplier Website URL"
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="e.g. www.vendordomain.com (optional)"
          />

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '12px' }}
          >
            {loading ? 'Saving...' : 'Register Supplier'}
          </button>
        </form>
      </div>
    </div>
  );
};
