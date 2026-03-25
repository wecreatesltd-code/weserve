import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';


const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchHistory = async () => {
        try {
            const response = await fetch(`${API_BASE}/orders`);
            const data = await response.json();
            // Show only completed/delivered or declined orders in history
            setOrders(data.filter(order => ['delivered', 'completed', 'declined'].includes(order.status)));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching history:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    if (loading) return <div className="loading">Loading history...</div>;

    return (
        <div className="animate-in">
            <div className="dashboard-header">
                <h2>Order History</h2>
                <p>Review past transactions and completed requests</p>
            </div>

            <div className="glass-form" style={{ maxWidth: '100%', marginTop: '20px' }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Customer</th>
                            <th>Service</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center' }}>No history found</td></tr>
                        ) : orders.map(order => (
                            <tr key={order._id}>
                                <td><span style={{ fontSize: '0.7rem', opacity: 0.6 }}>{order._id.slice(-6)}</span></td>
                                <td>{order.customerDetails?.name || 'Guest'}</td>
                                <td>{order.orderType?.toUpperCase()}</td>
                                <td>
                                    <span className={`status-pill ${order.status}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderHistory;
