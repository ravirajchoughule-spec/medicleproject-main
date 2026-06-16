import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Plus, Trash2, Save, FileText } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';

export const AddPurchase = () => {
  const [vendors, setVendors] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);
  const [vid, setVid] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  
  const [rows, setRows] = useState([
    { pname: '', packing: '', bid: '', exp: '', qty: '', ordered_qty: '', mrp: '', rate: '', amt: 0, item_gst: 0 }
  ]);

  const [disc, setDisc] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [upiId, setUpiId] = useState('');
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchActiveVendorsAndMedicines = async () => {
      try {
        const response = await fetch('/api/parties');
        const result = await response.json();
        if (result.success) {
          setVendors((result.data || []).filter(v => v.contract_status === 'active'));
        }

        const medResponse = await fetch('/api/stocks');
        const medResult = await medResponse.json();
        if (medResult.success) {
          setAllMedicines(medResult.p || []);
        }
      } catch (err) {
        console.error('Failed to load initial purchase data:', err);
      }
    };
    fetchActiveVendorsAndMedicines();
  }, []);

  const handleRowChange = (index, field, value) => {
    setRows(prevRows => {
      const newRows = [...prevRows];
      newRows[index][field] = value;
      
      if (field === 'qty' || field === 'rate') {
        const qty = parseFloat(newRows[index].qty) || 0;
        const rate = parseFloat(newRows[index].rate) || 0;
        newRows[index].amt = parseFloat((qty * rate).toFixed(2));
      }
      return newRows;
    });
  };

  const handlePnameChange = (index, value) => {
    handleRowChange(index, 'pname', value);
    
    const match = allMedicines.find(m => m.pname.toLowerCase() === value.toLowerCase());
    if (match) {
      setRows(prevRows => {
        const newRows = [...prevRows];
        newRows[index].bid = match.batchid || '';
        newRows[index].packing = match.packing || '';
        newRows[index].mrp = String(match.mrp) || '';
        newRows[index].rate = String(match.rate) || '';
        
        let normalizedExp = match.exp || '';
        if (normalizedExp && normalizedExp.length === 7) {
          normalizedExp = `${normalizedExp}-01`;
        }
        newRows[index].exp = normalizedExp;
        
        if (newRows[index].qty) {
          newRows[index].amt = parseFloat((Number(newRows[index].qty) * Number(match.rate)).toFixed(2));
        }
        return newRows;
      });
    }
  };

  const addRow = () => {
    setRows(prev => [...prev, { pname: '', packing: '', bid: '', exp: '', qty: '', ordered_qty: '', mrp: '', rate: '', amt: 0, item_gst: 0 }]);
  };

  const removeRow = (index) => {
    if (rows.length === 1) return;
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  const totalRaw = parseFloat(rows.reduce((sum, row) => sum + (parseFloat(row.amt) || 0), 0).toFixed(2));
  const gstAmount = parseFloat(rows.reduce((sum, row) => sum + ((parseFloat(row.amt) || 0) * (parseFloat(row.item_gst) || 0) / 100), 0).toFixed(2));
  const discAmount = parseFloat(((totalRaw * (parseFloat(disc) || 0)) / 100).toFixed(2));
  const netTotal = parseFloat((totalRaw + gstAmount - discAmount).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vid) {
      Swal.fire('Warning', 'Please select a supplier / party first.', 'warning');
      return;
    }
    if (rows.some(r => !r.pname || r.qty === '' || r.ordered_qty === '' || !r.rate || !r.mrp || !r.exp || !r.packing || !r.bid)) {
      Swal.fire('Warning', 'Please fill out all product rows completely.', 'warning');
      return;
    }
    if (rows.some(r => Number(r.qty) > Number(r.ordered_qty))) {
      Swal.fire('Warning', 'Received quantity cannot exceed ordered quantity.', 'warning');
      return;
    }
    if (paymentMethod === 'Online' && !upiId.trim()) {
      Swal.fire('Warning', 'Please enter the Transaction Reference ID or UPI ID for payment validation.', 'warning');
      return;
    }

    Swal.fire({
      title: 'Confirm Purchase Receipt?',
      text: 'Are you sure you want to register this purchase receipt invoice?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'hsl(var(--primary))',
      cancelButtonColor: 'hsl(var(--text-muted))',
      confirmButtonText: 'Yes, Confirm'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setSaving(true);

      const payload = {
        vid,
        date,
        ttl: totalRaw,
        disc,
        gst: gstAmount,
        net_ttl: netTotal,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        upi_id: upiId,
        pname: rows.map(r => r.pname),
        packing: rows.map(r => r.packing),
        bid: rows.map(r => r.bid),
        exp: rows.map(r => r.exp),
        qty: rows.map(r => Number(r.qty)),
        ordered_qty: rows.map(r => Number(r.ordered_qty)),
        pending_qty: rows.map(r => Math.max(0, Number(r.ordered_qty) - Number(r.qty))),
        mrp: rows.map(r => Number(r.mrp)),
        rate: rows.map(r => Number(r.rate)),
        amt: rows.map(r => Number(r.amt)),
        item_gst: rows.map(r => Number(r.item_gst))
      };

      try {
        const response = await fetch('/api/purchases', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        });
        const billId = await response.text();
        
        if (billId && !isNaN(billId)) {
          Swal.fire({
            title: 'Saved!',
            text: 'Purchase registered successfully.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          }).then(() => {
            navigate(`/admin/purchase/invoice/${billId}`);
          });
        } else {
          Swal.fire('Error', 'Server response error. Failed to save purchase.', 'error');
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
        <h2 className="page-title">Register Purchase Invoice</h2>
      </div>

      <form onSubmit={handleSubmit}>
        
        {/* Dynamic Items Panel */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h4 className="card-title text-primary" style={{ marginBottom: 0 }}>
              Purchased Medicine Items list
            </h4>
            <button type="button" onClick={addRow} className="btn btn-secondary btn-icon" style={{ padding: '8px 14px' }}>
              <Plus size={16} /> Add Row
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ minWidth: '1300px' }}>
              <thead>
                <tr>
                  <th style={{ width: '16%' }}>Product Name</th>
                  <th style={{ width: '9%' }}>Batch ID</th>
                  <th style={{ width: '8%' }}>Packing</th>
                  <th style={{ width: '7%' }}>Ordered Qty</th>
                  <th style={{ width: '7%' }}>Received Qty</th>
                  <th style={{ width: '6%' }}>Pending</th>
                  <th style={{ width: '10%' }}>MRP</th>
                  <th style={{ width: '10%' }}>Rate</th>
                  <th style={{ width: '8%' }}>GST (%)</th>
                  <th style={{ width: '11%' }}>Expiry Date</th>
                  <th style={{ width: '9%', textAlign: 'right' }}>Amt (Rate * Recv)</th>
                  <th style={{ width: '3%' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index}>
                    <td>
                      <CreatableSelect
                        required
                        options={Array.from(new Set(allMedicines.map(m => m.pname))).map(pname => ({ value: pname, label: pname }))}
                        value={row.pname ? { value: row.pname, label: row.pname } : null}
                        onChange={(option) => handlePnameChange(index, option ? option.value : '')}
                        placeholder="Medicine"
                        isClearable
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: base => ({ ...base, zIndex: 9999 }),
                          control: (base) => ({
                            ...base,
                            minWidth: '180px'
                          })
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        required
                        placeholder="e.g. B8972"
                        value={row.bid}
                        onChange={(e) => handleRowChange(index, 'bid', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '100px' }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 10 Tab"
                        value={row.packing}
                        onChange={(e) => handleRowChange(index, 'packing', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '90px' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        required
                        placeholder="Ordered"
                        value={row.ordered_qty}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleRowChange(index, 'ordered_qty', val);
                          if (!row.qty) {
                            handleRowChange(index, 'qty', val);
                          }
                        }}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '85px' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        required
                        placeholder="Received"
                        value={row.qty}
                        onChange={(e) => handleRowChange(index, 'qty', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '85px' }}
                      />
                    </td>
                    <td>
                      <span className="form-input" style={{ display: 'block', padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.03)', fontWeight: 700, color: 'hsl(var(--warning))', minWidth: '60px', textAlign: 'center' }}>
                        {Math.max(0, (Number(row.ordered_qty) || 0) - (Number(row.qty) || 0))}
                      </span>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="MRP"
                        value={row.mrp}
                        onChange={(e) => handleRowChange(index, 'mrp', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '100px' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="Rate"
                        value={row.rate}
                        onChange={(e) => handleRowChange(index, 'rate', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '100px' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="GST %"
                        value={row.item_gst}
                        onChange={(e) => handleRowChange(index, 'item_gst', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '80px' }}
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        required
                        value={row.exp}
                        onChange={(e) => handleRowChange(index, 'exp', e.target.value)}
                        className="form-input"
                        style={{ padding: '8px 10px', minWidth: '130px' }}
                      />
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, paddingRight: '12px', minWidth: '110px' }}>
                      &#8377; {row.amt.toFixed(2)}
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={rows.length === 1}
                        onClick={() => removeRow(index)}
                        className="btn btn-danger btn-icon"
                        style={{ padding: '6px', opacity: rows.length === 1 ? 0.3 : 1, minWidth: '32px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Consolidated Card */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h4 className="card-title text-primary" style={{ borderBottom: '1px solid hsl(var(--border))', paddingBottom: '12px', marginBottom: '20px' }}>
             Party & Checkout Details
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            
            {/* Vendor Details */}
            <div style={{ marginBottom: 0 }}>
              
              <div className="form-group">
                <label className="form-label">Select Supplier / Party <span className="text-danger">*</span></label>
                <Select
                  required
                  options={vendors.map(v => ({ value: v.id, label: v.name }))}
                  value={vid ? { value: vid, label: vendors.find(v => v.id == vid)?.name } : null}
                  onChange={(option) => setVid(option ? option.value : '')}
                  placeholder="-- Choose Party --"
                  isSearchable
                  isClearable
                  menuPortalTarget={document.body}
                  styles={{
                    menuPortal: base => ({ ...base, zIndex: 9999 }),
                    control: (base) => ({
                      ...base,
                      borderColor: 'hsl(var(--border))',
                      padding: '2px',
                      borderRadius: 'var(--radius)',
                    })
                  }}
                />
              </div>

              <FormInput
                label="Purchase / Import Date"
                type="date"
                name="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            {/* Aggregations */}
            <div style={{ marginBottom: 0 }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <FormInput
                  label="Discount (%)"
                  type="number"
                  name="disc"
                  value={disc}
                  onChange={(e) => setDisc(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="form-input"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Online">Online / UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="form-input"
                  >
                    <option value="Paid">Fully Paid</option>
                    <option value="Pending">Pending / Debt</option>
                  </select>
                </div>
              </div>

              {paymentMethod === 'Online' && (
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
                    Pay Vendor Instant (PhonePe)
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
                      style={{ width: '120px', height: '120px', display: 'block', margin: '0 auto', borderRadius: '4px', objectFit: 'contain' }} 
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

                  <div style={{ marginTop: '12px' }}>
                    <FormInput
                      label="Transaction Ref / UPI ID"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Enter UPI Txn Reference ID"
                      style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                    />
                  </div>
                </div>
              )}

              <div style={{ marginTop: '12px', borderTop: '1px dashed hsl(var(--border))', paddingTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: 600 }}>
                  <span>Subtotal Sum:</span>
                  <span>&#8377; {totalRaw.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.88rem', color: 'hsl(var(--text-muted))' }}>
                  <span>Tax Added (GST):</span>
                  <span>+ &#8377; {gstAmount.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.88rem', color: 'hsl(var(--text-muted))' }}>
                  <span>Discount Allowed:</span>
                  <span>- &#8377; {discAmount.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.2rem', color: 'hsl(var(--primary))' }}>
                  <span>Net Total Payable:</span>
                  <span>&#8377; {netTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '24px' }}
        >
          <Save size={18} /> {saving ? 'Registering Purchase Receipt...' : 'Save Purchase Receipt & Print'}
        </button>
      </form>
    </div>
  );
};
