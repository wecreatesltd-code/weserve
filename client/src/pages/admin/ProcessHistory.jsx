import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

const ProcessHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await fetch(`${API_BASE}/orders`);
                const data = await response.json();
                setOrders(data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching process history:', error);
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const filteredOrders = orders.filter(order => {
        const term = searchTerm.toLowerCase();
        return (
            order._id.toString().toLowerCase().includes(term) ||
            order.customerDetails?.name?.toLowerCase().includes(term) ||
            order.customerDetails?.phone?.includes(term)
        );
    });

    const getStaffForStatus = (order, status) => {
        // Find the LATEST event in the timeline for this status
        const event = [...(order.timeline || [])]
            .reverse()
            .find(e => e.status === status || (status === 'accepted/declined' && ['accepted', 'declined'].includes(e.status)));

        if (!event || !event.updatedBy) return null;

        return (
            <div className="staff-cell">
                <div className="staff-name">{event.updatedBy.name}</div>
                <div className="staff-phone">{event.updatedBy.phone}</div>
                <div className="staff-time">{new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
        );
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>Generating Process Matrix...</p>
        </div>
    );

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Operational Flow Timeline
                    </h2>
                    <p style={{ opacity: 0.6 }}>End-to-end accountability matrix across all service stages</p>
                </div>

                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search ID, Name or Mobile..."
                        className="glass-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ minWidth: '300px' }}
                    />
                </div>
            </div>

            <div className="glass-form" style={{ maxWidth: '100%', padding: '0', overflowX: 'auto', borderRadius: '20px' }}>
                <table className="history-matrix">
                    <thead>
                        <tr>
                            <th style={{ minWidth: '200px' }}>Order ID & Customer</th>
                            <th>Accept / Decline</th>
                            <th>Start Processing</th>
                            <th>Ready for Delivery</th>
                            <th>Pickup</th>
                            <th>Delivered</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', opacity: 0.5 }}>{searchTerm ? 'No results found for your search.' : 'No processed orders in the system yet.'}</td></tr>
                        ) : filteredOrders.map(order => (
                            <tr key={order._id}>
                                <td className="order-main-cell">
                                    <div className="order-id">#{order._id.toString().slice(-6).toUpperCase()}</div>
                                    <div className="customer-name">{order.customerDetails?.name || 'Guest'}</div>
                                    <div className="customer-phone">{order.customerDetails?.phone}</div>
                                </td>

                                {/* 1. Accept/Decline */}
                                <td>{getStaffForStatus(order, 'accepted/declined') || <span className="wait-pill">PENDING</span>}</td>

                                {/* 2. Start Processing */}
                                <td>{getStaffForStatus(order, 'processing') || <span className="wait-pill">—</span>}</td>

                                {/* 3. Ready for Delivery */}
                                <td>{getStaffForStatus(order, 'ready') || <span className="wait-pill">—</span>}</td>

                                {/* 4. Pickup */}
                                <td>{getStaffForStatus(order, 'picked-up') || <span className="wait-pill">—</span>}</td>

                                {/* 5. Delivered */}
                                <td>{getStaffForStatus(order, 'delivered') || <span className="wait-pill">—</span>}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
                .history-matrix {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 0.9rem;
                    background: rgba(15, 23, 42, 0.2);
                }
                .history-matrix th {
                    text-align: left;
                    padding: 20px 15px;
                    background: rgba(255, 255, 255, 0.03);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    color: var(--primary);
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    font-size: 0.75rem;
                }
                .history-matrix td {
                    padding: 15px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                    vertical-align: top;
                }
                .history-matrix tr:hover {
                    background: rgba(255, 255, 255, 0.02);
                }
                
                .order-main-cell .order-id {
                    color: var(--primary);
                    font-weight: 800;
                    margin-bottom: 4px;
                }
                .order-main-cell .customer-name {
                    font-weight: 600;
                }
                .order-main-cell .customer-phone {
                    font-size: 0.8rem;
                    opacity: 0.5;
                }

                .staff-cell {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }
                .staff-name {
                    font-weight: 700;
                    color: #fff;
                }
                .staff-phone {
                    font-size: 0.75rem;
                    color: var(--accent-green);
                    font-weight: 600;
                }
                .staff-time {
                    font-size: 0.7rem;
                    opacity: 0.4;
                    font-style: italic;
                }

                .wait-pill {
                    font-size: 0.7rem;
                    opacity: 0.3;
                    letter-spacing: 1px;
                }

                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(99, 102, 241, 0.1);
                    border-top-color: var(--primary);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 300px;
                    gap: 15px;
                }
            `}</style>
        </div>
    );
};

export default ProcessHistory;
