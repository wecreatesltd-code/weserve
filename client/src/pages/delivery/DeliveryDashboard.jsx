import { useState, useEffect } from 'react';
import LiveOrders from '../shared/LiveOrders';
import DeliveryRoutes from './DeliveryRoutes';
import MyWallet from './MyWallet';
import API_BASE from '../../services/api';



const DeliveryDashboard = ({ view = 'home', user }) => {
    const [stats, setStats] = useState({
        wallet: 0,
        completed: 0,
        active: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch(`${API_BASE}/orders`);
                const orders = await response.json();

                const myOrders = orders.filter(o => (o.assignedPartner?._id || o.assignedPartner) === user._id);
                const completed = myOrders.filter(o => o.status === 'delivered').length;
                const active = myOrders.filter(o => ['processing', 'picked-up'].includes(o.status)).length;
                const wallet = myOrders.reduce((acc, o) => acc + (o.billing?.serviceCharge || 0), 0) * 0.1; // 10% commission example

                setStats({ wallet, completed, active });
            } catch (err) {
                console.error(err);
            }
        };
        fetchStats();
    }, [user._id]);

    if (view === 'route') return <DeliveryRoutes />;
    if (view === 'payouts') return <MyWallet user={user} />;
    if (view === 'orders') return <LiveOrders user={user} />;

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Partner Command Center
                        </h2>
                        <p style={{ opacity: 0.6 }}>Ready for the next delivery dispatch?</p>
                    </div>
                    <div className="live-badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                        <span className="dot" style={{ background: '#3b82f6' }}></span> ONLINE
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                <div className="glass-form hover-lift" style={{ padding: '30px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 900, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>LOGISTICS WALLET</div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-green)' }}>₹{stats.wallet.toFixed(2)}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '10px' }}>Available for withdrawal</div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '30px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 900, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>TASK VELOCITY</div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900 }}>{stats.completed}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '10px' }}>Successfully delivered</div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '30px', textAlign: 'center', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>ACTIVE PIPELINE</div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.active}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '10px' }}>Currently in transit</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                <div className="glass-form" style={{ padding: '40px', background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(0,0,0,0))' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🛣️</div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '15px' }}>Optimized Routes</h3>
                    <p style={{ opacity: 0.6, marginBottom: '30px', lineHeight: '1.6' }}>View your assigned pickups and deliveries mapped for maximum fuel efficiency.</p>
                    <button className="btn-primary shadow-premium" style={{ width: '100%', padding: '15px', borderRadius: '12px' }}>OPEN MAP ENGINE</button>
                </div>
                <div className="glass-form" style={{ padding: '40px', background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(0,0,0,0))' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📱</div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '15px' }}>Live Task Terminal</h3>
                    <p style={{ opacity: 0.6, marginBottom: '30px', lineHeight: '1.6' }}>The heartbeat of your workload. Accept new requests and update shipment status.</p>
                    <button className="btn-primary shadow-premium" style={{ width: '100%', padding: '15px', borderRadius: '12px', background: 'var(--accent-blue)' }}>LAUNCH TERMINAL</button>
                </div>
            </div>
        </div>
    );
};

export default DeliveryDashboard;

