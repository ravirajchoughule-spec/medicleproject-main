import React, { useState, useEffect } from 'react';
import { ClipboardList, Plus, Wallet, AlertCircle, BellRing, Save } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DataTable } from '../components/DataTable';
import { FormInput } from '../components/FormInput';
import { AlertBadge } from '../components/AlertBadge';

export const NotesList = () => {
  const [notes, setNotes] = useState([]);
  const [got, setGot] = useState(0);
  const [give, setGive] = useState(0);
  const [noti, setNoti] = useState([]);
  const [loading, setLoading] = useState(true);

  // Note form fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [person, setPerson] = useState('');
  const [add, setAdd] = useState('');
  const [paymentType, setPaymentType] = useState('true'); // 'true' = got, 'false' = give
  const [amount, setAmount] = useState('');
  const [notification, setNotification] = useState('');
  const [noteText, setNoteText] = useState('');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes');
      const result = await response.json();
      if (result.success) {
        setNotes(result.data || []);
        setGot(result.got || 0);
        setGive(result.give || 0);
        setNoti(result.noti || []);
      }
    } catch (err) {
      console.error('Failed to load notes registries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!confirm('Create note reminder memo?')) return;

    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          mobile,
          person,
          add,
          payment_type: paymentType,
          amount,
          notification,
          note: noteText
        })
      });

      const result = await response.json();
      if (result.success) {
        setName('');
        setMobile('');
        setPerson('');
        setAdd('');
        setAmount('');
        setNotification('');
        setNoteText('');
        fetchNotes(); // Reload notes grid
      } else {
        setMessage('Error saving notes entry.');
      }
    } catch (err) {
      setMessage('Failed to connect to the server.');
    } finally {
      setSaving(false);
    }
  };

  const headers = ['Debtor / Person', 'Particulars Note', 'Date Scheduled', 'Cashflow Amt', 'Type'];
  const searchKeys = ['name', 'person', 'note', 'notify', 'amount'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading notes scheduler pad...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Personal Note Reminders Scheduler</h2>
      </div>

      {/* Notifications Alert banner */}
      {noti.length > 0 && (
        <div style={{
          padding: '16px 20px',
          borderRadius: '12px',
          backgroundColor: 'hsla(var(--warning), 0.12)',
          border: '1px solid hsla(var(--warning), 0.3)',
          color: 'hsl(var(--text-main))',
          fontWeight: 700,
          fontSize: '0.92rem',
          marginBottom: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'hsl(var(--warning))' }}>
            <BellRing size={20} className="blink" />
            <span>Today's Critical Note Notifications! ({noti.length})</span>
          </div>
          <ul style={{ paddingLeft: '24px', fontWeight: 550, fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
            {noti.map(n => (
              <li key={n.id} style={{ marginBottom: '4px' }}>
                <strong style={{ color: 'hsl(var(--text-main))' }}>{n.name}</strong> ({n.person}): {n.note} &mdash; <strong style={{ color: n.payment_type === 'true' ? 'hsl(var(--success))' : 'hsl(var(--danger))' }}>&#8377; {n.amount}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="stats-grid">
        <StatCard 
          icon={Wallet} 
          value={`\u20B9 ${got.toFixed(2)}`} 
          label="Total Receivable Reminders" 
          color="emerald" 
        />
        <StatCard 
          icon={Wallet} 
          value={`\u20B9 ${give.toFixed(2)}`} 
          label="Total Payable Reminders" 
          color="danger" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* New Note Form */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <h4 className="card-title text-primary">
            <Plus size={20} style={{ color: 'hsl(var(--primary))' }} /> Create Note Reminder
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
              label="Organization / Company Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Apollo Pharmacy"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormInput
                label="Contact Mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
                placeholder="Phone"
              />
              <FormInput
                label="Contact Representative"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                required
                placeholder="Name"
              />
            </div>

            <FormInput
              label="Company Address"
              value={add}
              onChange={(e) => setAdd(e.target.value)}
              required
              placeholder="Enter details"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Reminder Cashflow Mode</label>
                <select
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value)}
                  className="form-input"
                >
                  <option value="true">Receivable (Got)</option>
                  <option value="false">Payable (Give)</option>
                </select>
              </div>

              <FormInput
                label="Cashflow Amount (&#8377;)"
                type="number"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || ''))}
                required
                placeholder="0.00"
              />
            </div>

            <FormInput
              label="Scheduler Alert Date"
              type="date"
              value={notification}
              onChange={(e) => setNotification(e.target.value)}
              required
            />

            <FormInput
              label="Detailed Particulars Note"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              textarea
              required
              placeholder="Provide context details..."
            />

            <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
              <Save size={18} /> {saving ? 'Registering...' : 'Register Reminder Note'}
            </button>
          </form>
        </div>

        {/* Scheduled Reminders List */}
        <div className="card">
          <h4 className="card-title text-primary">
            <ClipboardList size={20} style={{ color: 'hsl(var(--primary))' }} /> Note Statements Log
          </h4>

          <DataTable
            headers={headers}
            data={notes}
            searchKeys={searchKeys}
            renderRow={(row) => (
              <tr key={row.id}>
                <td>
                  <span style={{ fontWeight: 700, display: 'block' }}>{row.name}</span>
                  <span style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))' }}>Rep: {row.person} | {row.mobile}</span>
                </td>
                <td style={{ maxWidth: '240px', whiteSpace: 'normal', fontSize: '0.88rem' }}>{row.note}</td>
                <td>
                  <span style={{ fontWeight: 650, display: 'block' }}>{row.notify}</span>
                  {row.notify === new Date().toISOString().slice(0,10) && (
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'hsl(var(--warning))' }}>ALERT TODAY!</span>
                  )}
                </td>
                <td style={{ fontWeight: 800, color: row.payment_type === 'true' ? 'hsl(var(--success))' : 'hsl(var(--danger))' }}>
                  &#8377; {Number(row.amount).toFixed(2)}
                </td>
                <td>
                  <AlertBadge status={row.payment_type} />
                </td>
              </tr>
            )}
          />
        </div>
      </div>
    </div>
  );
};
