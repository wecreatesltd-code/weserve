import { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import API_BASE from '../../services/api';

/**
 * TransactionLedger V2 - Advanced Audit & Financial Compliance Module
 * Provides a high-fidelity record of all platform movements, combining Orders and Manual Transactions.
 */
const TransactionLedger = ({ user }) => {
    // Core Data States
    const [txItems, setTxItems] = useState([]);
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter States
    const [filterDate, setFilterDate] = useState('');
    const [filterSearch, setFilterSearch] = useState('');
    const [filterShop, setFilterShop] = useState('all');
    const [filterType, setFilterType] = useState('all');

    // Operational States
    const [showModal, setShowModal] = useState(false);
    const [manualType, setManualType] = useState('adjustment'); // 'revenue' or 'adjustment'
    const [manualForm, setManualForm] = useState({ entity: '', amount: '', note: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 1. Data Synchronization
    const fetchAllData = useCallback(async () => {
        setLoading(true);
        try {
            const [txRes, shopRes] = await Promise.all([
                fetch(`${API_BASE}/transactions`),
                fetch(`${API_BASE}/shops`)
            ]);
            
            const [txs, shopData] = await Promise.all([
                txRes.json(),
                shopRes.json()
            ]);

            setShops(shopData);

            // Directly map DB transactions to ledger entries
            const masterList = txs.map(t => {
                let category = 'Operational Adjustments';
                if (t.type === 'revenue' || t.type === 'cash_clearance') category = 'Direct Inflow (Credit)';
                if (t.type === 'payout_vendor') category = 'Shop Settlements (Debit)';
                if (t.type === 'payout_partner') category = 'Partner Commissions';
                if (t.type === 'payout_salary') category = 'Human Capital';
                
                return { ...t, category };
            }).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

            setTxItems(masterList);
        } catch (err) {
            console.error('[Financial Error] Failed to sync ledger:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // 2. Derived States & Analytics
    const filteredTxs = useMemo(() => {
        return txItems.filter(t => {
            const matchShop = filterShop === 'all' || t.metadata?.shopName === filterShop || t.entityName === filterShop;
            const matchDate = !filterDate || new Date(t.createdAt).toISOString().split('T')[0] === filterDate;
            const matchType = filterType === 'all' || t.type === filterType;
            
            const searchLower = filterSearch.toLowerCase();
            const matchSearch = !filterSearch || 
                t.entityName?.toLowerCase().includes(searchLower) ||
                t.description?.toLowerCase().includes(searchLower) ||
                t._id?.toLowerCase().includes(searchLower);

            return matchShop && matchDate && matchSearch && matchType;
        });
    }, [txItems, filterDate, filterShop, filterSearch, filterType]);

    const analytics = useMemo(() => {
        const revenue = filteredTxs
            .filter(t => t.type === 'revenue' || t.type === 'cash_clearance' || (t.type === 'adjustment' && t.amount > 0))
            .reduce((acc, t) => acc + t.amount, 0);
        
        const vendors = Math.abs(filteredTxs.filter(t => t.type === 'payout_vendor').reduce((acc, t) => acc + t.amount, 0));
        const partners = Math.abs(filteredTxs.filter(t => t.type === 'payout_partner').reduce((acc, t) => acc + t.amount, 0));
        const overhead = Math.abs(filteredTxs.filter(t => t.type === 'payout_salary' || (t.type === 'adjustment' && t.amount < 0)).reduce((acc, t) => acc + t.amount, 0));
        
        return { 
            revenue, vendors, partners, overhead,
            net: revenue - (vendors + partners + overhead)
        };
    }, [filteredTxs]);

    const displayItems = useMemo(() => {
        let runningBalance = 0;
        return [...filteredTxs].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
            .map(t => {
                runningBalance += t.amount;
                return { ...t, runningBalance };
            })
            .reverse();
    }, [filteredTxs]);

    // 3. Handlers
    const handleManualSubmit = async (e) => {
        e.preventDefault();
        const amt = Number(manualForm.amount);
        if (!manualForm.entity || !amt) return;

        setIsSubmitting(true);
        try {
            const res = await fetch(`${API_BASE}/transactions/adjust`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customEntityName: manualForm.entity,
                    amount: manualType === 'adjustment' ? -Math.abs(amt) : Math.abs(amt),
                    type: manualType,
                    description: manualForm.note || 'Manual Audit Adjustment'
                })
            });
            if (res.ok) {
                setShowModal(false);
                setManualForm({ entity: '', amount: '', note: '' });
                fetchAllData(); // Refresh via callback
            }
        } catch (err) {
            console.error('[Financial Error] Adjustment failed:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: '20px' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <p style={{ opacity: 0.5, fontWeight: 700, letterSpacing: '2px' }}>SYNCING CENTRAL AUDIT...</p>
        </div>
    );

    return (
        <div className="audit-ledger-container animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            {/* 1. Metric Executive Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                {[
                    { label: 'Total Revenue', value: analytics.revenue, color: '#10b981', sub: 'Gross Inflow' },
                    { label: 'Merchant Costs', value: analytics.vendors, color: '#f59e0b', sub: 'Vendor Payouts' },
                    { label: 'Logistics Costs', value: analytics.partners, color: '#ef4444', sub: 'Partner Payouts' },
                    { label: 'Corporate Overhead', value: analytics.overhead, color: '#8b5cf6', sub: 'Salaries & Admin' },
                    { label: 'Platform EBITDA', value: analytics.net, color: analytics.net >= 0 ? '#22c55e' : '#f87171', sub: 'Net Platform Margin', highlight: true }
                ].map((stat, i) => (
                    <div key={i} className="glass-card" style={{ 
                        padding: '24px', 
                        border: `1px solid ${stat.highlight ? (stat.value >= 0 ? 'rgba(34,197,94,0.3)' : 'rgba(248,113,113,0.3)') : 'rgba(255,255,255,0.05)'}`,
                        background: stat.highlight ? (stat.value >= 0 ? 'linear-gradient(135deg, rgba(34,197,94,0.1), transparent)' : 'linear-gradient(135deg, rgba(248,113,113,0.1), transparent)') : 'rgba(255,255,255,0.02)'
                    }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 900, color: stat.color, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>{stat.label}</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 950, color: '#fff', letterSpacing: '-1px' }}>₹{stat.value.toLocaleString()}</div>
                        <div style={{ fontSize: '0.6rem', opacity: 0.4, marginTop: '6px' }}>{stat.sub.toUpperCase()}</div>
                    </div>
                ))}
            </div>

            {/* 2. Command Bar (Filters & Actions) */}
            <div className="glass-form" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ flex: '2 1 300px', position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }}>🔍</span>
                        <input
                            className="glass-input"
                            placeholder="SEARCH ENTITY, MISSION #, OR DESCRIPTION..."
                            value={filterSearch}
                            onChange={e => setFilterSearch(e.target.value)}
                            style={{ width: '100%', padding: '14px 14px 14px 45px', fontSize: '0.8rem', fontWeight: 700 }}
                        />
                    </div>
                    
                    <div style={{ flex: '1 1 200px' }}>
                        <select className="glass-input" value={filterShop} onChange={e => setFilterShop(e.target.value)} style={{ width: '100%', padding: '14px', fontSize: '0.8rem', fontWeight: 700 }}>
                            <option value="all">ALL MERCHANT PARTNERS</option>
                            {shops.map(s => <option key={s._id} value={s.name} style={{ color: '#000' }}>{s.name.toUpperCase()}</option>)}
                        </select>
                    </div>

                    <div style={{ flex: '1 1 200px' }}>
                        <select className="glass-input" value={filterType} onChange={e => setFilterType(e.target.value)} style={{ width: '100%', padding: '14px', fontSize: '0.8rem', fontWeight: 700 }}>
                            <option value="all">ALL TRANSACTION TYPES</option>
                            <option value="revenue">CORE REVENUE</option>
                            <option value="cash_clearance">CASH CLEARANCE</option>
                            <option value="payout_vendor">MERCHANT PAYOUTS</option>
                            <option value="payout_partner">LOGISTICS PAYOUTS</option>
                            <option value="payout_salary">HR / SALARIES</option>
                            <option value="adjustment">ADJUSTMENTS</option>
                        </select>
                    </div>

                    <div style={{ flex: '0 0 160px' }}>
                        <input type="date" className="glass-input" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ width: '100%', padding: '14px', fontSize: '0.8rem', fontWeight: 700 }} />
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn-primary" onClick={() => { setManualType('revenue'); setShowModal(true); }} style={{ background: '#10b981', padding: '12px 24px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 900 }}>
                            + RECORD CREDIT
                        </button>
                        <button className="btn-primary" onClick={() => { setManualType('adjustment'); setShowModal(true); }} style={{ background: '#ef4444', padding: '12px 24px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 900 }}>
                            - RECORD DEBIT
                        </button>
                    </div>
                    <button className="btn-primary" onClick={() => { setFilterShop('all'); setFilterDate(''); setFilterSearch(''); setFilterType('all'); }} style={{ background: 'rgba(255,255,255,0.05)', padding: '12px 24px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 900 }}>
                        RESET FILTERS
                    </button>
                </div>
            </div>

            {/* 3. The Central Ledger (Paper-Style Table) */}
            <div style={{ background: '#ffffff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {/* Table Header */}
                <div style={{ background: '#1e293b', color: '#fff', padding: '18px 30px', display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) minmax(300px, 3fr) 140px 140px 160px', fontWeight: 800, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
                    <div>Date / Reference</div>
                    <div>Transaction Details & Category</div>
                    <div style={{ textAlign: 'right' }}>Debit (-)</div>
                    <div style={{ textAlign: 'right' }}>Credit (+)</div>
                    <div style={{ textAlign: 'right', paddingLeft: '20px', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>Running Balance</div>
                </div>

                {/* Table Body */}
                <div style={{ height: '550px', overflowY: 'auto', background: '#f8fafc' }}>
                    {displayItems.map((tx, idx) => (
                        <div key={tx._id} style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'minmax(120px, 1fr) minmax(300px, 3fr) 140px 140px 160px',
                            borderBottom: '1px solid #e2e8f0',
                            minHeight: '75px',
                            background: idx % 2 === 0 ? '#fff' : '#fdfdfd',
                            transition: 'hover 0.2s'
                        }} className="ledger-row">
                            <div style={{ padding: '20px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 900, color: '#1e293b' }}>{new Date(tx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.5px', marginTop: '4px' }}>#{tx._id.slice(-8).toUpperCase()}</div>
                            </div>

                            <div style={{ padding: '20px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '0.55rem', fontWeight: 900, background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>{tx.category}</span>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{tx.entityName}</div>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{tx.description}</div>
                            </div>

                            <div style={{ padding: '20px 30px', textAlign: 'right', color: '#ef4444', fontWeight: 800, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                {tx.amount < 0 ? `₹${Math.abs(tx.amount).toLocaleString()}` : '-'}
                            </div>

                            <div style={{ padding: '20px 30px', textAlign: 'right', color: '#10b981', fontWeight: 800, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                {tx.amount > 0 ? `₹${tx.amount.toLocaleString()}` : '-'}
                            </div>

                            <div style={{ padding: '20px 30px', textAlign: 'right', fontWeight: 900, color: '#1e293b', background: 'rgba(59, 130, 246, 0.03)', fontSize: '1.05rem', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                ₹{tx.runningBalance.toLocaleString()}
                            </div>
                        </div>
                    ))}
                    
                    {displayItems.length === 0 && (
                        <div style={{ padding: '100px', textAlign: 'center', opacity: 0.3, fontWeight: 900, color: '#1e293b', letterSpacing: '2px' }}>NO RECORDS FOUND FOR THIS FILTER</div>
                    )}
                </div>

                {/* Table Footer */}
                <div style={{ background: '#f1f5f9', borderTop: '2px solid #cbd5e1', padding: '20px 30px', display: 'grid', gridTemplateColumns: 'minmax(420px, 4fr) 140px 140px 160px', fontWeight: 950, color: '#1e293b' }}>
                    <div style={{ textAlign: 'right', fontSize: '0.8rem', opacity: 0.5, textTransform: 'uppercase', alignSelf: 'center', paddingRight: '20px' }}>Final Period Balance</div>
                    <div style={{ textAlign: 'right', color: '#ef4444', fontSize: '1.1rem' }}>₹{(analytics.vendors + analytics.partners + analytics.overhead).toLocaleString()}</div>
                    <div style={{ textAlign: 'right', color: '#10b981', fontSize: '1.1rem' }}>₹{analytics.revenue.toLocaleString()}</div>
                    <div style={{ textAlign: 'right', color: 'var(--primary)', fontSize: '1.3rem', alignSelf: 'center', borderLeft: '1px solid #cbd5e1', paddingLeft: '20px' }}>₹{analytics.net.toLocaleString()}</div>
                </div>
            </div>

            {/* Manual Entry Modal (Portaled) */}
            {showModal && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card animate-in" style={{ width: '100%', maxWidth: '500px', padding: '40px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 50px 100px rgba(0,0,0,0.8)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 950, color: '#fff', letterSpacing: '-0.5px' }}>{manualType === 'revenue' ? '📈 New Credit Entry' : '📉 New Debit Entry'}</h2>
                            <button onClick={() => setShowModal(false)} style={{ color: '#fff', background: 'rgba(255,255,255,0.05)', border: 'none', padding: '10px 15px', borderRadius: '10px', fontWeight: 900 }}>CLOSE</button>
                        </div>
                        <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                            <div>
                                <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#94a3b8', display: 'block', marginBottom: '10px' }}>ENTITY / RECIPIENT / SOURCE</label>
                                <input className="glass-input" placeholder="e.g. Asset Purchase, Office Utility, Refund..." value={manualForm.entity} onChange={e => setManualForm({ ...manualForm, entity: e.target.value })} required style={{ width: '100%', padding: '16px', fontSize: '1rem' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#94a3b8', display: 'block', marginBottom: '10px' }}>TRANSACTION AMOUNT (INR)</label>
                                <input type="number" className="glass-input" placeholder="0.00" value={manualForm.amount} onChange={e => setManualForm({ ...manualForm, amount: e.target.value })} required style={{ width: '100%', padding: '16px', fontSize: '1.5rem', fontWeight: 950, color: manualType === 'revenue' ? '#10b981' : '#ef4444' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#94a3b8', display: 'block', marginBottom: '10px' }}>AUDIT NOTE / NARRATION</label>
                                <textarea className="glass-input" placeholder="Provide a brief context for this movement..." value={manualForm.note} onChange={e => setManualForm({ ...manualForm, note: e.target.value })} style={{ width: '100%', padding: '16px', minHeight: '120px' }} />
                            </div>
                            <button type="submit" disabled={isSubmitting} style={{ background: manualType === 'revenue' ? '#10b981' : '#ef4444', padding: '20px', borderRadius: '15px', color: '#fff', fontWeight: 950, fontSize: '1rem', border: 'none', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
                                {isSubmitting ? 'PROCESSING...' : `CONFIRM ${manualType.toUpperCase()} TRANSACTION`}
                            </button>
                        </form>
                    </div>
                </div>, 
                document.body
            )}

            <style>{`
                .audit-ledger-container { animation: slideIn 0.5s ease-out; }
                .ledger-row:hover { background: #f1f5f9 !important; transform: scale(1.002); }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                ::-webkit-scrollbar { width: 8px; }
                ::-webkit-scrollbar-track { background: rgba(0,0,0,0.02); }
                ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
            `}</style>
        </div>
    );
};

export default TransactionLedger;
