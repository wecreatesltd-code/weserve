import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';


const MyWallet = ({ user }) => {
    const [stats, setStats] = useState({
        total: 0,
        tips: 0,
        incentives: 0,
        withdrawable: 0
    });
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWalletData = async () => {
            try {
                // 1. Refresh User Balance from backend
                const uRes = await fetch(`${API_BASE}/users`);
                const users = await uRes.json();
                const updatedUser = users.find(u => u._id === user._id);

                // 2. Fetch specific mission transcripts
                const txRes = await fetch(`${API_BASE}/transactions?entityId=${user._id}`);
                const txs = await txRes.json();

                const baseEarnings = txs.filter(t => t.type === 'payout_partner').reduce((acc, t) => acc + t.amount, 0);
                const incentives = txs.filter(t => t.type === 'adjustment' && t.amount > 0).reduce((acc, t) => acc + t.amount, 0);

                setStats({
                    total: baseEarnings,
                    tips: 0,
                    incentives: incentives,
                    withdrawable: updatedUser?.balance || 0
                });

                // Generate audit log from live server records
                const auditLog = txs.slice(0, 10).map(t => ({
                    id: t._id.slice(-6).toUpperCase(),
                    date: new Date(t.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
                    description: t.description || 'Mission Settlement',
                    amount: `+₹${t.amount}`
                }));

                setHistory(auditLog);
            } catch (err) {
                console.error('Wallet Sync Error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchWalletData();
    }, [user._id]);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>Synchronizing Wallet Assets...</div>;

    const earningsCards = [
        { label: 'Weekly Fleet Pay', value: `₹${stats.total}`, sub: 'Mission Base Earnings', color: '#fff' },
        { label: 'Incentive Multiplier', value: `₹${stats.incentives}`, sub: 'Milestone Achievement Bonus', color: 'var(--accent-blue)' },
        { label: 'Cloud Tips', value: `₹${stats.tips}`, sub: 'Direct Customer Appreciation', color: 'var(--accent-green)' },
        { label: 'Net Available', value: `₹${stats.withdrawable}`, sub: 'Ready for Immediate Settlement', color: '#10b981' },
    ];

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Financial Command Center
                        </h2>
                        <p style={{ opacity: 0.6 }}>Settlement & Payout Infrastructure</p>
                    </div>
                </div>
            </div>

            {/* <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                {earningsCards.map((e, idx) => (
                    <div key={idx} className="glass-form hover-lift" style={{ padding: '25px', border: idx === 3 ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 900, opacity: 0.5, letterSpacing: '2px', marginBottom: '10px' }}>{e.label}</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 900, color: e.color }}>{e.value}</div>
                        <p style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '8px', fontStyle: 'italic' }}>{e.sub}</p>
                    </div>
                ))}
            </div> */}

            <div className="glass-form shadow-premium" style={{ padding: '40px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '30px' }}>Mission Ledger (Last 10 Cycles)</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <th style={{ padding: '15px', fontSize: '0.75rem', opacity: 0.5 }}>TXID</th>
                                <th style={{ padding: '15px', fontSize: '0.75rem', opacity: 0.5 }}>CHRONOLOGY</th>
                                <th style={{ padding: '15px', fontSize: '0.75rem', opacity: 0.5 }}>MISSION SPECTRUM</th>
                                <th style={{ padding: '15px', fontSize: '0.75rem', opacity: 0.5, textAlign: 'right' }}>ASSET DELTA</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.length > 0 ? history.map(item => (
                                <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                    <td style={{ padding: '15px', fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 800 }}>{item.id}</td>
                                    <td style={{ padding: '15px', fontSize: '0.9rem' }}>{item.date}</td>
                                    <td style={{ padding: '15px', fontSize: '0.9rem', opacity: 0.8 }}>{item.description}</td>
                                    <td style={{ padding: '15px', fontSize: '0.9rem', textAlign: 'right', color: '#10b981', fontWeight: 900 }}>{item.amount}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', opacity: 0.4 }}>No mission data synced yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MyWallet;
