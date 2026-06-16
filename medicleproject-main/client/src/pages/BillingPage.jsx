import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet, Plus, Trash2, Save, FileText } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import Swal from 'sweetalert2';
import Select from 'react-select';

export const BillingPage = () => {
  const [customers, setCustomers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);

  const [cid, setCid] = useState('');
  const [ccontact, setCcontact] = useState('');
  const [cemail, setCemail] = useState('');

  const [rows, setRows] = useState([
    { product: '', qty: 1, mrp: 0, total: 0, isPack: true, pack_size: 1, item_gst: 0 }
  ]);

  const [discount, setDiscount] = useState('');
  const [pmtd, setPmtd] = useState('Cash');
  const [psts, setPsts] = useState('Paid');
  const [pmny, setPmny] = useState('');
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCustomersAndMeds = async () => {
      try {
        const custRes = await fetch('/api/customers');
        const custData = await custRes.json();
        if (custData.success) {
          setCustomers(custData.clist || []);
        }

        const medRes = await fetch('/api/stocks');
        const medData = await medRes.json();
        if (medData.success) {
          const inStock = medData.p.filter(m => Number(m.qty) > 0);
          setAllMedicines(inStock);
          
          const uniqueNames = [];
          const uniqueMeds = [];
          for (let m of inStock) {
            if (!uniqueNames.includes(m.pname)) {
              uniqueNames.push(m.pname);
              uniqueMeds.push(m);
            }
          }
          setMedicines(uniqueMeds);
        }
      } catch (err) {
        console.error('Failed to load customers or medicines:', err);
      }
    };
    fetchCustomersAndMeds();
  }, []);

  const handleCustomerChange = (e) => {
    const selectedCid = e.target.value;
    setCid(selectedCid);
    const c = customers.find(x => String(x.cid) === String(selectedCid));
    if (c) {
      setCcontact(c.ccontact || '');
      setCemail(c.cemail || '');
    } else {
      setCcontact('');
      setCemail('');
    }
  };

  const handleProductChange = (index, value) => {
    setRows(prevRows => {
      const newRows = [...prevRows];
      newRows[index].product = value;
      
      const med = allMedicines.find(m => String(m.id) === String(value));
      if (med) {
        newRows[index].mrp = med.mrp;
        newRows[index].isPack = true;
        newRows[index].item_gst = med.gst || 0;
        
        let pSize = 1;
        if (med.packing) {
          const match = med.packing.match(/\d+/);
          if (match) pSize = parseInt(match[0], 10) || 1;
        }
        newRows[index].pack_size = pSize;
        
        newRows[index].total = Number(med.mrp) * Number(newRows[index].qty);
      } else {
        newRows[index].mrp = 0;
        newRows[index].total = 0;
      }
      return newRows;
    });
  };

  const handleRowChange = (index, field, value) => {
    setRows(prevRows => {
      const newRows = [...prevRows];
      newRows[index][field] = value;
      
      if (field === 'qty' || field === 'isPack') {
        const qty = Number(newRows[index].qty) || 1;
        const mrp = Number(newRows[index].mrp) || 0;
        const packSize = Number(newRows[index].pack_size) || 1;
        
        if (newRows[index].isPack) {
          newRows[index].total = mrp * qty;
        } else {
          const perUnit = mrp / packSize;
          newRows[index].total = perUnit * qty;
        }
      }
      return newRows;
    });
  };

  const addRow = () => {
    setRows(prev => [...prev, { product: '', qty: 1, mrp: 0, total: 0, isPack: true, pack_size: 1, item_gst: 0 }]);
  };

  const removeRow = (index) => {
    if (rows.length === 1) return;
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  const totalAmt = rows.reduce((acc, row) => acc + parseFloat(row.total || 0), 0);
  const gstAmount = rows.reduce((acc, row) => acc + ((parseFloat(row.total) || 0) * (parseFloat(row.item_gst) || 0) / 100), 0);
  const discAmount = (totalAmt * (parseFloat(discount) || 0)) / 100;
  const netTotal = totalAmt + gstAmount - discAmount;
  const remMoney = Math.max(0, netTotal - (parseFloat(pmny) || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cid) {
      Swal.fire('Warning', 'Please select a customer first.', 'warning');
      return;
    }
    if (rows.some(r => !r.product || Number(r.qty) <= 0)) {
      Swal.fire('Warning', 'Please select medicine and quantity for all rows.', 'warning');
      return;
    }

    if (paymentMethod === 'Online') {
        // Just checking if online was selected, but we don't have upiId for sales, we use pmny
    }

    Swal.fire({
      title: 'Confirm Checkout?',
      text: 'Are you sure you want to finalize this invoice?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Finalize',
      confirmButtonColor: 'hsl(var(--primary))'
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setSaving(true);
      
      const payload = {
        cid,
        discount: Number(discount) || 0,
        ttl_amt: totalAmt,
        net_ttl: netTotal,
        pmtd,
        psts,
        pmny: Number(pmny) || 0,
        rmny: remMoney,
        gst: gstAmount,
        product: rows.map(r => r.product),
        bid: rows.map(r => allMedicines.find(m => String(m.id) === String(r.product))?.batchid || ''),
        mrp: rows.map(r => Number(r.mrp)),
        qty: rows.map(r => Number(r.qty)),
        total: rows.map(r => Number(r.total)),
        isPack: rows.map(r => String(r.isPack)),
        item_gst: rows.map(r => Number(r.item_gst)),
        up: rows.map(r => {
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
        
        {/* Invoice builders rows */}
        <div className="card" style={{ marginBottom: '24px' }}>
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
                  <th style={{ width: '25%' }}>Medicine Name</th>
                  <th style={{ width: '12%' }}>Batch ID</th>
                  <th style={{ width: '12%' }}>MRP</th>
                  <th style={{ width: '12%' }}>Selling Mode</th>
                  <th style={{ width: '10%' }}>Qty</th>
                  <th style={{ width: '10%' }}>GST (%)</th>
                  <th style={{ width: '14%', textAlign: 'right' }}>Total (&#8377;)</th>
                  <th style={{ width: '5%' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const selectedMed = allMedicines.find(m => String(m.id) === String(row.product));
                  const isLowStock = selectedMed && Number(selectedMed.qty) < 10;
                  
                  return (
                    <tr key={index}>
                      <td>
                        <Select
                          required
                          options={allMedicines.map(m => ({ value: m.id, label: `${m.pname} | ${m.packing} | B:${m.batchid} | ₹${m.mrp}` }))}
                          value={row.product ? { value: row.product, label: selectedMed ? `${selectedMed.pname} | ${selectedMed.packing} | B:${selectedMed.batchid} | ₹${selectedMed.mrp}` : '' } : null}
                          onChange={(option) => handleProductChange(index, option ? option.value : '')}
                          placeholder="Search Medicine..."
                          isSearchable
                          isClearable
                          menuPortalTarget={document.body}
                          styles={{
                            menuPortal: base => ({ ...base, zIndex: 9999 }),
                            control: (base) => ({
                              ...base,
                              minWidth: '280px'
                            })
                          }}
                        />
                        {isLowStock && (
                          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--danger))', marginTop: '4px', display: 'block', fontWeight: 600 }}>
                            Low Stock! Only {selectedMed.qty} left.
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="form-input" style={{ display: 'block', padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.03)', fontWeight: 600 }}>
                          {selectedMed ? selectedMed.batchid : '--'}
                        </span>
                      </td>
                      <td>
                        <span className="form-input" style={{ display: 'block', padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.03)', fontWeight: 600 }}>
                          {selectedMed ? `₹ ${selectedMed.mrp}` : '--'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => handleRowChange(index, 'isPack', true)}
                            className={`btn ${row.isPack ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '6px 12px', fontSize: '0.8rem', flex: 1 }}
                          >
                            Pack
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRowChange(index, 'isPack', false)}
                            className={`btn ${!row.isPack ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '6px 12px', fontSize: '0.8rem', flex: 1 }}
                          >
                            Unit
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
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          required
                          placeholder="GST %"
                          value={row.item_gst}
                          onChange={(e) => handleRowChange(index, 'item_gst', e.target.value)}
                          className="form-input"
                          style={{ padding: '8px 10px' }}
                        />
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
        </div>

        {/* Consolidated Card */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h4 className="card-title text-primary" style={{ borderBottom: '1px solid hsl(var(--border))', paddingBottom: '12px', marginBottom: '20px' }}>
            Customer & Checkout Details
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            
            {/* Customer Selection panel */}
            <div style={{ marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label">Select Customer <span className="text-danger">*</span></label>
                <Select
                  required
                  options={customers.map(c => ({ value: c.cid, label: c.cname }))}
                  value={cid ? { value: cid, label: customers.find(c => String(c.cid) === String(cid))?.cname } : null}
                  onChange={(option) => handleCustomerChange({ target: { value: option ? option.value : '' } })}
                  placeholder="-- Choose Customer --"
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
            <div style={{ marginBottom: 0 }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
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
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '24px' }}
        >
          <Save size={18} /> {saving ? 'Checking Out Invoice...' : 'Complete Checkout & Print Invoice'}
        </button>
      </form>
    </div>
  );
};
