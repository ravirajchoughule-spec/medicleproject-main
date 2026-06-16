import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet, Plus, Trash2, Save, FileText, AlertTriangle } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';

export const BillingPage = () => {
  const [customers, setCustomers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  
  const [cid, setCid] = useState('');
  const [cemail, setCemail] = useState('');
  const [ccontact, setCcontact] = useState('');
  
  // Dynamic billing row states
  const [rows, setRows] = useState([
    { product: '', bid: '', mrp: 0, qty: 1, total: 0, isPack: true, unit_qty: 0, pack_size: 1 }
  ]);

  const [gst, setGst] = useState('');
  const [discount, setDiscount] = useState('');
  const [pmtd, setPmtd] = useState('Cash');
  const [psts, setPsts] = useState('Paid');
  const [pmny, setPmny] = useState('');
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const custRes = await fetch('/api/customers');
        const custData = await custRes.json();
        if (custData.success) {
          setCustomers(custData.clist || []);
        }

        const medRes = await fetch('/api/stocks');
        const medData = await medRes.json();
        if (medData.success) {
          // Only show non-expired products in stock
          setMedicines(medData.p.filter(item => (item.isExpired === 'false' || Number(item.isExpired) === 0 || item.isExpired === false) && Number(item.qty) > 0));
        }
      } catch (err) {
        console.error('Failed to load billing parameters:', err);
      }
    };
    fetchData();
  }, []);

  const handleCustomerChange = (e) => {
    const id = e.target.value;
    setCid(id);
    const selected = customers.find(c => String(c.cid) === String(id));
    if (selected) {
      setCemail(selected.cemail || '');
      setCcontact(selected.ccontact || '');
    } else {
      setCemail('');
      setCcontact('');
    }
  };

  const handleRowChange = (index, field, value) => {
    setRows(prevRows => {
      const newRows = [...prevRows];
      const row = newRows[index];
      
      row[field] = value;

      if (field === 'product') {
        const med = medicines.find(m => String(m.id) === String(value));
        if (med) {
          row.bid = med.batchid || '';
          row.mrp = parseFloat(med.mrp) || 0;
          
          // Parse packing count (e.g. "10 Tab" -> 10)
          const packMatch = med.packing.match(/^(\d+)/);
          row.pack_size = packMatch ? parseInt(packMatch[1], 10) : 1;
        } else {
          row.bid = '';
          row.mrp = 0;
          row.pack_size = 1;
        }
      }

      // Recompute row total
      const qty = parseFloat(row.qty) || 0;
      const mrp = parseFloat(row.mrp) || 0;
      
      if (row.isPack) {
        row.total = parseFloat((qty * mrp).toFixed(2));
      } else {
        // Loose items sale logic based on divisor packing
        const units = qty;
        const totalPacks = units / row.pack_size;
        row.total = parseFloat((totalPacks * mrp).toFixed(2));
      }

      return newRows;
    });
  };

  const togglePackStatus = (index) => {
    setRows(prevRows => {
      const newRows = [...prevRows];
      const row = newRows[index];
      row.isPack = !row.isPack;
      
      // Recompute totals
      const qty = parseFloat(row.qty) || 0;
      const mrp = parseFloat(row.mrp) || 0;
      
      if (row.isPack) {
        row.total = parseFloat((qty * mrp).toFixed(2));
      } else {
        const units = qty;
        const totalPacks = units / row.pack_size;
        row.total = parseFloat((totalPacks * mrp).toFixed(2));
      }
      
      return newRows;
    });
  };

  const addRow = () => {
    setRows(prev => [...prev, { product: '', bid: '', mrp: 0, qty: 1, total: 0, isPack: true, unit_qty: 0, pack_size: 1 }]);
  };

  const removeRow = (index) => {
    if (rows.length === 1) return;
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  // Computations
  const totalAmt = parseFloat(rows.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0).toFixed(2));
  const gstAmount = parseFloat(((totalAmt * (parseFloat(gst) || 0)) / 100).toFixed(2));
  const discAmount = parseFloat(((totalAmt * (parseFloat(discount) || 0)) / 100).toFixed(2));
  const netTotal = parseFloat((totalAmt + gstAmount - discAmount).toFixed(2));
  const remMoney = parseFloat(Math.max(0, netTotal - (parseFloat(pmny) || 0)).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cid) {
      Swal.fire('Warning', 'Please select a customer first.', 'warning');
      return;
    }
    if (rows.some(r => !r.product || !r.qty)) {
      Swal.fire('Warning', 'Please complete all rows.', 'warning');
      return;
    }

    Swal.fire({
      title: 'Confirm Billing Checkout?',
      text: 'Are you sure you want to submit this billing checkout transaction?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Submit Invoice'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setSaving(true);

      const payload = {
        cid,
        discount,
        ttl_amt: totalAmt,
        net_ttl: netTotal,
        pmtd,
        psts,
        pmny: pmny || 0,
        rmny: remMoney,
        gst,
        product: rows.map(r => r.product),
        bid: rows.map(r => r.bid),
        mrp: rows.map(r => Number(r.mrp)),
        qty: rows.map(r => Number(r.qty)),
        total: rows.map(r => Number(r.total)),
        isPack: rows.map(r => String(r.isPack)),
        up: rows.map(r => {
          // unit price
          return r.isPack ? r.mrp : parseFloat((r.mrp / r.pack_size).toFixed(2));
        })
      };

      try {
        const response = await fetch('/api/sales', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        });
        const invoiceId = await response.text();

        if (invoiceId && !isNaN(invoiceId)) {
          Swal.fire({
            title: 'Success!',
            text: 'Invoice registered successfully.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          }).then(() => {
            navigate(`/admin/sale/invoice/${invoiceId}`);
          });
        } else {
          Swal.fire('Error', 'Failed to register invoice transaction.', 'error');
        }
      } catch (err) {
        Swal.fire('Error', 'Failed to connect to the server.', 'error');
      } finally {
        setSaving(false);
      }
    });
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Dynamic Sales &amp; Invoice Billing</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '24px' }}>
          
          {/* Customer Selection panel */}
          <div className="card" style={{ marginBottom: 0 }}>
            <h4 className="card-title text-primary">
              <FileSpreadsheet size={20} style={{ color: 'hsl(var(--primary))' }} /> Customer Credentials
            </h4>

            <div className="form-group">
              <label className="form-label">Select Customer <span className="text-danger">*</span></label>
              <select
                required
                value={cid}
                onChange={handleCustomerChange}
                className="form-input"
              >
                <option value="">-- Choose Customer --</option>
                {customers.map(c => (
                  <option key={c.cid} value={c.cid}>{c.cname}</option>
                ))}
              </select>
            </div>

            <FormInput
              label="Customer Contact Number"
              type="text"
              name="ccontact"
              value={ccontact}
              readOnly
              style={{ backgroundColor: 'rgba(0,0,0,0.03)', cursor: 'not-allowed' }}
            />

            <FormInput
              label="Customer Email Address"
              type="email"
              name="cemail"
              value={cemail}
              readOnly
              style={{ backgroundColor: 'rgba(0,0,0,0.03)', cursor: 'not-allowed' }}
            />
          </div>

          {/* Pricing & Checkout Methods */}
          <div className="card" style={{ marginBottom: 0 }}>
            <h4 className="card-title text-primary">
              <FileText size={20} style={{ color: 'hsl(var(--primary))' }} /> Checkout &amp; Totals
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormInput
                label="GST (%)"
                type="number"
                value={gst}
                onChange={(e) => setGst(e.target.value)}
                required
              />
              <FormInput
                label="Discount (%)"
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select
                  value={pmtd}
                  onChange={(e) => setPmtd(e.target.value)}
                  className="form-input"
                >
                  <option value="Cash">Cash</option>
                  <option value="Online">Online / UPI</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Payment Status</label>
                <select
                  value={psts}
                  onChange={(e) => setPsts(e.target.value)}
                  className="form-input"
                >
                  <option value="Paid">Fully Paid</option>
                  <option value="Pending">Pending / Debt</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormInput
                label="Paid Amount (&#8377;)"
                type="number"
                value={pmny}
                onChange={(e) => setPmny(e.target.value)}
                placeholder="0.00"
              />
              <div className="form-group">
                <label className="form-label">Remaining Balance (&#8377;)</label>
                <span className="form-input" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.03)', fontWeight: 700, color: remMoney > 0 ? 'hsl(var(--danger))' : 'inherit' }}>
                  {remMoney.toFixed(2)}
                </span>
              </div>
            </div>

            <div style={{ borderTop: '1px dashed hsl(var(--border))', paddingTop: '12px', marginTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                <span>Subtotal Value:</span>
                <span>&#8377; {totalAmt.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
                <span>GST Tax (+):</span>
                <span>&#8377; {gstAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
                <span>Discount Allowed (-):</span>
                <span>&#8377; {discAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.25rem', color: 'hsl(var(--primary))', marginTop: '8px' }}>
                <span>Net Billing Amount:</span>
                <span>&#8377; {netTotal.toFixed(2)}</span>
              </div>
            </div>

            {pmtd === 'Online' && (
              <div style={{
                marginTop: '16px',
                padding: '16px',
                border: '1.5px solid hsl(var(--primary))',
                borderRadius: 'var(--radius)',
                backgroundColor: 'hsla(var(--primary), 0.03)',
                textAlign: 'center',
                boxShadow: 'var(--shadow-sm)',
                animation: 'slideDropdown 0.25s ease-out'
              }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', color: 'hsl(var(--primary))', display: 'block', marginBottom: '8px', letterSpacing: '0.5px' }}>
                  Scan &amp; Pay Instant (PhonePe)
                </span>
                <div style={{
                  backgroundColor: '#fff',
                  padding: '10px',
                  borderRadius: '12px',
                  display: 'inline-block',
                  border: '1px solid hsl(var(--border))',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  marginBottom: '8px'
                }}>
                  <img 
                    src="/img/phonepe_qr.jpg" 
                    alt="PhonePe QR Code" 
                    style={{ width: '135px', height: '135px', display: 'block', margin: '0 auto', borderRadius: '4px', objectFit: 'contain' }} 
                  />
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'hsl(var(--text-main))' }}>
                  Raviraj
                </div>
                <div style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginTop: '2px', fontWeight: 600 }}>
                  Amount to Pay: <span style={{ color: 'hsl(var(--primary))', fontWeight: 800 }}>&#8377; {netTotal.toFixed(2)}</span>
                </div>
                
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  marginTop: '10px',
                  backgroundColor: 'hsl(var(--bg-card))',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid hsl(var(--border))'
                }}>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.82rem', fontWeight: 700, color: 'hsl(var(--text-main))' }}>7038265056@axl</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('7038265056@axl');
                      Swal.fire({
                        title: 'Copied!',
                        text: 'UPI ID has been copied to your clipboard.',
                        icon: 'success',
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 2000
                      });
                    }}
                    style={{
                      border: 'none',
                      background: 'none',
                      color: 'hsl(var(--primary))',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      padding: 0
                    }}
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Invoice builders rows */}
        <div className="card" style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h4 className="card-title text-primary" style={{ marginBottom: 0 }}>
              Invoice Items list
            </h4>
            <button type="button" onClick={addRow} className="btn btn-secondary btn-icon" style={{ padding: '8px 14px' }}>
              <Plus size={16} /> Add Row
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ minWidth: '950px' }}>
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Medicine Name</th>
                  <th style={{ width: '15%' }}>Batch ID</th>
                  <th style={{ width: '15%' }}>MRP</th>
                  <th style={{ width: '12%' }}>Selling Mode</th>
                  <th style={{ width: '10%' }}>Qty</th>
                  <th style={{ width: '14%', textAlign: 'right' }}>Total (&#8377;)</th>
                  <th style={{ width: '4%' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const selectedMed = medicines.find(m => String(m.id) === String(row.product));
                  const isLowStock = selectedMed && Number(selectedMed.qty) < 10;
                  
                  return (
                    <tr key={index}>
                      <td>
                        <select
                          required
                          value={row.product}
                          onChange={(e) => handleRowChange(index, 'product', e.target.value)}
                          className="form-input"
                          style={{ padding: '8px 10px' }}
                        >
                          <option value="">-- Choose Medicine --</option>
                          {medicines.map(m => (
                            <option key={m.id} value={m.id}>{m.pname} (Batch: {m.batchid} | Stock: {m.qty})</option>
                          ))}
                        </select>
                        {isLowStock && (
                          <span style={{ color: 'hsl(var(--warning))', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                            <AlertTriangle size={12} /> Low Stock Alert! Available Qty: {selectedMed.qty}
                          </span>
                        )}
                      </td>
                      <td>
                        <input
                          type="text"
                          readOnly
                          value={row.bid}
                          className="form-input"
                          style={{ padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.03)', cursor: 'not-allowed' }}
                        />
                      </td>
                      <td>
                        <span className="form-input" style={{ display: 'block', padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.03)', fontWeight: 600 }}>
                          &#8377; {row.mrp.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => togglePackStatus(index)}
                            className={`btn ${row.isPack ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '6px 12px', fontSize: '0.8rem', width: '100%' }}
                          >
                            {row.isPack ? 'Whole Pack' : 'Loose Tabs'}
                          </button>
                        </div>
                      </td>
                      <td>
                        <input
                          type="number"
                          required
                          value={row.qty}
                          onChange={(e) => handleRowChange(index, 'qty', e.target.value)}
                          className="form-input"
                          style={{ padding: '8px 10px' }}
                        />
                        {!row.isPack && selectedMed && (
                          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '2px', display: 'block' }}>
                            Pack contains: {row.pack_size} units
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, paddingRight: '12px', fontSize: '1.05rem' }}>
                        &#8377; {row.total.toFixed(2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={rows.length === 1}
                          onClick={() => removeRow(index)}
                          className="btn btn-danger btn-icon"
                          style={{ padding: '6px', opacity: rows.length === 1 ? 0.3 : 1 }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '24px' }}
          >
            <Save size={18} /> {saving ? 'Checking Out Invoice...' : 'Complete Checkout & Print Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
};
