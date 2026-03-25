import { useState, useEffect } from 'react';
import LiveOrders from '../shared/LiveOrders';
import OrderHistory from './OrderHistory';
import Earnings from './Earnings';
import VendorBillUpload from './VendorBillUpload';
import '../../styles/Services.css';
import API_BASE from '../../services/api';


const VendorDashboard = ({ view = 'home', user }) => {
    const [stats, setStats] = useState({
        earnings: 0,
        pending: 0,
        completed: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch(`${API_BASE}/orders`);
                const orders = await response.json();

                const myOrders = orders.filter(o => (o.assignedVendor?._id || o.assignedVendor) === user._id);
                const pending = myOrders.filter(o => o.status === 'processing').length;
                const completed = myOrders.filter(o => o.status === 'delivered').length;
                const earnings = myOrders.reduce((acc, o) => acc + (o.billing?.itemTotal || 0), 0);

                setStats({ earnings, pending, completed });
            } catch (err) {
                console.error(err);
            }
        };
        fetchStats();
    }, [user._id]);

    if (view === 'history') return <OrderHistory />;
    if (view === 'earnings') return <Earnings />;
    if (view === 'upload_bill') return <VendorBillUpload user={user} />;
    if (view === 'orders') return <LiveOrders user={user} />;

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Merchant Operations Hub
                        </h2>
                        <p style={{ opacity: 0.6 }}>Manage your shop and orders in real-time</p>
                    </div>
                    <div className="live-badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                        <span className="dot" style={{ background: '#3b82f6' }}></span> SHOP OPEN
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                <div className="glass-form hover-lift" style={{ padding: '30px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 900, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>TOTAL REVENUE</div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-green)' }}>₹{stats.earnings.toFixed(2)}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '10px' }}>Item costs generated</div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '30px', textAlign: 'center', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.1)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--accent-orange)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>PENDING PREP</div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-orange)' }}>{stats.pending}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '10px' }}>Awaiting merchant action</div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '30px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 900, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>COMPLETED SALES</div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900 }}>{stats.completed}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '10px' }}>Lifetime orders serviced</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                <div className="glass-form" style={{ padding: '40px', background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(0,0,0,0))' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📄</div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '15px' }}>Bill Management</h3>
                    <p style={{ opacity: 0.6, marginBottom: '30px', lineHeight: '1.6' }}>Upload purchase receipts and set final item totals for customer billing cycle.</p>
                    <button className="btn-primary shadow-premium" style={{ width: '100%', padding: '15px', borderRadius: '12px' }}>UPLOAD NEW BILL</button>
                </div>
                <div className="glass-form" style={{ padding: '40px', background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(0,0,0,0))' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🕒</div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '15px' }}>Order Archive</h3>
                    <p style={{ opacity: 0.6, marginBottom: '30px', lineHeight: '1.6' }}>Review your past sales history and verify payment status for completed deliveries.</p>
                    <button className="btn-primary shadow-premium" style={{ width: '100%', padding: '15px', borderRadius: '12px', background: 'var(--primary)' }}>VIEW HISTORY</button>
                </div>
            </div>
        </div>
    );
};

export default VendorDashboard;

