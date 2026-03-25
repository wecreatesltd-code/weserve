import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

const TransactionDetails = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch(`${API_BASE}/orders`)
            .then(r => r.json())
            .then(data => {
                // Only show orders that have billing info or are delivered/ready
                setOrders(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredOrders = orders.filter(o =>
        o.billing && (
            o._id.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.customerDetails?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    const totals = filteredOrders.reduce((acc, curr) => ({
        items: acc.items + (curr.billing?.itemTotal || 0),
        service: acc.service + (curr.billing?.serviceCharge || 0),
        grand: acc.grand + (curr.billing?.grandTotal || 0)
    }), { items: 0, service: 0, grand: 0 });

    if (loading) return <div className="loading">Calculating financials...</div>;

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Financial Transactions
                    </h2>
                    <p style={{ opacity: 0.6 }}>Revenue, service charges, and settlement tracking</p>
                </div>

                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search Order ID or Customer..."
                        className="glass-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ minWidth: '300px' }}
                    />
                </div>
            </div>

            <div className="dashboard-grid" style={{ marginBottom: '30px' }}>
                <div className="stat-box">
                    <span className="nav-label">Total Volume (Gross)</span>
                    <div className="stat-val">₹{totals.items.toLocaleString()}</div>
                    <p className="text-muted" style={{ fontSize: '0.8rem' }}>Total value of purchased items</p>
                </div>
                <div className="stat-box" style={{ borderColor: 'var(--accent-blue)' }}>
                    <span className="nav-label" style={{ color: 'var(--accent-blue)' }}>Service Revenue</span>
                    <div className="stat-val" style={{ color: 'var(--accent-blue)' }}>₹{totals.service.toLocaleString()}</div>
                    <p className="text-muted" style={{ fontSize: '0.8rem' }}>Net earnings from service charges</p>
                </div>
                <div className="stat-box" style={{ background: 'rgba(16, 185, 129, 0.05)', borderColor: 'var(--accent-green)' }}>
                    <span className="nav-label" style={{ color: 'var(--accent-green)' }}>Net Settled</span>
                    <div className="stat-val" style={{ color: 'var(--accent-green)' }}>₹{totals.grand.toLocaleString()}</div>
                    <p className="text-muted" style={{ fontSize: '0.8rem' }}>Grand total processed in system</p>
                </div>
            </div>

            <div className="glass-form" style={{ maxWidth: '100%', padding: '0', overflow: 'hidden' }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Date & ID</th>
                            <th>Customer</th>
                            <th>Items Total</th>
                            <th>Service Charge</th>
                            <th>Grand Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>{searchTerm ? 'No matching transactions found.' : 'No billing records available.'}</td></tr>
                        ) : filteredOrders.map(order => (
                            <tr key={order._id}>
                                <td>
                                    <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </div>
                                    <div style={{ fontWeight: 800 }}>
                                        #{order._id.toString().slice(-6).toUpperCase()}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: '600' }}>{order.customerDetails?.name || 'Guest'}</div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>{order.customerDetails?.phone}</div>
                                </td>
                                <td style={{ fontWeight: '600' }}>₹{order.billing?.itemTotal || 0}</td>
                                <td style={{ color: 'var(--accent-blue)', fontWeight: '600' }}>₹{order.billing?.serviceCharge || 0}</td>
                                <td style={{ color: 'var(--accent-green)', fontWeight: '800' }}>₹{order.billing?.grandTotal || 0}</td>
                                <td>
                                    <span className={`status-pill ${order.status}`} style={{ fontSize: '0.7rem' }}>
                                        {order.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
                .premium-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .premium-table th {
                    text-align: left;
                    padding: 20px;
                    background: rgba(255,255,255,0.03);
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                    color: var(--primary);
                    font-size: 0.8rem;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .premium-table td {
                    padding: 18px 20px;
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                }
                .premium-table tr:hover {
                    background: rgba(255,255,255,0.02);
                }
            `}</style>
        </div>
    );
};

export default TransactionDetails;
