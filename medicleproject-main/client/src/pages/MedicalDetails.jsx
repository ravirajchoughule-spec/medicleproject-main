import React, { useState, useEffect } from 'react';
import { Stethoscope, Save } from 'lucide-react';
import { FormInput } from '../components/FormInput';

export const MedicalDetails = () => {
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await fetch('/api/medical-details');
        const result = await response.json();
        if (result.success && result.data) {
          setEmail(result.data.m_email || '');
          setMobile(result.data.m_mobile || '');
          setAddress(result.data.m_address || '');
        }
      } catch (err) {
        console.error('Failed to load shop configurations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/medical-details', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ m_email: email, m_mobile: mobile, m_address: address }),
      });

      const result = await response.json();
      if (result.success) {
        setMessage('Shop configurations updated successfully.');
      } else {
        setMessage('Error updating settings. Please try again.');
      }
    } catch (err) {
      setMessage('Failed to connect to the server.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading shop configuration details...</div>;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header">
        <h2 className="page-title">Medical Shop Details</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <Stethoscope size={20} style={{ color: 'hsl(var(--primary))' }} /> Update Shop Configuration
        </h4>

        {message && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: message.includes('success') ? 'hsla(var(--success), 0.1)' : 'hsla(var(--danger), 0.1)',
            color: message.includes('success') ? 'hsl(var(--success))' : 'hsl(var(--danger))',
            fontWeight: 600,
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <FormInput
            label="Shop Contact Email"
            type="email"
            name="m_email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="e.g. support@medicalshop.com"
          />

          <FormInput
            label="Shop Mobile Number"
            type="text"
            name="m_mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
            placeholder="e.g. +91 9876543210"
          />

          <FormInput
            label="Shop Physical Address"
            name="m_address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            textarea
            placeholder="Enter physical location address"
          />

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '12px' }}
          >
            <Save size={18} /> {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </form>
      </div>
    </div>
  );
};
