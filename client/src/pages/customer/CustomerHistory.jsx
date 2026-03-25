import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';


const CustomerHistory = ({ user }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(`${API_BASE}/orders?phone=${user.phone}`);
                const data = await response.json();
                // Finished statuses
                const finished = data.filter(o => ['delivered', 'cancelled', 'declined'].includes(o.status));
                setOrders(finished);
            } catch (err) {
                console.error('Fetch failed:', err);
            } finally {
                setLoading(false);
            }
        };
        if (user?.phone) fetchOrders();
    }, [user]);

    if (loading) return <div style={{ padding: '80px', textAlign: 'center', opacity: 0.5 }}>Syncing Ledger...</div>;

    if (orders.length === 0) {
        return (
            <div className="animate-in" style={{ padding: '80px', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📜</div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#1e293b' }}>No Past History</h3>
                <p style={{ color: '#64748b', maxWidth: '400px', margin: '0 auto' }}>Your completed requests will appear here once fulfilled.</p>
            </div>
        );
    }

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b' }}>Order History</h2>
                <p style={{ color: '#64748b' }}>A complete record of your past interactions.</p>
            </div>

            <div className="history-table-container shadow-premium" style={{
                background: 'white',
                borderRadius: '35px',
                overflow: 'hidden',
                border: 'none',
                overflowX: 'auto'
            }}>
                <table style={{ minWidth: '800px', width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                            <th style={{ padding: '25px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Request Portfolio</th>
                            <th style={{ padding: '25px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Date</th>
                            <th style={{ padding: '25px', textAlign: 'center', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Fullfillment Status</th>
                            <th style={{ padding: '25px', textAlign: 'right', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Billing</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order._id} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)', transition: 'all 0.3s' }} className="history-row">
                                <td style={{ padding: '25px' }}>
                                    <div style={{ fontWeight: '700', color: '#1e293b', marginBottom: '4px', fontSize: '1.05rem' }}>
                                        {order.orderType === 'logistics'
                                            ? `🚛 ${order.logisticsDetails?.itemDescription || 'Logistics Task'}`
                                            : `🛍️ ${order.purchaseDetails?.items?.length > 0
                                                ? (order.purchaseDetails.items[0] + (order.purchaseDetails.items.length > 1 ? ` +${order.purchaseDetails.items.length - 1} more` : ''))
                                                : (order.messageContent || 'Request')}`}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, letterSpacing: '0.5px' }}>ORD-#{order._id.toString().slice(-6).toUpperCase()}</div>
                                </td>
                                <td style={{ padding: '25px', color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>
                                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </td>
                                <td style={{ padding: '25px', textAlign: 'center' }}>
                                    <span style={{
                                        padding: '8px 16px',
                                        borderRadius: '100px',
                                        fontSize: '0.7rem',
                                        fontWeight: '800',
                                        background: order.status === 'delivered' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(244, 63, 94, 0.08)',
                                        color: order.status === 'delivered' ? '#059669' : '#e11d48',
                                        border: order.status === 'delivered' ? '1px solid rgba(16, 185, 129, 0.1)' : '1px solid rgba(244, 63, 94, 0.1)'
                                    }}>
                                        {order.status.toUpperCase()}
                                    </span>
                                </td>
                                <td style={{ padding: '25px', textAlign: 'right' }}>
                                    <div style={{ fontWeight: '900', color: '#0f172a', fontSize: '1.1rem' }}>₹{order.billing?.grandTotal?.toLocaleString() || '0'}</div>
                                    <div style={{ fontSize: '0.7rem', opacity: 0.4, fontWeight: '700' }}>TOTAL PAID</div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
                .history-row:hover {
                    background: #f8fafc;
                    transform: scale(1.002);
                }
            `}</style>
        </div>
    );
};

export default CustomerHistory;
