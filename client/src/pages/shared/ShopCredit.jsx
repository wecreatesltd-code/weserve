import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import API_BASE from '../../services/api';

/**
 * ShopCredit Dashboard - Time-Filtered Financial Audit
 * Aggregates mission earnings and settlements based on selective timeframes.
 */
export default function ShopCredit({ user }) {
    const [orders, setOrders] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterSearch, setFilterSearch] = useState('');
    
    // Filtering States
    const [timeframe, setTimeframe] = useState('all'); // all, today, week, month, custom
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Modal States
    const [showAdjustModal, setShowAdjustModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedShop, setSelectedShop] = useState(null);
    const [adjustmentForm, setAdjustmentForm] = useState({ amount: '', note: '', type: 'cr' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [ordersRes, txRes, shopsRes] = await Promise.all([
                fetch(`${API_BASE}/orders`),
                fetch(`${API_BASE}/transactions`),
                fetch(`${API_BASE}/shops`)
            ]);
            const [ordersData, txData, shopsData] = await Promise.all([
                ordersRes.json(),
                txRes.json(),
                shopsRes.json()
            ]);
            
            setOrders(ordersData);
            setTransactions(txData);
            setShops(shopsData);
            setLoading(false);
        } catch (err) {
            console.error("Failed to load shop credit logic:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter Logic Utility
    const isWithinTimeframe = (dateInput) => {
        if (timeframe === 'all') return true;
        const d = new Date(dateInput);
        const now = new Date();
        
        switch (timeframe) {
            case 'today':
                return d.toDateString() === now.toDateString();
            case 'week': {
                const oneWeekAgo = new Date();
                oneWeekAgo.setDate(now.getDate() - 7);
                return d >= oneWeekAgo;
            }
            case 'month':
                return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
            case 'custom': {
                if (!startDate || !endDate) return true;
                const start = new Date(startDate);
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                return d >= start && d <= end;
            }
            default: return true;
        }
    };

    // 1. Mission Aggregation: Filtered by Timeframe
    const shopLedger = useMemo(() => {
        return shops.map(shop => {
            const shopNameUpper = shop.name.trim().toUpperCase();
            
            // A. Mission earnings within timeframe
            const missionEarnings = [];
            orders.filter(o => o.status === 'delivered' && isWithinTimeframe(o.createdAt))
                .forEach(order => {
                    (order.bills || []).forEach(bill => {
                        if (bill.shopName?.trim().toUpperCase() === shopNameUpper) {
                            missionEarnings.push({
                                _id: `BILL-${order._id}-${bill.amount}`,
                                date: bill.uploadedAt || order.createdAt,
                                description: `Mission #${order._id.toString().slice(-6).toUpperCase()}`,
                                amount: bill.amount,
                                type: 'EARNING'
                            });
                        }
                    });
                });

            // B. Manual adjustments within timeframe
            const adjustments = transactions
                .filter(t => t.entityName?.trim().toUpperCase() === shopNameUpper && isWithinTimeframe(t.createdAt))
                .map(t => ({
                    _id: t._id,
                    date: t.createdAt,
                    description: t.description,
                    amount: t.amount,
                    type: 'MANUAL'
                }));

            const billTotal = missionEarnings.reduce((acc, b) => acc + b.amount, 0);
            const adjustTotal = adjustments.reduce((acc, t) => acc + t.amount, 0);
            const balance = billTotal + adjustTotal;

            const history = [...missionEarnings, ...adjustments].sort((a,b) => new Date(b.date) - new Date(a.date));

            return {
                id: shop._id,
                name: shop.name,
                phone: shop.contactPhone,
                balance,
                history,
                lastActivity: history[0] || null
            };
        });
    }, [shops, orders, transactions, timeframe, startDate, endDate]);

    const filteredShops = useMemo(() => {
        return shopLedger.filter(s => 
            s.name?.toLowerCase().includes(filterSearch.toLowerCase()) || 
            s.phone?.includes(filterSearch)
        ).sort((a,b) => b.balance - a.balance);
    }, [shopLedger, filterSearch]);

    const stats = useMemo(() => ({
        totalCreditInPeriod: shopLedger.reduce((acc, curr) => acc + curr.balance, 0),
        payoutCount: shopLedger.filter(s => s.balance > 0).length,
        shopCount: shops.length
    }), [shopLedger, shops]);

    // Handlers
    const handleAdjustSubmit = async (e) => {
        e.preventDefault();
        if (!selectedShop || !adjustmentForm.amount) return;
        setIsSubmitting(true);
        try {
            const amt = Number(adjustmentForm.amount);
            const isDebit = adjustmentForm.type === 'dr'; 
            const payload = {
                amount: isDebit ? -Math.abs(amt) : Math.abs(amt),
                type: 'adjustment',
                description: adjustmentForm.note || `Manual adjustment for ${selectedShop.name}`,
                customEntityName: selectedShop.name
            };
            const res = await fetch(`${API_BASE}/transactions/adjust`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setShowAdjustModal(false);
                setAdjustmentForm({ amount: '', note: '', type: 'cr' });
                fetchData();
            }
        } catch (err) { console.error(err); } 
        finally { setIsSubmitting(false); }
    };

    const settleShop = async (shop) => {
        if (shop.balance <= 0) return;
        if (!window.confirm(`Settle ₹${shop.balance.toLocaleString()} for ${shop.name}?`)) return;
        try {
            await fetch(`${API_BASE}/transactions/adjust`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: -shop.balance,
                    type: 'payout_vendor',
                    description: `Settlement for period: ${timeframe.toUpperCase()}`,
                    customEntityName: shop.name
                })
            });
            fetchData();
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            {/* 1. Statistics Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid #10b981', background: 'rgba(16, 185, 129, 0.05)' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#10b981', textTransform: 'uppercase', marginBottom: '8px' }}>Period Credit Payable</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff' }}>₹{stats.totalCreditInPeriod.toLocaleString()}</div>
                    <p style={{ fontSize: '0.7rem', opacity: 0.4, marginTop: '5px' }}>NET DUES IN SELECTED TIMEFRAME</p>
                </div>
                <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid #3b82f6', background: 'rgba(59, 130, 246, 0.05)' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#3b82f6', textTransform: 'uppercase', marginBottom: '8px' }}>Pending Shops</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff' }}>{stats.payoutCount}</div>
                    <p style={{ fontSize: '0.7rem', opacity: 0.4, marginTop: '5px' }}>ENTITIES WITH UNSETTLED PERIOD BALANCE</p>
                </div>
            </div>

            {/* 2. Advanced Filters */}
            <div className="glass-form" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                <div className="timeframe-chips" style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '5px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    {[{id: 'today', label: 'Day'}, {id: 'week', label: 'Week'}, {id: 'month', label: 'Month'}, {id: 'all', label: 'All Time'}, {id: 'custom', label: 'Range'}].map(t => (
                        <button key={t.id} onClick={() => setTimeframe(t.id)} style={{ padding: '10px 18px', borderRadius: '10px', border: 'none', background: timeframe === t.id ? 'var(--primary)' : 'transparent', color: timeframe === t.id ? '#fff' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, transition: '0.3s' }}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {timeframe === 'custom' && (
                    <div className="animate-in" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="glass-input" style={{ fontSize: '0.8rem', padding: '10px' }} />
                        <span style={{ opacity: 0.3 }}>→</span>
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="glass-input" style={{ fontSize: '0.8rem', padding: '10px' }} />
                    </div>
                )}

                <div style={{ position: 'relative', width: '280px' }}>
                    <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }}>🔍</span>
                    <input className="glass-input" placeholder="Search Shop..." value={filterSearch} onChange={e => setFilterSearch(e.target.value)} style={{ width: '100%', paddingLeft: '45px', fontSize: '0.85rem' }} />
                </div>
            </div>

            {/* 3. Simplified Shop Table */}
            <div className="glass-form" style={{ maxWidth: '100%', padding: 0, overflow: 'hidden' }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th style={{ paddingLeft: '30px' }}>PARTNER SHOP</th>
                            <th>PERIOD ACTIVITY</th>
                            <th style={{ textAlign: 'right' }}>CREDIT BALANCE ({timeframe.toUpperCase()})</th>
                            <th style={{ textAlign: 'center' }}>OPERATIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredShops.map(shop => (
                            <tr key={shop.id} className="hover-lift" style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                <td style={{ paddingLeft: '30px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🏪</div>
                                        <div>
                                            <div style={{ fontWeight: 800, color: '#fff' }}>{shop.name}</div>
                                            <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>{shop.phone}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    {shop.lastActivity ? (
                                        <div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{shop.lastActivity.description}</div>
                                            <div style={{ fontSize: '0.65rem', opacity: 0.4 }}>{new Date(shop.lastActivity.date).toLocaleDateString()}</div>
                                        </div>
                                    ) : <span style={{ opacity: 0.2, fontSize: '0.8rem' }}>No activity in period</span>}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    <div style={{ 
                                        padding: '10px 18px', borderRadius: '12px', display: 'inline-block',
                                        background: shop.balance > 0 ? 'rgba(16, 185, 129, 0.1)' : (shop.balance < 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.02)'),
                                        color: shop.balance > 0 ? '#10b981' : (shop.balance < 0 ? '#fca5a5' : '#94a3b8'),
                                        fontWeight: 950, fontSize: '1.1rem'
                                    }}>
                                        ₹{Math.abs(shop.balance).toLocaleString()} <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{shop.balance >= 0 ? 'CR' : 'DR'}</span>
                                    </div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                        <button className="btn-primary" onClick={() => { setSelectedShop(shop); setShowAdjustModal(true); }} style={{ padding: '8px 15px', fontSize: '0.75rem', borderRadius: '8px' }}>ADJUST</button>
                                        <button className="btn-primary" onClick={() => settleShop(shop)} disabled={shop.balance <= 0} style={{ background: 'var(--accent-green)', padding: '8px 15px', fontSize: '0.75rem', borderRadius: '8px', opacity: shop.balance <= 0 ? 0.3 : 1 }}>SETTLE</button>
                                        <button className="btn-primary" onClick={() => { setSelectedShop(shop); setShowHistoryModal(true); }} style={{ padding: '8px 12px', background: 'transparent', opacity: 0.5 }}>📜</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredShops.length === 0 && <div style={{ padding: '80px', textAlign: 'center', opacity: 0.3 }}>NO REGISTRY DATA AVAILABLE</div>}
            </div>

            {/* Portal Modals (Adjust/History) - Implementation remains identical to previous version for stability */}
            {showAdjustModal && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(5, 10, 25, 0.85)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card animate-in" style={{ width: '100%', maxWidth: '400px', padding: '35px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px' }}>
                            <h3 style={{ margin: 0 }}>Adjustment: {selectedShop?.name}</h3>
                            <button onClick={() => setShowAdjustModal(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>
                        <form onSubmit={handleAdjustSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <button type="button" onClick={() => setAdjustmentForm({...adjustmentForm, type: 'cr'})} style={{ padding: '15px', borderRadius: '12px', background: adjustmentForm.type === 'cr' ? '#10b981' : 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', fontWeight: 900 }}>CREDIT (+)</button>
                                <button type="button" onClick={() => setAdjustmentForm({...adjustmentForm, type: 'dr'})} style={{ padding: '15px', borderRadius: '12px', background: adjustmentForm.type === 'dr' ? '#ef4444' : 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', fontWeight: 900 }}>DEBIT (-)</button>
                            </div>
                            <input type="number" className="glass-input" required value={adjustmentForm.amount} onChange={e => setAdjustmentForm({...adjustmentForm, amount: e.target.value})} placeholder="Amount (₹)" style={{ width: '100%', fontSize: '1.5rem', textAlign: 'center', padding: '15px' }} />
                            <textarea className="glass-input" required value={adjustmentForm.note} onChange={e => setAdjustmentForm({...adjustmentForm, note: e.target.value})} placeholder="Reason..." style={{ width: '100%', padding: '15px', minHeight: '80px' }} />
                            <button className="btn-primary" disabled={isSubmitting} style={{ padding: '18px', background: 'var(--primary)', fontWeight: 950 }}>{isSubmitting ? 'WORKING...' : `PROCESS ENTRY`}</button>
                        </form>
                    </div>
                </div>, 
                document.body
            )}

            {showHistoryModal && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(5, 10, 25, 0.9)', backdropFilter: 'blur(30px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card animate-in" style={{ width: '100%', maxWidth: '600px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                        <div style={{ padding: '25px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <h3 style={{ margin: 0 }}>Period Statement: {selectedShop?.name}</h3>
                            <button onClick={() => setShowHistoryModal(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem' }}>&times;</button>
                        </div>
                        <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '20px' }}>
                            {selectedShop?.history.map(t => (
                                <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', marginBottom: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{t.description}</div>
                                        <div style={{ fontSize: '0.7rem', opacity: 0.4 }}>{new Date(t.date).toLocaleString()}</div>
                                    </div>
                                    <div style={{ fontWeight: 950, color: t.type === 'EARNING' ? '#10b981' : (t.amount >= 0 ? '#10b981' : '#f87171') }}>{t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString()}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
