import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Plus, Eye, Trash2, Edit3, ShieldAlert, ArrowLeft } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DataTable } from '../components/DataTable';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';

export const CreditList = () => {
  const [credits, setCredits] = useState([]);
  const [cTtl, setCTtl] = useState(0);
  const [dTtl, setDTtl] = useState(0);
  const [loading, setLoading] = useState(true);

  // New Credit Account form state
  const [cName, setCName] = useState('');
  const [cMobile, setCMobile] = useState('');
  const [cAdd, setCAdd] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const fetchCredits = async () => {
    try {
      const response = await fetch('/api/credits');
      const result = await response.json();
      if (result.success) {
        setCredits(result.customer || []);
        setCTtl(result.c_ttl?.c_ttl || 0);
        setDTtl(result.d_ttl?.d_ttl || 0);
      }
    } catch (err) {
      console.error('Failed to load credit registers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredits();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    
    Swal.fire({
      title: 'Open Credit Account?',
      text: 'Do you want to open a new credit ledger profile for this customer?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Create Account'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setMessage('');

      try {
        const response = await fetch('/api/credits', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ c_name: cName, c_mobile: cMobile, c_add: cAdd }),
        });

        const result = await response.json();
        if (result.success) {
          setCName('');
          setCMobile('');
          setCAdd('');
          fetchCredits(); // Reload grid
          Swal.fire({
            title: 'Account Opened!',
            text: 'Credit account ledger has been successfully initialized.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          setMessage(result.message || 'Failed to register credit account.');
          Swal.fire('Error', result.message || 'Failed to register credit account.', 'error');
        }
      } catch (err) {
        setMessage('Failed to connect to the server.');
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      }
    });
  };

  const headers = ['Customer Name', 'Mobile Number', 'Home Address', 'Actions'];
  const searchKeys = ['c_name', 'c_mobile', 'c_add'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading credit accounts lists...</div>;
  }

  const activeDebt = Math.max(0, cTtl - dTtl);

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Manage Customer Credits &amp; Debts</h2>
      </div>

      <div className="stats-grid">
        <StatCard 
          icon={CreditCard} 
          value={`\u20B9 ${cTtl.toFixed(2)}`} 
          label="Total Credited (Debt Issued)" 
          color="warning" 
        />
        <StatCard 
          icon={CreditCard} 
          value={`\u20B9 ${dTtl.toFixed(2)}`} 
          label="Total Debited (Debt Collected)" 
          color="emerald" 
        />
        <StatCard 
          icon={CreditCard} 
          value={`\u20B9 ${activeDebt.toFixed(2)}`} 
          label="Net Active Debt Balance" 
          color="danger" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Open Credit Form */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <h4 className="card-title text-primary">
            <Plus size={20} style={{ color: 'hsl(var(--primary))' }} /> Open Credit Account Ledger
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

          <form onSubmit={handleRegister}>
            <FormInput
              label="Customer Name"
              type="text"
              name="cName"
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              required
              placeholder="e.g. Ramesh Kumar"
            />

            <FormInput
              label="Mobile Number"
              type="text"
              name="cMobile"
              value={cMobile}
              onChange={(e) => setCMobile(e.target.value)}
              required
              placeholder="e.g. 9876543210"
            />

            <FormInput
              label="Home / Shop Address"
              name="cAdd"
              value={cAdd}
              textarea
              placeholder="Enter customer address details"
              required
            />

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
              Create Account Profile
            </button>
          </form>
        </div>

        {/* Credits Accounts directory grid */}
        <div className="card">
          <h4 className="card-title text-primary">
            <CreditCard size={20} style={{ color: 'hsl(var(--primary))' }} /> Credit Account Directories
          </h4>

          <DataTable
            headers={headers}
            data={credits}
            searchKeys={searchKeys}
            renderRow={(row) => (
              <tr key={row.credit_id}>
                <td style={{ fontWeight: 700 }}>{row.c_name}</td>
                <td>{row.c_mobile}</td>
                <td style={{ maxWidth: '240px', whiteSpace: 'normal' }}>{row.c_add}</td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link 
                      to={`/admin/expense/credits/history/${row.credit_id}`} 
                      className="btn btn-secondary btn-icon" 
                      title="View Ledger Statement"
                      style={{ padding: '6px' }}
                    >
                      <Eye size={14} /> Statement
                    </Link>
                  </div>
                </td>
              </tr>
            )}
          />
        </div>
      </div>
    </div>
  );
};
