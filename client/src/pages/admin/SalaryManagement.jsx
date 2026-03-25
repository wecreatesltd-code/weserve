import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

const SalaryManagement = ({ user }) => {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [processing, setProcessing] = useState(false);
    const [payoutHistory, setPayoutHistory] = useState([]);

    const [month, setMonth] = useState(new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date()).toLowerCase());
    const [year, setYear] = useState(new Date().getFullYear().toString());

    useEffect(() => {
        fetch(`${API_BASE}/users`)
            .then(res => res.json())
            .then(data => {
                setStaff(data.filter(u => ['partner', 'support', 'vendor'].includes(u.role)));
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (selectedUser) {
            fetch(`${API_BASE}/transactions?entityId=${selectedUser._id}`)
                .then(res => res.json())
                .then(setPayoutHistory);
        }
    }, [selectedUser]);

    const handlePayout = async (e) => {
        e.preventDefault();
        const numAmt = Number(amount);
        if (!selectedUser || !numAmt) return;

        const monthlyKey = `${month}${year}`;

        setProcessing(true);
        try {
            const res = await fetch(`${API_BASE}/transactions/adjust`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    entityId: selectedUser._id,
                    amount: -Math.abs(numAmt),
                    type: 'payout_salary',
                    description: `Salary Payout: ${month.toUpperCase()} ${year} - ${note || 'Earnings Settlement'}`,
                    monthlyKey
                })
            });

            if (res.ok) {
                const updatedTx = await res.json();

                // Real-time update logic
                const newBalance = (selectedUser.balance || 0) - numAmt;
                const newSalaryDetails = { ...(selectedUser.salaryDetails || {}) };
                newSalaryDetails[monthlyKey] = (newSalaryDetails[monthlyKey] || 0) + numAmt;

                setStaff(staff.map(u => u._id === selectedUser._id ? { ...u, balance: newBalance, salaryDetails: newSalaryDetails } : u));
                setSelectedUser({ ...selectedUser, balance: newBalance, salaryDetails: newSalaryDetails });

                setPayoutHistory([updatedTx.transaction, ...payoutHistory]);
                alert('Salary payout processed successfully!');
                setAmount('');
                setNote('');
            }
        } catch (err) {
            console.error('Payout Error:', err);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading Staff Directory...</div>;

    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const years = ['2025', '2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035', '2036', '2037', '2038', '2039', '2040', '2041', '2042', '2043', '2044', '2045', '2046', '2047', '2048', '2049', '2050'];

    return (
        <div className="animate-in" style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 400px', gap: '30px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div className="glass-form" style={{ padding: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '30px' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Staff Payroll & Settlements</h2>
                        <span style={{ fontSize: '0.8rem', opacity: 0.5 }}>{staff.length} Active Earners</span>
                    </div>

                    <div className="staff-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {staff.map(u => (
                            <div key={u._id} className="glass-card hover-lift" style={{
                                padding: '20px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: selectedUser?._id === u._id ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.02)',
                                cursor: 'pointer',
                                border: selectedUser?._id === u._id ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)'
                            }} onClick={() => setSelectedUser(u)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                        {u.role === 'partner' ? '🚚' : u.role === 'vendor' ? '🏪' : '🎧'}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 800 }}>{u.name}</div>
                                        <div style={{ fontSize: '0.75rem', opacity: 0.5, textTransform: 'uppercase' }}>{u.role} • {u.phone}</div>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.6rem', fontWeight: 900, opacity: 0.5, marginBottom: '4px' }}>CURRENT BALANCE</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 900, color: (u.balance || 0) > 0 ? 'var(--accent-green)' : '#fff' }}>₹{(u.balance || 0).toLocaleString()}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {selectedUser && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="glass-form animate-in" style={{ padding: '30px' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '20px' }}>Month-wise Summary</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {(!selectedUser.salaryDetails || Object.keys(selectedUser.salaryDetails).length === 0) ? (
                                    <p style={{ opacity: 0.5, fontSize: '0.8rem' }}>No monthly salary records yet.</p>
                                ) : (
                                    Object.entries(selectedUser.salaryDetails).map(([key, value]) => (
                                        <div key={key} style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                            <span style={{ fontWeight: 800, textTransform: 'uppercase', fontSize: '0.85rem' }}>{key.slice(0, 3)} {key.slice(3)}</span>
                                            <span style={{ fontWeight: 900, color: 'var(--primary)' }}>₹{value.toLocaleString()} Paid</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="glass-form animate-in" style={{ padding: '30px' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '20px' }}>Recent Activity</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {payoutHistory.length === 0 ? (
                                    <p style={{ opacity: 0.5, fontSize: '0.9rem' }}>No activity found.</p>
                                ) : (
                                    payoutHistory.slice(0, 5).map(tx => (
                                        <div key={tx._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                            <span style={{ opacity: 0.6 }}>{new Date(tx.createdAt).toLocaleDateString()}</span>
                                            <span style={{ fontWeight: 800, color: tx.amount < 0 ? '#ef4444' : '#10b981' }}>{tx.amount < 0 ? '-' : '+'}₹{Math.abs(tx.amount).toLocaleString()}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="glass-form" style={{ padding: '30px', position: 'sticky', top: '20px', height: 'fit-content' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '25px' }}>Process Settlement</h3>

                {selectedUser ? (
                    <form onSubmit={handlePayout} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ padding: '15px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                            <div style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '5px' }}>Target Employee</div>
                            <div style={{ fontWeight: 800 }}>{selectedUser.name}</div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <div>
                                <label style={{ fontSize: '0.65rem', fontWeight: 900, opacity: 0.5, display: 'block', marginBottom: '8px' }}>MONTH</label>
                                <select className="glass-input" value={month} onChange={e => setMonth(e.target.value)} style={{ width: '100%', padding: '10px', textTransform: 'uppercase' }}>
                                    {months.map(m => <option key={m} value={m} style={{ color: '#000' }}>{m.toUpperCase()}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.65rem', fontWeight: 900, opacity: 0.5, display: 'block', marginBottom: '8px' }}>YEAR</label>
                                <select className="glass-input" value={year} onChange={e => setYear(e.target.value)} style={{ width: '100%', padding: '10px' }}>
                                    {years.map(y => <option key={y} value={y} style={{ color: '#000' }}>{y}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 800, opacity: 0.6, display: 'block', marginBottom: '8px' }}>PAYOUT AMOUNT (₹)</label>
                            <input
                                type="number"
                                className="glass-input"
                                placeholder="Enter amount..."
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                required
                                style={{ width: '100%', padding: '14px', fontSize: '1.1rem', fontWeight: 900 }}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-primary shadow-premium"
                            disabled={processing}
                            style={{ width: '100%', padding: '15px', borderRadius: '12px', background: 'var(--accent-green)', fontWeight: 800 }}
                        >
                            {processing ? 'Processing...' : `Confirm Settlement ₹${amount || '0'}`}
                        </button>

                        <button type="button" className="btn-link" onClick={() => setSelectedUser(null)} style={{ opacity: 0.5 }}>Cancel Selection</button>
                    </form>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px 20px', opacity: 0.4 }}>
                        <div style={{ fontSize: '3rem', marginBottom: '20px' }}>💳</div>
                        <p style={{ fontSize: '0.9rem' }}>Select a staff member from the left to process their salary month-wise.</p>
                    </div>
                )}
            </div>
        </div>
    );

};

export default SalaryManagement;
