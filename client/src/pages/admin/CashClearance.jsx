import { useState, useEffect, useMemo } from 'react';
import API_BASE from '../../services/api';

/**
 * CashClearance Dashboard
 * Tracks cash collected from individual orders and allows marking them as cleared.
 */
export default function CashClearance({ user }) {
    const [orders, setOrders] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [clearAmount, setClearAmount] = useState('');
    const [note, setNote] = useState('');
    const [processing, setProcessing] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [ordersRes, txRes] = await Promise.all([
                fetch(`${API_BASE}/orders`),
                fetch(`${API_BASE}/transactions?type=cash_clearance`)
            ]);
            const [ordersData, txData] = await Promise.all([
                ordersRes.json(),
                txRes.json()
            ]);

            setOrders(ordersData.filter(o => o.status === 'delivered'));
            setTransactions(txData);
            setLoading(false);
        } catch (err) {
            console.error("Failed to load cash clearance data:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter orders to only show those NOT yet cleared in transactions
    const unclearedOrders = useMemo(() => {
        const clearedOrderIds = new Set(transactions.map(t => t.orderId?.toString()).filter(id => id));
        return orders.filter(o => !clearedOrderIds.has(o._id.toString()));
    }, [orders, transactions]);

    const handleClearance = async (e) => {
        e.preventDefault();
        const amt = Number(clearAmount);
        if (!selectedOrder || !amt) return;

        setProcessing(true);
        try {
            const res = await fetch(`${API_BASE}/transactions/adjust`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId: selectedOrder._id,
                    entityId: selectedOrder.assignedPartner?._id || selectedOrder.supportAgent?._id || selectedOrder.assignedVendor?._id,
                    amount: amt,
                    type: 'cash_clearance',
                    description: `Order Cash Cleared: #${selectedOrder._id.toString().slice(-6).toUpperCase()} - ${note || 'Standard Settlement'}`
                })
            });

            if (res.ok) {
                alert('Order cash marked as cleared!');
                setClearAmount('');
                setNote('');
                setSelectedOrder(null);
                fetchData();
            }
        } catch (err) {
            console.error('Clearance Error:', err);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div className="animate-in" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '30px' }}>
            <div className="glass-form" style={{ padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '30px' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Order Cash Clearance</h2>
                    <span style={{ fontSize: '0.8rem', opacity: 0.5 }}>{unclearedOrders.length} Pending Collections</span>
                </div>

                <div className="order-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {unclearedOrders.length === 0 ? (
                        <div style={{ padding: '60px', textAlign: 'center', opacity: 0.3 }}>
                            <h3>✅ All orders cleared!</h3>
                            <p>No pending cash collections found.</p>
                        </div>
                    ) : (
                        unclearedOrders.map(o => (
                            <div key={o._id} className="glass-card hover-lift" style={{
                                padding: '20px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: selectedOrder?._id === o._id ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.02)',
                                cursor: 'pointer',
                                border: selectedOrder?._id === o._id ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)'
                            }} onClick={() => {
                                setSelectedOrder(o);
                                setClearAmount(o.billing?.grandTotal || 0);
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '45px', height: '45px', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                        💰
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 800 }}>Order #{o._id.toString().slice(-6).toUpperCase()}</div>
                                        <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>
                                            Collected by: {o.assignedPartner?.name || o.supportAgent?.name || 'Unassigned'}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                            {o.customerDetails?.name} • {new Date(o.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.6rem', fontWeight: 900, opacity: 0.5, marginBottom: '4px' }}>CASH COLLECTED</div>
                                    <div style={{ fontSize: '1.3rem', fontWeight: 950, color: '#fbbf24' }}>
                                        ₹{(o.billing?.grandTotal || 0).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="glass-form" style={{ padding: '30px', height: 'fit-content', position: 'sticky', top: '20px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '25px' }}>Clear Collection</h3>

                {selectedOrder ? (
                    <form onSubmit={handleClearance} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ padding: '15px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                            <div style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '5px' }}>Clearing Order</div>
                            <div style={{ fontWeight: 800 }}>#{selectedOrder._id.toString().slice(-6).toUpperCase()}</div>
                            <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Collected by {selectedOrder.assignedPartner?.name || 'System'}</div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 800, opacity: 0.6, display: 'block', marginBottom: '8px' }}>FINAL AMOUNT RECEIVED (₹)</label>
                            <input
                                type="number"
                                className="glass-input"
                                placeholder="Enter amount..."
                                value={clearAmount}
                                onChange={e => setClearAmount(e.target.value)}
                                required
                                style={{ width: '100%', padding: '14px', fontSize: '1.2rem', fontWeight: 900 }}
                            />
                        </div>

                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 800, opacity: 0.6, display: 'block', marginBottom: '8px' }}>CLEARANCE NOTE</label>
                            <textarea
                                className="glass-input"
                                placeholder="Audit notes..."
                                value={note}
                                onChange={e => setNote(e.target.value)}
                                style={{ width: '100%', padding: '14px', minHeight: '80px' }}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-primary shadow-premium"
                            disabled={processing}
                            style={{ width: '100%', padding: '15px', borderRadius: '12px', background: 'var(--accent-green)', fontWeight: 800, fontSize: '1rem' }}
                        >
                            {processing ? 'Processing...' : `Confirm Clearance ₹${clearAmount || '0'}`}
                        </button>

                        <button type="button" className="btn-link" onClick={() => setSelectedOrder(null)} style={{ opacity: 0.5 }}>Cancel Selection</button>
                    </form>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px 20px', opacity: 0.4 }}>
                        <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>🧾</div>
                        <p style={{ fontSize: '0.9rem' }}>Select an uncleared order from the feed to mark its cash as received in office.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
