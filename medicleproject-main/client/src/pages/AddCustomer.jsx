import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';

export const AddCustomer = () => {
  const [cname, setCname] = useState('');
  const [cemail, setCemail] = useState('');
  const [ccontact, setCcontact] = useState('');
  const [cadd, setCadd] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    Swal.fire({
      title: 'Add New Customer?',
      text: 'Are you sure you want to register this customer?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Register'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setLoading(true);
      setMessage('');

      try {
        const response = await fetch('/api/customers', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ cname, cemail, ccontact, cadd }),
        });

        const result = await response.json();
        if (result.success) {
          Swal.fire({
            title: 'Registered!',
            text: 'Customer has been registered successfully.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          }).then(() => {
            navigate('/admin/customer/list');
          });
        } else {
          setMessage(result.message || 'Failed to save customer.');
          Swal.fire('Error', result.message || 'Failed to save customer.', 'error');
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
          onClick={() => navigate('/admin/customer/list')} 
          className="btn btn-secondary"
          style={{ padding: '8px 14px' }}
        >
          <ArrowLeft size={16} /> Back to List
        </button>
        <h2 className="page-title">Add Customer</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <UserPlus size={20} style={{ color: 'hsl(var(--primary))' }} /> Register Customer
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
            label="Customer Name"
            type="text"
            name="cname"
            value={cname}
            onChange={(e) => setCname(e.target.value)}
            required
            placeholder="Enter customer name"
          />

          <FormInput
            label="Customer Email"
            type="email"
            name="cemail"
            value={cemail}
            onChange={(e) => setCemail(e.target.value)}
            required
            placeholder="e.g. customer@domain.com"
          />

          <FormInput
            label="Customer Contact Number"
            type="number"
            name="ccontact"
            value={ccontact}
            onChange={(e) => setCcontact(e.target.value)}
            required
            placeholder="e.g. 9876543210"
          />

          <FormInput
            label="Customer Address"
            name="cadd"
            value={cadd}
            onChange={(e) => setCadd(e.target.value)}
            textarea
            placeholder="Enter physical address (optional)"
          />

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '12px' }}
          >
            {loading ? 'Saving...' : 'Register Customer'}
          </button>
        </form>
      </div>
    </div>
  );
};
