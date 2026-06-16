import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Building2 } from 'lucide-react';
import { AlertBadge } from '../components/AlertBadge';

export const Invoice = ({ type = 'sale' }) => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInvoiceData = async () => {
      try {
        const endpoint = type === 'sale' ? `/api/sales/${id}` : `/api/purchases/${id}`;
        const response = await fetch(endpoint);
        const result = await response.json();
        if (result.success) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to load invoice receipt details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoiceData();
  }, [id, type]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading invoice receipt...</div>;
  }

  if (!data) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--danger))' }}>Invoice record not found.</div>;
  }

  const isSale = type === 'sale';
  const shop = data.details || { m_email: 'support@medical.com', m_mobile: '9876543210', m_address: 'Main St. Road' };
  
  const dateVal = isSale ? data.bill?.pdate : data.b_data?.idate;
  const billNo = id;

  const items = isSale ? data.med || [] : data.prod || [];
  const pricing = isSale ? data.det || {} : data.b_data || {};

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div className="page-header d-print-none">
        <button 
          onClick={() => navigate(isSale ? '/admin/sale/bills' : '/admin/purchase/list')} 
          className="btn btn-secondary"
          style={{ padding: '8px 14px' }}
        >
          <ArrowLeft size={16} /> Back to History
        </button>
        <button className="btn btn-primary" onClick={handlePrint}>
          <Printer size={18} /> Print Receipt
        </button>
      </div>

      {/* Printable Invoice Ticket Card */}
      <div className="card" style={{
        backgroundColor: '#fff',
        color: '#000',
        padding: '40px',
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow)',
        borderRadius: 'var(--radius)'
      }}>
        {/* Invoice Top Header */}
        <div style={{ display: 'flex', justifycontent: 'space-between', borderBottom: '2px solid #000', paddingBottom: '24px', marginBottom: '24px', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'hsl(162, 76%, 41%)', letterSpacing: '-0.03em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Building2 size={28} /> MEDICAL BILLING SOFT
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#555', marginTop: '6px', maxWidth: '300px', lineHeight: 1.4 }}>
              {shop.m_address}<br />
              Phone: {shop.m_mobile}<br />
              Email: {shop.m_email}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, textTransform: 'uppercase' }}>
              {isSale ? 'Retail Invoice' : 'Purchase Receipt'}
            </h2>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '8px' }}>
              Receipt No: <span style={{ color: '#555' }}>#REC-{billNo}</span>
            </p>
            <p style={{ fontSize: '0.85rem', color: '#555', marginTop: '4px' }}>
              Billing Date: {dateVal}
            </p>
          </div>
        </div>

        {/* Billing Info sections */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '32px' }}>
          {isSale ? (
            <div>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', color: '#777', borderBottom: '1px solid #ddd', paddingBottom: '4px', marginBottom: '8px' }}>
                Billed Customer
              </h4>
              <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{data.cus?.cname}</p>
              <p style={{ fontSize: '0.85rem', color: '#555', marginTop: '4px', lineHeight: 1.4 }}>
                Contact: {data.cus?.ccontact}<br />
                Email: {data.cus?.cemail}<br />
                {data.cus?.cadd && <>Address: {data.cus?.cadd}</>}
              </p>
            </div>
          ) : (
            <div>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', color: '#777', borderBottom: '1px solid #ddd', paddingBottom: '4px', marginBottom: '8px' }}>
                Supplier / Party
              </h4>
              <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{pricing.vname || 'Vendor Partner'}</p>
              <p style={{ fontSize: '0.85rem', color: '#555', marginTop: '4px', lineHeight: 1.4 }}>
                Company Website: {pricing.website || '—'}<br />
                Supplier Contract: active
              </p>
            </div>
          )}
          
          <div style={{ textAlign: 'right' }}>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', color: '#777', borderBottom: '1px solid #ddd', paddingBottom: '4px', marginBottom: '8px' }}>
              Transaction Summary
            </h4>
            <div style={{ fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '4px', color: '#333' }}>
              {isSale && (
                <>
                  <p><strong>Payment Method:</strong> {pricing.pmtd}</p>
                  <p style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <strong>Payment Status:</strong> 
                    <AlertBadge status={pricing.psts} />
                  </p>
                </>
              )}
              {!isSale && (
                <>
                  <p><strong>Payment Method:</strong> {pricing.payment_method || 'Cash'}</p>
                  {pricing.payment_method === 'Online' && pricing.upi_id && (
                    <p><strong>Txn Ref / UPI:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{pricing.upi_id}</span></p>
                  )}
                  <p style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <strong>Payment Status:</strong> 
                    <AlertBadge status={pricing.payment_status || 'Paid'} />
                  </p>
                  <p style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <strong>Delivery:</strong> 
                    {items.some(row => Number(row.pending_qty) > 0) ? (
                      <span className="badge warning">Partial Pending</span>
                    ) : (
                      <span className="badge success">Fully Delivered</span>
                    )}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Purchased Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '32px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #000' }}>
              <th style={{ textAlign: 'left', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Medicine Name</th>
              <th style={{ textAlign: 'left', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Batch ID</th>
              <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>MRP / Unit</th>
              {isSale ? (
                <>
                  <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Qty</th>
                </>
              ) : (
                <>
                  <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Ordered</th>
                  <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Received</th>
                  <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Pending</th>
                </>
              )}
              <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>GST(%)</th>
              <th style={{ textAlign: 'right', padding: '10px 0', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Amt Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px 0', fontWeight: 700, fontSize: '0.9rem' }}>
                  {row.pname}
                  {isSale && row.pack && (
                    <span style={{ fontSize: '0.78rem', color: '#666', fontWeight: 500, display: 'block', marginTop: '2px' }}>
                      Packing: {row.pack} ({row.up ? `Loose Mode` : `Pack Mode`})
                    </span>
                  )}
                  {!isSale && row.packing && (
                    <span style={{ fontSize: '0.78rem', color: '#666', fontWeight: 500, display: 'block', marginTop: '2px' }}>
                      Packing: {row.packing}
                      {Number(row.pending_qty) > 0 ? (
                        <span style={{ color: 'hsl(var(--warning))', fontWeight: 700, fontSize: '0.72rem', marginLeft: '8px' }}>(Partial pending: {row.pending_qty})</span>
                      ) : (
                        <span style={{ color: 'hsl(var(--success))', fontWeight: 700, fontSize: '0.72rem', marginLeft: '8px' }}>(Fully Deliv.)</span>
                      )}
                    </span>
                  )}
                </td>
                <td style={{ padding: '12px 0', fontSize: '0.9rem', color: '#444' }}>{row.bid || row.batchid}</td>
                <td style={{ padding: '12px 0', textAlign: 'right', fontSize: '0.9rem' }}>&#8377; {Number(row.mrp).toFixed(2)}</td>
                {isSale ? (
                  <td style={{ padding: '12px 0', textAlign: 'right', fontSize: '0.9rem' }}>{row.qty}</td>
                ) : (
                  <>
                    <td style={{ padding: '12px 0', textAlign: 'right', fontSize: '0.9rem' }}>{row.ordered_qty || row.qty}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right', fontSize: '0.9rem', fontWeight: 700, color: 'hsl(var(--success))' }}>{row.qty}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right', fontSize: '0.9rem', fontWeight: 700, color: Number(row.pending_qty) > 0 ? 'hsl(var(--warning))' : '#555' }}>{row.pending_qty || 0}</td>
                  </>
                )}
                <td style={{ padding: '12px 0', textAlign: 'right', fontSize: '0.9rem', color: '#555' }}>{row.gst || 0}%</td>
                <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 700, fontSize: '0.9rem' }}>
                  &#8377; {Number(isSale ? row.total : row.amt).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Bottom Calculations Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
          <div>
            <div style={{
              border: '1px solid #ddd',
              padding: '16px',
              borderRadius: '8px',
              backgroundColor: '#fafafa',
              fontSize: '0.82rem',
              lineHeight: 1.6,
              color: '#555'
            }}>
              <p style={{ fontWeight: 700, color: '#333', marginBottom: '6px' }}>Disclaimer &amp; Terms:</p>
              <p>1. Returns will only be accepted with active invoice receipts within 7 days of purchase.</p>
              <p>2. Keep medicines stored in cool, dry settings as recommended on instructions sheets.</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'right' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: '#555' }}>Subtotal:</span>
              <span style={{ fontWeight: 600 }}>&#8377; {Number(pricing.ttl || pricing.total).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: '#555' }}>Total Tax (GST):</span>
              <span style={{ fontWeight: 600 }}>+ &#8377; {Number(pricing.gst || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: '#555' }}>Discount Allowed ({pricing.disc || pricing.discount}%):</span>
              <span style={{ fontWeight: 600 }}>- &#8377; {((Number(pricing.ttl || pricing.total) * Number(pricing.disc || pricing.discount)) / 100).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 900, borderTop: '2px solid #000', paddingTop: '8px', marginTop: '4px' }}>
              <span>Total Bill:</span>
              <span>&#8377; {Number(pricing.net_ttl).toFixed(2)}</span>
            </div>

            {isSale && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px dashed #ddd', paddingTop: '8px', marginTop: '8px', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#555' }}>Cash Received:</span>
                  <span style={{ fontWeight: 600 }}>&#8377; {Number(pricing.pmny).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: Number(pricing.rmny) > 0 ? 'hsl(var(--danger))' : '#555' }}>
                  <span>Remaining Debt:</span>
                  <span style={{ fontWeight: 700 }}>&#8377; {Number(pricing.rmny).toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
