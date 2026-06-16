import React, { useState, useEffect } from 'react';
import { Truck, CheckCircle, AlertCircle, X, Save, Package, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import { FormInput } from '../components/FormInput';

export const DeliveryReport = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal tracking states
  const [activeItem, setActiveItem] = useState(null);
  const [recvQty, setRecvQty] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/deliveries');
      const result = await response.json();
      if (result.success) {
        setDeliveries(result.data || []);
      }
    } catch (err) {
      console.error('Failed to load pending deliveries list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchDeliveries();
  }, []);

  const openReceiveModal = (item) => {
    setActiveItem(item);
    setRecvQty(item.pending_qty); // Pre-fill with remaining pending count
    setError('');
  };

  const handleReceiveSubmit = async (e) => {
    e.preventDefault();
    const qty = parseInt(recvQty, 10);
    
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid positive quantity.');
      return;
    }
    if (qty > activeItem.pending_qty) {
      setError(`Cannot receive more than the pending count (${activeItem.pending_qty} items).`);
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/deliveries/receive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: activeItem.id,
          receive_qty: qty
        }),
      });

      const result = await response.json();
      if (result.success) {
        setActiveItem(null);
        fetchDeliveries(); // Reload list
      } else {
        setError(result.message || 'Error processing transaction.');
      }
    } catch (err) {
      setError('Failed to connect to the server.');
    } finally {
      setSaving(false);
    }
  };

  // Math metrics for summary analytics cards
  const totalShipments = deliveries.length;
  const totalPending = deliveries.reduce((sum, item) => sum + item.pending_qty, 0);
  const totalArrived = deliveries.reduce((sum, item) => sum + item.qty, 0);

  const headers = ['Product Details', 'Supplier / Party', 'Arrived Progress', 'Ordered Qty', 'Received Qty', 'Pending Qty', 'Purchase Date', 'Actions'];
  const searchKeys = ['pname', 'party_name', 'batchid', 'ordered_qty', 'qty', 'pending_qty', 'adddate'];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
        <span style={{ fontWeight: 700, color: 'hsl(var(--text-muted))', fontSize: '0.95rem' }}>Loading pending deliveries report...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <div>
          <h2 className="page-title">Supplier Purchases &amp; Deliveries Tracking</h2>
          <p className="text-xs text-slate-400 mt-1">
            Track outstanding purchase orders, monitor logistics, and receive checked-in supplier batches.
          </p>
        </div>
      </div>

      {/* Summary Cards Deck */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="card" style={{ marginBottom: 0, padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'hsla(var(--primary), 0.1)', color: 'hsl(var(--primary))' }}>
            <Package size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', letterSpacing: '0.04em' }}>Active Shipments</span>
            <strong style={{ display: 'block', fontSize: '1.6rem', fontWeight: 900, color: 'hsl(var(--text-main))', marginTop: '4px' }}>{totalShipments}</strong>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0, padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'hsla(var(--success), 0.1)', color: 'hsl(var(--success))' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', letterSpacing: '0.04em' }}>Arrived Stock</span>
            <strong style={{ display: 'block', fontSize: '1.6rem', fontWeight: 900, color: 'hsl(var(--text-main))', marginTop: '4px' }}>{totalArrived} units</strong>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0, padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'hsla(var(--warning), 0.1)', color: 'hsl(var(--warning))' }}>
            <Clock size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', letterSpacing: '0.04em' }}>Outstanding Pending</span>
            <strong style={{ display: 'block', fontSize: '1.6rem', fontWeight: 900, color: 'hsl(var(--text-main))', marginTop: '4px' }}>{totalPending} units</strong>
          </div>
        </div>
      </div>

      <div className="card">
        <h4 className="card-title text-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
          <Truck size={20} style={{ color: 'hsl(var(--primary))' }} /> Supplier Order Delivery Logs
        </h4>

        {deliveries.length === 0 ? (
          <div style={{
            padding: '48px 32px',
            textAlign: 'center',
            backgroundColor: 'rgba(0,0,0,0.015)',
            borderRadius: '16px',
            color: 'hsl(var(--text-muted))',
            fontWeight: 700,
            border: '1px dashed hsl(var(--border))'
          }}>
            <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', backgroundColor: 'hsla(var(--success), 0.08)', color: 'hsl(var(--success))', marginBottom: '16px' }}>
              <CheckCircle size={40} />
            </div>
            <h3 style={{ fontSize: '1.15rem', color: 'hsl(var(--text-main))', fontWeight: 800 }}>Supply Chain Fully Stocked</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '6px', fontWeight: 600 }}>All purchase deliveries have been fully checked-in. No pending supplier orders!</p>
          </div>
        ) : (
          <DataTable
            headers={headers}
            data={deliveries}
            searchKeys={searchKeys}
            renderRow={(row) => {
              const completionPercent = Math.round((row.qty / row.ordered_qty) * 100);
              return (
                <tr key={row.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'hsl(var(--text-main))' }}>{row.pname}</div>
                    <span style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Batch: {row.batchid} | {row.packing}</span>
                  </td>
                  <td style={{ fontWeight: 750 }}>{row.party_name}</td>
                  
                  {/* Premium Arrived Progress Bar */}
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '100px' }}>
                      <div style={{ flexGrow: 1, height: '6px', backgroundColor: 'hsl(var(--border))', borderRadius: '999px', overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            width: `${completionPercent}%`, 
                            height: '100%', 
                            backgroundColor: completionPercent >= 100 ? 'hsl(var(--success))' : 'hsl(var(--primary))', 
                            borderRadius: '999px',
                            transition: 'width 0.4s ease'
                          }} 
                        />
                      </div>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'hsl(var(--text-muted))' }}>{completionPercent}%</span>
                    </div>
                  </td>

                  <td style={{ fontWeight: 750 }}>{row.ordered_qty}</td>
                  <td style={{ fontWeight: 750, color: 'hsl(var(--success))' }}>{row.qty}</td>
                  <td style={{ fontWeight: 800, color: 'hsl(var(--warning))' }}>{row.pending_qty}</td>
                  <td>{row.adddate}</td>
                  <td>
                    <button
                      onClick={() => openReceiveModal(row)}
                      className="btn btn-primary"
                      style={{ padding: '8px 14px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Truck size={14} /> Track &amp; Receive
                    </button>
                  </td>
                </tr>
              );
            }}
          />
        )}
      </div>

      {/* Track & Receive Modal Overlay */}
      {activeItem && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="card" style={{
            maxWidth: '560px',
            width: '100%',
            marginBottom: 0,
            boxShadow: 'var(--shadow-lg)',
            position: 'relative',
            borderRadius: '24px',
            padding: '32px'
          }}>
            <button 
              onClick={() => setActiveItem(null)}
              style={{
                position: 'absolute',
                top: '24px',
                right: '24px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                color: 'hsl(var(--text-muted))'
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: '4px', letterSpacing: '-0.02em' }}>
              Supply Chain Logistics Tracker
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'hsl(var(--text-muted))', marginBottom: '24px', fontWeight: 600 }}>
              Verify and check-in supplier shipments for <strong>{activeItem.party_name}</strong>.
            </p>

            {/* Visual Step Timeline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px', borderLeft: '2px solid hsl(var(--border))', paddingLeft: '20px', marginLeft: '10px', position: 'relative' }}>
              
              {/* Step 1: Confirmed */}
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '2px', height: '20px', width: '20px', borderRadius: '50%', backgroundColor: 'hsl(var(--success))', border: '4px solid hsl(var(--bg-card))', display: 'flex', itemsCenter: 'center', justifyCenter: 'center' }}></div>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'hsl(var(--text-main))' }}>Purchase Order Confirmed</h4>
                <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Order logged into warehouse ledger on {activeItem.adddate}</p>
              </div>

              {/* Step 2: Transit Status */}
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '2px', height: '20px', width: '20px', borderRadius: '50%', backgroundColor: 'hsl(var(--primary))', border: '4px solid hsl(var(--bg-card))' }}></div>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'hsl(var(--text-main))' }}>In Transit &amp; Logistics</h4>
                <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Dispatched by supplier {activeItem.party_name}</p>
              </div>

              {/* Step 3: Warehouse Received */}
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '2px', height: '20px', width: '20px', borderRadius: '50%', backgroundColor: activeItem.qty > 0 ? 'hsl(var(--success))' : 'hsl(var(--border))', border: '4px solid hsl(var(--bg-card))' }}></div>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'hsl(var(--text-main))' }}>Warehouse Checked-In</h4>
                <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>
                  {activeItem.qty > 0 ? `Successfully checked-in ${activeItem.qty} units of active stock` : 'Awaiting initial checking and receipt'}
                </p>
              </div>

              {/* Step 4: Fully Stocked */}
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '2px', height: '20px', width: '20px', borderRadius: '50%', backgroundColor: activeItem.pending_qty === 0 ? 'hsl(var(--success))' : 'hsl(var(--border))', border: '4px solid hsl(var(--bg-card))' }}></div>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'hsl(var(--text-main))' }}>Active Stock Merged</h4>
                <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>
                  {activeItem.pending_qty === 0 ? 'All units are stocked and active for customer billing' : `${activeItem.pending_qty} units outstanding to complete PO`}
                </p>
              </div>

            </div>

            {error && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: 'hsla(var(--danger), 0.1)',
                color: 'hsl(var(--danger))',
                fontWeight: 600,
                fontSize: '0.85rem',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <form onSubmit={handleReceiveSubmit}>
              <div style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: 'rgba(0,0,0,0.015)',
                marginBottom: '20px',
                fontSize: '0.88rem',
                lineHeight: 1.6,
                border: '1px solid hsl(var(--border))'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Medicine:</span>
                  <strong>{activeItem.pname} ({activeItem.packing})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed hsl(var(--border))', marginTop: '6px', paddingTop: '6px' }}>
                  <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Ordered:</span>
                  <strong>{activeItem.ordered_qty} units</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Delivered:</span>
                  <strong style={{ color: 'hsl(var(--success))' }}>{activeItem.qty} units</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'hsl(var(--warning))', fontWeight: 700 }}>
                  <span>Remaining Pending:</span>
                  <span>{activeItem.pending_qty} units</span>
                </div>
              </div>

              <FormInput
                label="Receive Outstanding Quantity"
                type="number"
                value={recvQty}
                onChange={(e) => setRecvQty(Math.max(1, parseInt(e.target.value) || ''))}
                required
                placeholder="Enter arrived quantity count"
              />

              <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
                <button 
                  type="button" 
                  onClick={() => setActiveItem(null)} 
                  className="btn btn-secondary"
                  style={{ flexGrow: 1, padding: '12px 20px', fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={saving}
                  className="btn btn-primary"
                  style={{ flexGrow: 1, padding: '12px 20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
                >
                  <Save size={18} /> {saving ? 'Receiving...' : 'Confirm Checked-In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
