import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditCard, ArrowLeft, Plus, ShieldCheck, CalendarClock } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DataTable } from '../components/DataTable';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';

export const CreditHistory = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [creditAmt, setCreditAmt] = useState('');
  const [creditNote, setCreditNote] = useState('');
  
  const [debitAmt, setDebitAmt] = useState('');
  const [debitNote, setDebitNote] = useState('');

  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  const fetchHistory = async () => {
    try {
      const response = await fetch(`/api/credits/${id}`);
      const result = await response.json();
      if (result.success) {
        setData(result);
      }
    } catch (err) {
      console.error('Failed to load credit statements ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [id]);

  const handleAddCredit = async (e) => {
    e.preventDefault();
    if (!creditAmt || parseFloat(creditAmt) <= 0) return;

    Swal.fire({
      title: 'Issue Credit?',
      text: `Confirm issuing credit of \u20B9${creditAmt} to this customer?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--warning))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Issue Credit'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setSaving(true);
      try {
        const response = await fetch('/api/credits/add-value', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            credit_id: id,
            note: creditNote,
            credit_amount: parseFloat(creditAmt),
            debit_amount: 0
          })
        });
        const result = await response.json();
        if (result.success) {
          setCreditAmt('');
          setCreditNote('');
          fetchHistory(); // Reload ledger statement
          Swal.fire('Success!', 'Credit transaction registered.', 'success');
        } else {
          Swal.fire('Error', result.message || 'Error processing transaction.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      } finally {
        setSaving(false);
      }
    });
  };

  const handleAddDebit = async (e) => {
    e.preventDefault();
    if (!debitAmt || parseFloat(debitAmt) <= 0) return;

    Swal.fire({
      title: 'Collect Debit Payment?',
      text: `Confirm collecting cash payment of \u20B9${debitAmt} from this customer?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Record Payment'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setSaving(true);
      try {
        const response = await fetch('/api/credits/add-value', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            credit_id: id,
            note: debitNote,
            credit_amount: 0,
            debit_amount: parseFloat(debitAmt)
          })
        });
        const result = await response.json();
        if (result.success) {
          setDebitAmt('');
          setDebitNote('');
          fetchHistory(); // Reload ledger statement
          Swal.fire('Success!', 'Payment transaction recorded.', 'success');
        } else {
          Swal.fire('Error', result.message || 'Error processing transaction.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      } finally {
        setSaving(false);
      }
    });
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading ledger history statements...</div>;
  }

  const customer = data?.data || {};
  const transactions = data?.allcust || [];
  const totalCredited = data?.c_amount?.c_amount || 0;
  const totalDebited = data?.d_amount?.d_amount || 0;
  const activeBalance = Math.max(0, totalCredited - totalDebited);

  const headers = ['Transaction Date', 'Note / Particulars', 'Credited (+)', 'Debited (-)', 'Status'];
  const searchKeys = ['date', 'note', 'credit_amount', 'debit_amount'];

  return (
    <div>
      <div className="page-header">
        <button 
          onClick={() => navigate('/admin/expense/credits')} 
          className="btn btn-secondary"
          style={{ padding: '8px 14px' }}
        >
          <ArrowLeft size={16} /> Back to Credits
        </button>
        <h2 className="page-title">Ledger Statement: {customer.c_name}</h2>
      </div>

      {/* Profile Info Summary */}
      <div className="card" style={{ padding: '20px 28px', backgroundColor: 'rgba(0,0,0,0.02)', borderStyle: 'dashed' }}>
        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Phone Number</span>
            <p style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '2px' }}>{customer.c_mobile}</p>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Home Address</span>
            <p style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '2px' }}>{customer.c_add}</p>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard 
          icon={CreditCard} 
          value={`\u20B9 ${totalCredited.toFixed(2)}`} 
          label="Total Credits Issued" 
          color="warning" 
        />
        <StatCard 
          icon={ShieldCheck} 
          value={`\u20B9 ${totalDebited.toFixed(2)}`} 
          label="Total Debits Collected" 
          color="emerald" 
        />
        <StatCard 
          icon={CreditCard} 
          value={`\u20B9 ${activeBalance.toFixed(2)}`} 
          label="Active Outstanding Debt" 
          color={activeBalance > 0 ? 'danger' : 'emerald'} 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
        {/* Issue Credit form */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h4 className="card-title text-primary" style={{ color: 'hsl(var(--warning))' }}>
            <Plus size={20} /> Issue Credit / Debt (+)
          </h4>
          <form onSubmit={handleAddCredit}>
            <FormInput
              label="Credit Amount (&#8377;)"
              type="number"
              value={creditAmt}
              onChange={(e) => setCreditAmt(Math.max(0, parseFloat(e.target.value) || ''))}
              required
              placeholder="0.00"
            />
            <FormInput
              label="Transaction Note"
              value={creditNote}
              onChange={(e) => setCreditNote(e.target.value)}
              required
              placeholder="e.g. Purchased stock on credit"
            />
            <button 
              type="submit" 
              disabled={saving} 
              className="btn btn-primary" 
              style={{ width: '100%', backgroundColor: 'hsl(var(--warning))', boxShadow: 'none' }}
            >
              Issue Credit
            </button>
          </form>
        </div>

        {/* Record Debit form */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h4 className="card-title text-primary" style={{ color: 'hsl(var(--primary))' }}>
            <ShieldCheck size={20} /> Collect Cash Payment (-)
          </h4>
          <form onSubmit={handleAddDebit}>
            <FormInput
              label="Payment Amount (&#8377;)"
              type="number"
              value={debitAmt}
              onChange={(e) => setDebitAmt(Math.max(0, parseFloat(e.target.value) || ''))}
              required
              placeholder="0.00"
            />
            <FormInput
              label="Transaction Note"
              value={debitNote}
              onChange={(e) => setDebitNote(e.target.value)}
              required
              placeholder="e.g. Cash collected"
            />
            <button 
              type="submit" 
              disabled={saving} 
              className="btn btn-primary" 
              style={{ width: '100%' }}
            >
              Record Payment
            </button>
          </form>
        </div>
      </div>

      {/* Transaction Statement list table */}
      <div className="card">
        <h4 className="card-title text-primary">
          <CalendarClock size={20} style={{ color: 'hsl(var(--primary))' }} /> Transaction Statements Log
        </h4>

        <DataTable
          headers={headers}
          data={transactions}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.cd_id}>
              <td>{row.date}</td>
              <td style={{ fontWeight: 650 }}>{row.note}</td>
              <td style={{ fontWeight: 700, color: Number(row.credit_amount) > 0 ? 'hsl(var(--danger))' : 'inherit' }}>
                {Number(row.credit_amount) > 0 ? `+ \u20B9${Number(row.credit_amount).toFixed(2)}` : '—'}
              </td>
              <td style={{ fontWeight: 700, color: Number(row.debit_amount) > 0 ? 'hsl(var(--success))' : 'inherit' }}>
                {Number(row.debit_amount) > 0 ? `- \u20B9${Number(row.debit_amount).toFixed(2)}` : '—'}
              </td>
              <td>
                <span className={`badge ${Number(row.credit_amount) > 0 ? 'warning' : 'success'}`}>
                  {Number(row.credit_amount) > 0 ? 'CREDIT' : 'DEBIT'}
                </span>
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
};
