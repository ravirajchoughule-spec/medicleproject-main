import React, { useState, useEffect } from 'react';
import { ShoppingBag, Eye, CheckCircle2, AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import Swal from 'sweetalert2';

export const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/admin/customer-orders');
      const result = await response.json();
      if (result.success) {
        setOrders(result.data || []);
      }
    } catch (err) {
      console.error('Failed to load customer orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const loadOrderDetail = async (orderId) => {
    setModalLoading(true);
    try {
      const response = await fetch(`/api/admin/customer-orders/${orderId}`);
      const result = await response.json();
      if (result.success) {
        setOrderDetail(result);
        setSelectedOrder(orderId);
      } else {
        Swal.fire('Error', 'Failed to retrieve order details.', 'error');
      }
    } catch (err) {
      console.error('Failed to load order specifications:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    Swal.fire({
      title: 'Update Order Status?',
      text: `Update this customer order to "${newStatus}"? This will automatically transmit a notification to the customer portal.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Update Status'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch('/api/admin/customer-orders/update-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId, order_status: newStatus })
          });
          const res = await response.json();
          if (res.success) {
            Swal.fire('Updated!', `Order status successfully transitioned to "${newStatus}".`, 'success');
            fetchOrders();
            // Reload modal if active
            if (selectedOrder === orderId) {
              loadOrderDetail(orderId);
            }
          } else {
            Swal.fire('Failed', res.message || 'Error updating order status.', 'error');
          }
        } catch (err) {
          Swal.fire('Error', 'Connection to server failed.', 'error');
        }
      }
    });
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Pending':
        return { backgroundColor: 'hsl(var(--warning-glow))', color: 'hsl(var(--warning))', fontWeight: 800 };
      case 'Confirmed':
      case 'Packed':
        return { backgroundColor: 'hsla(220, 90%, 56%, 0.15)', color: '#3b82f6', fontWeight: 800 };
      case 'Shipped':
      case 'Out For Delivery':
        return { backgroundColor: 'hsla(258, 90%, 66%, 0.15)', color: '#8b5cf6', fontWeight: 800 };
      case 'Delivered':
        return { backgroundColor: 'hsl(var(--success-glow))', color: 'hsl(var(--success))', fontWeight: 800 };
      case 'Cancelled':
        return { backgroundColor: 'hsla(350, 89%, 60%, 0.15)', color: '#f43f5e', fontWeight: 800 };
      default:
        return { backgroundColor: 'rgba(0,0,0,0.05)', color: '#64748b' };
    }
  };

  const headers = ['Order ID', 'Customer Name', 'Date', 'Payment', 'Total', 'Status', 'Actions'];
  const searchKeys = ['id', 'customer_name', 'order_date', 'payment_status', 'order_status', 'total_amount'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Loading online orders...</div>;
  }

  return (
    <div style={{ position: 'relative' }}>
      <div className="page-header">
        <h2 className="page-title">Online Customer Orders</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <ShoppingBag size={20} style={{ color: 'hsl(var(--primary))' }} /> Online Prescription Orders
        </h4>

        <DataTable
          headers={headers}
          data={orders}
          searchKeys={searchKeys}
          renderRow={(row) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 700 }}>#ORD-{row.id}</td>
              <td style={{ fontWeight: 600 }}>{row.customer_name}</td>
              <td>{new Date(row.order_date).toLocaleDateString()}</td>
              <td style={{ fontWeight: 700, color: row.payment_status === 'Paid' ? 'hsl(var(--success))' : 'hsl(var(--warning))' }}>
                {row.payment_status}
              </td>
              <td style={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
                &#8377; {Number(row.total_amount).toFixed(2)}
              </td>
              <td>
                <span style={{ 
                  display: 'inline-block', 
                  padding: '4px 10px', 
                  borderRadius: '100px', 
                  fontSize: '0.75rem',
                  ...getStatusBadgeStyle(row.order_status)
                }}>
                  {row.order_status}
                </span>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => loadOrderDetail(row.id)}
                    className="btn btn-secondary btn-icon" 
                    title="View Order Details"
                    style={{ padding: '6px' }}
                  >
                    <Eye size={14} />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Slide Modal Drawer */}
      {selectedOrder && orderDetail && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '450px',
          height: '100vh',
          backgroundColor: 'hsl(var(--bg-card))',
          borderLeft: '1px solid hsl(var(--border))',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideDropdown 0.3s ease-out'
        }}>
          
          {/* Header */}
          <div style={{
            padding: '20px',
            borderBottom: '1px solid hsl(var(--border))',
            display: 'flex',
            justifyContent: 'between',
            alignItems: 'center',
            backgroundColor: 'hsl(var(--bg-main))'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Order #ORD-{orderDetail.order.id}</h3>
              <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: 650 }}>
                {new Date(orderDetail.order.order_date).toLocaleString()}
              </span>
            </div>
            <button 
              onClick={() => setSelectedOrder(null)}
              style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex', color: 'hsl(var(--text-muted))' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div style={{ padding: '20px', flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Customer coordinates */}
            <div>
              <h5 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>Customer Details</h5>
              <div className="card" style={{ margin: 0, padding: '12px', fontSize: '0.88rem', border: '1px solid hsl(var(--border))' }}>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>{orderDetail.order.customer_name}</strong>
                <span style={{ display: 'block', color: 'hsl(var(--text-muted))', marginTop: '2px' }}>{orderDetail.order.customer_email}</span>
                <span style={{ display: 'block', color: 'hsl(var(--text-muted))', marginTop: '2px' }}>{orderDetail.order.customer_mobile}</span>
              </div>
            </div>

            {/* Delivery address */}
            <div>
              <h5 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>Shipping Destination</h5>
              {orderDetail.address ? (
                <div className="card" style={{ margin: 0, padding: '12px', fontSize: '0.88rem', border: '1px solid hsl(var(--border))', lineHeight: 1.5 }}>
                  <strong style={{ display: 'block', fontSize: '0.82rem', textTransform: 'uppercase', color: 'hsl(var(--primary))' }}>
                    {orderDetail.address.title} Address
                  </strong>
                  {orderDetail.address.address_line}, {orderDetail.address.city}, {orderDetail.address.state} - <strong>{orderDetail.address.pincode}</strong>
                </div>
              ) : (
                <span style={{ color: 'hsl(var(--danger))', fontWeight: 700, fontSize: '0.82rem' }}>Address details unavailable.</span>
              )}
            </div>

            {/* Order Items */}
            <div>
              <h5 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>Ordered Medicines</h5>
              <div className="card" style={{ margin: 0, padding: '12px', border: '1px solid hsl(var(--border))', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {orderDetail.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <div style={{ fontWeight: 600 }}>
                      {item.pname} <span style={{ color: 'hsl(var(--text-muted))', fontSize: '0.75rem', fontWeight: 'normal' }}>x{item.qty}</span>
                    </div>
                    <strong style={{ color: 'hsl(var(--text-main))' }}>&#8377; {item.total}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Scan */}
            <div>
              <h5 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>Payment &amp; Totals</h5>
              <div className="card" style={{ margin: 0, padding: '12px', border: '1px solid hsl(var(--border))', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Method:</span>
                  <strong>{orderDetail.order.payment_method}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Payment status:</span>
                  <strong style={{ color: orderDetail.order.payment_status === 'Paid' ? 'hsl(var(--success))' : 'hsl(var(--warning))' }}>
                    {orderDetail.order.payment_status}
                  </strong>
                </div>
                {orderDetail.order.upi_txn_id && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>UPI Reference ID:</span>
                    <strong style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'hsl(var(--primary))' }}>{orderDetail.order.upi_txn_id}</strong>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid hsl(var(--border))', paddingTop: '8px', marginTop: '4px' }}>
                  <span style={{ fontWeight: 700 }}>Invoice Net Total:</span>
                  <strong style={{ fontSize: '1.2rem', color: 'hsl(var(--primary))' }}>&#8377; {orderDetail.order.total_amount}</strong>
                </div>
              </div>
            </div>

            {/* Status updates action console */}
            {orderDetail.order.order_status !== 'Cancelled' && (
              <div>
                <h5 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>Administrative Action Console</h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {orderDetail.order.order_status === 'Pending' && (
                      <button 
                        onClick={() => handleUpdateStatus(orderDetail.order.id, 'Confirmed')}
                        className="btn" 
                        style={{ flexGrow: 1, backgroundColor: 'hsl(var(--success))', color: '#fff', fontSize: '0.8rem', fontWeight: 800 }}
                      >
                        Confirm Payment
                      </button>
                    )}
                    {orderDetail.order.order_status === 'Confirmed' && (
                      <button 
                        onClick={() => handleUpdateStatus(orderDetail.order.id, 'Shipped')}
                        className="btn" 
                        style={{ flexGrow: 1, backgroundColor: '#8b5cf6', color: '#fff', fontSize: '0.8rem', fontWeight: 800 }}
                      >
                        Ship Order
                      </button>
                    )}
                    {(orderDetail.order.order_status === 'Shipped' || orderDetail.order.order_status === 'Out For Delivery') && (
                      <button 
                        onClick={() => handleUpdateStatus(orderDetail.order.id, 'Delivered')}
                        className="btn" 
                        style={{ flexGrow: 1, backgroundColor: 'hsl(var(--primary))', color: '#fff', fontSize: '0.8rem', fontWeight: 800 }}
                      >
                        Mark as Delivered
                      </button>
                    )}
                    <button 
                      onClick={() => handleUpdateStatus(orderDetail.order.id, 'Cancelled')}
                      className="btn btn-secondary" 
                      style={{ border: '1px solid hsl(var(--danger))', color: 'hsl(var(--danger))', fontSize: '0.8rem', fontWeight: 850 }}
                    >
                      Cancel Order
                    </button>
                  </div>

                  {/* Flow select drop */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderTop: '1px solid hsl(var(--border))', paddingTop: '10px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Custom Status:</span>
                    <select
                      value={orderDetail.order.order_status}
                      onChange={(e) => handleUpdateStatus(orderDetail.order.id, e.target.value)}
                      style={{ flexGrow: 1, padding: '8px', borderRadius: '6px', border: '1px solid hsl(var(--border))', fontSize: '0.82rem', fontWeight: 650 }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Packed">Packed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out For Delivery">Out For Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
