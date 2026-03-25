import { useState, useEffect } from 'react';
import LiveOrders from '../shared/LiveOrders';
import ProcessHistory from './ProcessHistory';
import TransactionLedger from '../shared/TransactionLedger';
import StaffManagement from './StaffManagement';
import ShopManagement from './ShopManagement';
import AdminSettings from './AdminSettings';
import VendorBillUpload from '../vendor/VendorBillUpload';
import TicketTerminal from '../support/SupportDashboard'; // Reusing terminal component
import WorkerDirectory from './WorkerDirectory';
import SalaryManagement from './SalaryManagement';
import CashClearance from './CashClearance';
import API_BASE from '../../services/api';

export default function AdminDashboard({ view = 'home', user }) {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [timeframe, setTimeframe] = useState('all'); // today, month, all, custom

  useEffect(() => {
    fetch(`${API_BASE}/orders`).then(r => r.json()).then(setOrders);
    fetch(`${API_BASE}/users`).then(r => r.json()).then(setUsers);
  }, []);

  if (view === 'ops') {
    return <LiveOrders user={user} />;
  }

  if (view === 'workers') {
    return <WorkerDirectory users={users} orders={orders} />;
  }

  if (view === 'tickets') {
    return <TicketTerminal user={user} />;
  }

  if (view === 'history') {
    return <ProcessHistory user={user} />;
  }

  if (view === 'ledger') {
    return <TransactionLedger user={user} />;
  }

  if (view === 'users') {
    return <StaffManagement />;
  }

  if (view === 'shops') {
    return <ShopManagement />;
  }

  if (view === 'upload_bill') {
    return <VendorBillUpload user={user} />;
  }

  if (view === 'payroll') {
    return <SalaryManagement user={user} />;
  }

  if (view === 'cash') {
    return <CashClearance user={user} />;
  }

  if (view === 'settings') {
    return <AdminSettings />;
  }

  const getStatsOrders = () => {
    if (timeframe === 'all') return orders;

    const now = new Date();
    return orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      if (timeframe === 'today') {
        return orderDate.toDateString() === now.toDateString();
      }
      if (timeframe === 'month') {
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      }
      if (timeframe === 'custom' && startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        return orderDate >= start && orderDate <= end;
      }
      return true;
    });
  };

  const statsOrders = getStatsOrders();
  const activeOrders = orders.filter(o => ['pending', 'accepted', 'processing', 'ready', 'picked-up'].includes(o.status));
  const timeframeRevenue = statsOrders.reduce((acc, curr) => acc + (curr.billing?.serviceCharge || 0), 0);
  const timeframeCompleted = statsOrders.filter(o => o.status === 'delivered').length;

  return (
    <div className="animate-in">
      <div className="dashboard-header" style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Business Insights
          </h2>
          <p style={{ opacity: 0.6 }}>Operational traction and revenue growth</p>
        </div>

        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <div className="timeframe-chips" style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            {[
              { id: 'today', label: 'Day' },
              { id: 'month', label: 'Month' },
              { id: 'all', label: 'All Time' },
              { id: 'custom', label: 'Range' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTimeframe(t.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: timeframe === t.id ? 'var(--primary)' : 'transparent',
                  color: timeframe === t.id ? '#fff' : 'rgba(255,255,255,0.6)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  transition: 'all 0.3s ease'
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {timeframe === 'custom' && (
            <div className="animate-in" style={{ display: 'flex', gap: '8px', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '4px 12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="glass-input"
                style={{ fontSize: '0.8rem', padding: '4px', background: 'transparent', border: 'none', width: '120px' }}
              />
              <span style={{ opacity: 0.3 }}>→</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="glass-input"
                style={{ fontSize: '0.8rem', padding: '4px', background: 'transparent', border: 'none', width: '120px' }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="stat-box">
          <span className="nav-label">Period Volume</span>
          <div className="stat-val">{statsOrders.length}</div>
          <p className="text-muted" style={{ fontSize: '0.8rem' }}>Orders in selected timeframe</p>
        </div>
        <div className="stat-box" style={{ borderColor: 'var(--accent-orange)' }}>
          <span className="nav-label" style={{ color: 'var(--accent-orange)' }}>Active Flows</span>
          <div className="stat-val" style={{ color: 'var(--accent-orange)' }}>{activeOrders.length}</div>
          <p className="text-muted" style={{ fontSize: '0.8rem' }}>System active worldwide</p>
        </div>
        <div className="stat-box" style={{ borderColor: 'var(--accent-blue)' }}>
          <span className="nav-label" style={{ color: 'var(--accent-blue)' }}>Period Earnings</span>
          <div className="stat-val" style={{ color: 'var(--accent-blue)' }}>₹{timeframeRevenue.toLocaleString()}</div>
          <p className="text-muted" style={{ fontSize: '0.8rem' }}>{timeframeCompleted} completed orders</p>
        </div>
      </div>

      <div className="glass-form" style={{ marginTop: '30px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Growth Analytics</h3>
            <p style={{ fontSize: '0.85rem', opacity: 0.6 }}>Daily order volume (last 7 days)</p>
          </div>
          <div style={{ padding: '4px 12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800 }}>
            ↑ 24% UP
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '180px', paddingBottom: '20px', gap: '10px' }}>
          {[...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            const dateStr = d.toDateString();
            const count = orders.filter(o => new Date(o.createdAt).toDateString() === dateStr).length;
            const allDailyCounts = [...Array(7)].map((_, j) => {
              const dj = new Date();
              dj.setDate(dj.getDate() - (6 - j));
              return orders.filter(o => new Date(o.createdAt).toDateString() === dj.toDateString()).length;
            });
            const maxCount = Math.max(...allDailyCounts, 5);
            const height = (count / maxCount) * 100;

            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', height: '100%', justifyContent: 'flex-end' }}>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '40px',
                    height: `${height}%`,
                    background: 'linear-gradient(180deg, var(--primary), rgba(94, 114, 228, 0.1))',
                    borderRadius: '6px 6px 2px 2px',
                    transition: 'all 0.6s ease',
                    position: 'relative',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  {count > 0 && (
                    <span style={{ position: 'absolute', top: '-22px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.7rem', fontWeight: 800 }}>
                      {count}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.6rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {d.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass-form" style={{ maxWidth: '100%', marginTop: '30px', padding: 0 }}>
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Live Operations Feed</h3>
          <p style={{ fontSize: '0.85rem', opacity: 0.6 }}>Real-time tracking of active service requests</p>
        </div>

        <table className="premium-table">
          <thead>
            <tr>
              <th>Service & ID</th>
              <th>Customer</th>
              <th>Current Status</th>
              <th>Responsibility</th>
            </tr>
          </thead>
          <tbody>
            {activeOrders.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '60px', opacity: 0.5 }}>No active service flows currently in progress.</td></tr>
            ) : activeOrders.map(order => (
              <tr key={order._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '1.2rem' }}>{order.orderType === 'purchase' ? '🛒' : '📦'}</span>
                    <div>
                      <div style={{ fontWeight: 800 }}>#{order._id.toString().slice(-6).toUpperCase()}</div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>{order.orderType === 'purchase' ? 'Purchase Delivery' : 'Pickup & Drop'}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>{order.customerDetails?.name || 'Guest'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--accent-green)', fontWeight: 600 }}>{order.customerDetails?.phone}</div>
                </td>
                <td>
                  <span className={`status-pill ${order.status}`} style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 800 }}>
                    {order.orderType === 'logistics' 
                      ? (order.status === 'processing' ? '📍 Heading' : order.status === 'picked-up' ? '🚚 Shifting' : order.status) 
                      : (order.status === 'processing' ? '👨‍🍳 Preparing' : order.status === 'ready' ? '🎯 Ready' : order.status)}
                  </span>
                </td>
                <td>
                  <div style={{ color: order.assignedPartner ? 'var(--accent-green)' : 'var(--accent-orange)', fontWeight: 700 }}>
                    {order.assignedPartner?.name || '⚠️ Awaiting Partner'}
                  </div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>
                    {order.assignedPartner?.role || 'System unassigned'}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
