import { useState, useMemo } from 'react';
import API_BASE from '../../services/api';

const WorkerDirectory = ({ users = [], orders = [] }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('all');
    const [selectedWorker, setSelectedWorker] = useState(null);
    const [viewType, setViewType] = useState('grid');

    // Temporal Controls
    const [timeFilter, setTimeFilter] = useState('all');
    const [customRange, setCustomRange] = useState({ start: '', end: '' });

    const workers = useMemo(() => {
        // Pre-filter orders based on selected temporal window
        const filteredOrdersByTime = orders.filter(o => {
            if (timeFilter === 'all') return true;

            const orderDate = new Date(o.createdAt);
            const now = new Date();

            if (timeFilter === 'today') {
                return orderDate.toDateString() === now.toDateString();
            }
            if (timeFilter === 'week') {
                const weekAgo = new Date();
                weekAgo.setDate(now.getDate() - 7);
                return orderDate >= weekAgo;
            }
            if (timeFilter === 'month') {
                const monthAgo = new Date();
                monthAgo.setMonth(now.getMonth() - 1);
                return orderDate >= monthAgo;
            }
            if (timeFilter === 'custom' && customRange.start && customRange.end) {
                const start = new Date(customRange.start);
                const end = new Date(customRange.end);
                end.setHours(23, 59, 59, 999);
                return orderDate >= start && orderDate <= end;
            }
            return true;
        });

        // Map filtered stats to workers
        return users.filter(u => ['admin', 'support', 'vendor', 'partner'].includes(u.role))
            .map(u => {
                const workerOrders = filteredOrdersByTime.filter(o =>
                    (o.assignedVendor?._id || o.assignedVendor) === u._id ||
                    (o.assignedPartner?._id || o.assignedPartner) === u._id ||
                    (o.status === 'pending' && (u.role === 'support' || u.role === 'admin'))
                );

                const pending = workerOrders.filter(o => o.status === 'pending').length;
                const active = workerOrders.filter(o => ['accepted', 'processing', 'ready', 'picked-up'].includes(o.status)).length;
                const completed = workerOrders.filter(o => o.status === 'delivered').length;
                const skipped = workerOrders.filter(o => ['declined', 'cancelled'].includes(o.status)).length;
                const procurementTotal = workerOrders.filter(o => o.orderType === 'purchase').length;
                const logisticsTotal = workerOrders.filter(o => o.orderType === 'logistics').length;
                const revenue = workerOrders.reduce((acc, curr) => acc + (curr.billing?.serviceCharge || 0), 0);

                return { ...u, stats: { pending, active, completed, skipped, revenue, procurementTotal, logisticsTotal } };
            });
    }, [users, orders, timeFilter, customRange]);

    const filteredWorkers = workers.filter(w => {
        const matchesSearch = w.name.toLowerCase().includes(searchTerm.toLowerCase()) || w.phone.includes(searchTerm);
        const matchesRole = selectedRole === 'all' || w.role === selectedRole;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Total Team Intelligence
                        </h2>
                        <p style={{ opacity: 0.6 }}>Dynamic auditing across customizable chronological windows</p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px', display: 'flex', gap: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <button
                                onClick={() => setViewType('grid')}
                                style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: viewType === 'grid' ? 'var(--primary)' : 'transparent', color: '#fff', cursor: 'pointer', fontSize: '0.8rem' }}
                            >🔲 Grid</button>
                            <button
                                onClick={() => setViewType('table')}
                                style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: viewType === 'table' ? 'var(--primary)' : 'transparent', color: '#fff', cursor: 'pointer', fontSize: '0.8rem' }}
                            >☰ List</button>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="filter-group">
                        <label style={{ fontSize: '0.65rem', fontWeight: 800, opacity: 0.4, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>TEMPORAL WINDOW</label>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px' }}>
                            {['all', 'today', 'week', 'month', 'custom'].map(t => (
                                <button
                                    key={t}
                                    onClick={() => setTimeFilter(t)}
                                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: timeFilter === t ? 'var(--primary)' : 'transparent', color: '#fff', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}
                                >{t}</button>
                            ))}
                        </div>
                    </div>

                    {timeFilter === 'custom' && (
                        <div className="filter-group animate-in" style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                            <div className="form-field">
                                <label style={{ fontSize: '0.65rem', fontWeight: 800, opacity: 0.4, marginBottom: '8px', display: 'block' }}>START</label>
                                <input type="date" value={customRange.start} onChange={e => setCustomRange({ ...customRange, start: e.target.value })} className="glass-input" style={{ padding: '6px 10px', fontSize: '0.8rem' }} />
                            </div>
                            <div className="form-field">
                                <label style={{ fontSize: '0.65rem', fontWeight: 800, opacity: 0.4, marginBottom: '8px', display: 'block' }}>END</label>
                                <input type="date" value={customRange.end} onChange={e => setCustomRange({ ...customRange, end: e.target.value })} className="glass-input" style={{ padding: '6px 10px', fontSize: '0.8rem' }} />
                            </div>
                        </div>
                    )}

                    <div className="filter-group">
                        <label style={{ fontSize: '0.65rem', fontWeight: 800, opacity: 0.4, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>TEAM DEPARTMENT</label>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px' }}>
                            {['all', 'admin', 'support', 'vendor', 'partner'].map(r => (
                                <button
                                    key={r}
                                    onClick={() => setSelectedRole(r)}
                                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: selectedRole === r ? 'var(--primary)' : 'transparent', color: '#fff', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}
                                >{r === 'all' ? 'Entire Team' : r}</button>
                            ))}
                        </div>
                    </div>

                    <div className="filter-group" style={{ flexGrow: 1 }}>
                        <label style={{ fontSize: '0.65rem', fontWeight: 800, opacity: 0.4, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>NAME / SEARCH</label>
                        <input
                            type="text"
                            placeholder="Audit staff..."
                            className="glass-input"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '8px 15px', fontSize: '0.85rem' }}
                        />
                    </div>
                </div>
            </div>

            {viewType === 'grid' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
                    {filteredWorkers.length === 0 ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px', opacity: 0.5 }}>
                            No staff matching these criteria.
                        </div>
                    ) : filteredWorkers.map(worker => (
                        <div
                            key={worker._id}
                            className="glass-form hover-lift"
                            style={{ padding: '0', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                            onClick={() => setSelectedWorker(worker)}
                        >
                            <div style={{ padding: '25px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: worker.role === 'admin' ? 'var(--accent-red)' : worker.role === 'support' ? 'var(--accent-blue)' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, color: '#fff', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' }}>
                                    {worker.name.charAt(0)}
                                </div>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>{worker.name}</h3>
                                        <span className="live-badge" style={{ fontSize: '0.55rem', padding: '2px 6px', background: 'rgba(255,255,255,0.03)' }}>ID: {worker._id.slice(-4)}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                        <span className="nav-label" style={{ fontSize: '0.65rem', textTransform: 'uppercase', padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}>
                                            {worker.role}
                                        </span>
                                        {worker.isOnline && (
                                            <span style={{ fontSize: '0.65rem', color: 'var(--accent-green)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-green)' }}></div> ONLINE
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                                <div className="stat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: '3px' }}>Procurement</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 900 }}>{worker.stats.procurementTotal}</div>
                                </div>
                                <div className="stat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: '3px' }}>Logistics</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 900 }}>{worker.stats.logisticsTotal}</div>
                                </div>
                                <div className="stat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: '3px' }}>Total Done</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--accent-green)' }}>{worker.stats.completed}</div>
                                </div>
                                <div className="stat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: '3px' }}>Earnings</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--accent-blue)' }}>₹{worker.stats.revenue}</div>
                                </div>
                            </div>

                            <div style={{ padding: '0 20px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ color: 'var(--accent-green)', fontWeight: 700, fontSize: '0.9rem' }}>{worker.phone}</div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.4 }}>Joined {new Date(worker.createdAt).toLocaleDateString()}</div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass-form" style={{ padding: 0, overflow: 'hidden' }}>
                    <table className="intelligence-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Contact</th>
                                <th>Pending</th>
                                <th>Active</th>
                                <th>Done</th>
                                <th>Skipped</th>
                                <th>Earnings</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredWorkers.map(w => (
                                <tr key={w._id} onClick={() => setSelectedWorker(w)} style={{ cursor: 'pointer' }}>
                                    <td style={{ fontWeight: 800 }}>{w.name}</td>
                                    <td>
                                        <span className="nav-label" style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
                                            {w.role.toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: '0.85rem', color: 'var(--accent-green)', fontWeight: 600 }}>{w.phone}</td>
                                    <td style={{ color: 'var(--accent-orange)', fontWeight: 800 }}>{w.stats.pending}</td>
                                    <td style={{ color: 'var(--accent-blue)', fontWeight: 800 }}>{w.stats.active}</td>
                                    <td style={{ color: 'var(--accent-green)', fontWeight: 800 }}>{w.stats.completed}</td>
                                    <td style={{ color: '#ef4444', fontWeight: 800 }}>{w.stats.skipped}</td>
                                    <td style={{ fontWeight: 800 }}>₹{w.stats.revenue}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <style jsx>{`
                .intelligence-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .intelligence-table th {
                    text-align: left;
                    padding: 18px 25px;
                    background: rgba(255,255,255,0.02);
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    opacity: 0.6;
                    letter-spacing: 1px;
                }
                .intelligence-table td {
                    padding: 18px 25px;
                    border-bottom: 1px solid rgba(255,255,255,0.03);
                }
                .intelligence-table tr:hover {
                    background: rgba(255,255,255,0.01);
                }
            `}</style>

            {selectedWorker && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div className="glass-form animate-in" style={{ width: '100%', maxWidth: '600px', padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '40px', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(0,0,0,0))', borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                            <div style={{ width: '100px', height: '100px', borderRadius: '30px', background: 'var(--primary)', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 800, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
                                {selectedWorker.name.charAt(0)}
                            </div>
                            <h2 style={{ fontSize: '2rem', margin: '0 0 10px' }}>{selectedWorker.name}</h2>
                            <span className="status-pill accepted" style={{ fontSize: '0.8rem', padding: '6px 16px', borderRadius: '20px' }}>
                                {selectedWorker.role.toUpperCase()} AGENT
                            </span>
                        </div>

                        <div style={{ padding: '40px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, marginBottom: '5px' }}>SUCCESS RATE</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>98.4%</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, marginBottom: '5px' }}>EARNINGS</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--accent-green)' }}>₹{selectedWorker.stats.revenue}</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, marginBottom: '5px' }}>WALLET</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--accent-blue)' }}>₹{Math.floor(selectedWorker.stats.revenue * 0.1)}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                    <span style={{ opacity: 0.6 }}>WhatsApp Number</span>
                                    <span style={{ fontWeight: 800, color: 'var(--accent-green)' }}>{selectedWorker.phone}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                    <span style={{ opacity: 0.6 }}>Membership Level</span>
                                    <span style={{ fontWeight: 800 }}>Premium Partner</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                    <span style={{ opacity: 0.6 }}>Service Area</span>
                                    <span style={{ fontWeight: 800 }}>Downtown - Zone A</span>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedWorker(null)}
                                className="btn-primary"
                                style={{ width: '100%', marginTop: '40px', padding: '15px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                            >
                                CLOSE PROFILE
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WorkerDirectory;
