import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

const CustomerTrack = ({ user }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(`${API_BASE}/orders?phone=${user.phone}`);
                const data = await response.json();
                // Active statuses
                const active = data.filter(o => !['delivered', 'cancelled', 'declined'].includes(o.status));
                setOrders(active);
            } catch (err) {
                console.error('Fetch failed:', err);
            } finally {
                setLoading(false);
            }
        };
        if (user?.phone) fetchOrders();
    }, [user]);

    const getStatusInfo = (status, orderType) => {
        const isLogistics = orderType === 'logistics';
        const maps = {
            'pending': { color: '#f59e0b', label: 'Verifying Request', icon: '🔍' },
            'accepted': { color: '#10b981', label: isLogistics ? 'Shifting Task Accepted' : 'Accepted by Concierge', icon: '✅' },
            'processing': { color: '#3b82f6', label: isLogistics ? 'Partner Heading to Pickup' : 'In Preparation', icon: isLogistics ? '🚚' : '⚙️' },
            'ready': { color: '#8b5cf6', label: isLogistics ? 'Out for Delivery' : 'Ready for Dispatch', icon: '📦' },
            'picked-up': { color: '#6366f1', label: 'In Transit', icon: '🚚' },
            'delivered': { color: '#10b981', label: 'Delivered', icon: '✨' },
            'cancelled': { color: '#ef4444', label: 'Cancelled', icon: '❌' }
        };
        return maps[status] || { color: '#94a3b8', label: status.toUpperCase(), icon: '📋' };
    };

    if (loading) return <div style={{ padding: '80px', textAlign: 'center', opacity: 0.5 }}>Syncing with Concierge...</div>;

    if (orders.length === 0) {
        return (
            <div className="animate-in" style={{ padding: '80px', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📦</div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#1e293b' }}>No Active Tasks</h3>
                <p style={{ color: '#64748b', maxWidth: '400px', margin: '0 auto' }}>You don't have any requests in progress. Create a new one to get started!</p>
            </div>
        );
    }

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b' }}>Active Fulfillment</h2>
                <p style={{ color: '#64748b' }}>Real-time status of your ongoing requests.</p>
            </div>

            <div className="track-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }}>
                {orders.map(order => {
                    const info = getStatusInfo(order.status, order.orderType);
                    const isLogistics = order.orderType === 'logistics';
                    const items = order.purchaseDetails?.items || [];
                    const mainTitle = isLogistics
                        ? (order.logisticsDetails?.itemDescription || 'Logistics Request')
                        : (items.length > 0 ? items.join(', ') : (order.messageContent || 'Personal Request'));

                    return (
                        <div key={order._id} className="glass-form shadow-premium hover-lift" style={{
                            background: 'white',
                            padding: '35px',
                            borderRadius: '35px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '20px',
                            border: 'none',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '6px', height: '100%', background: info.color }}></div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                                        <span style={{ padding: '4px 12px', background: `${info.color}15`, color: info.color, borderRadius: '100px', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '1px' }}>
                                            {info.icon} {info.label}
                                        </span>
                                        <span style={{ fontSize: '0.8rem', opacity: 0.4 }}>#{order._id.toString().slice(-6)}</span>
                                    </div>
                                    <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#1e293b', marginBottom: '5px' }}>
                                        {mainTitle || 'Personal Request'}
                                    </h3>
                                    <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
                                        {isLogistics
                                            ? `From: ${order.logisticsDetails?.pickupAddress?.slice(0, 40)}... `
                                            : `Store: ${order.purchaseDetails?.preferredStore || 'Best Local Store'}`}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '1.2rem', fontWeight: '900', color: '#1e293b' }}>
                                        ₹{order.billing?.grandTotal || '---'}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>Estimated Billing</div>
                                </div>
                            </div>

                            <div className="order-metadata" style={{
                                display: 'flex',
                                gap: '30px',
                                padding: '20px 0',
                                borderTop: '1px solid rgba(0,0,0,0.05)',
                                marginTop: '10px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ opacity: 0.6 }}>📅</span>
                                    <div>
                                        <div style={{ fontSize: '0.7rem', opacity: 0.4, fontWeight: '800', textTransform: 'uppercase' }}>Placed</div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </div>
                                </div>
                                {order.assignedPartner && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ opacity: 0.6 }}>🛵</span>
                                        <div>
                                            <div style={{ fontSize: '0.7rem', opacity: 0.4, fontWeight: '800', textTransform: 'uppercase' }}>Partner</div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>En Route</div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* STEPS PREVIEW */}
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                {['pending', 'accepted', 'processing', 'ready', 'picked-up', 'delivered'].map((s, idx) => {
                                    const flow = ['pending', 'accepted', 'processing', 'ready', 'picked-up', 'delivered'];
                                    const currentIdx = flow.indexOf(order.status);
                                    const isDone = flow.indexOf(s) <= currentIdx;
                                    return (
                                        <div key={s} style={{
                                            flex: 1,
                                            height: '6px',
                                            background: isDone ? info.color : '#f1f5f9',
                                            borderRadius: '10px',
                                            opacity: isDone ? 1 : 0.5,
                                            transition: 'all 0.5s'
                                        }}></div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CustomerTrack;
