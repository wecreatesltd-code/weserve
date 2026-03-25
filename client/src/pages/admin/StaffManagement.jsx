import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

const StaffManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({ name: '', phone: '', role: 'support' });
    const [editingUser, setEditingUser] = useState(null);
    const [editFormData, setEditFormData] = useState({ name: '', phone: '', role: 'support', status: 'active' });

    const fetchUsers = () => {
        setLoading(true);
        fetch(`${API_BASE}/users`)
            .then(r => r.json())
            .then(data => {
                setUsers(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleAddStaff = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_BASE}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                setFormData({ name: '', phone: '', role: 'support' });
                fetchUsers();
            } else {
                const err = await response.json();
                alert(err.error || 'Failed to add staff');
            }
        } catch (error) {
            console.error('Error adding staff:', error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this staff member?')) return;
        try {
            await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
            fetchUsers();
        } catch (error) {
            console.error('Error deleting staff:', error);
        }
    };

    const handleToggleStatus = async (user) => {
        const newStatus = user.status === 'active' ? 'inactive' : 'active';
        try {
            await fetch(`${API_BASE}/users/${user._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            fetchUsers();
        } catch (error) {
            console.error('Error toggling status:', error);
        }
    };

    const startEdit = (user) => {
        setEditingUser(user);
        setEditFormData({ name: user.name, phone: user.phone, role: user.role, status: user.status });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_BASE}/users/${editingUser._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editFormData)
            });
            if (response.ok) {
                setEditingUser(null);
                fetchUsers();
            }
        } catch (error) {
            console.error('Error updating staff:', error);
        }
    };

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.phone.includes(searchTerm) ||
        u.role.includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="loading">Initializing Team Directory...</div>;

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Team Control Center
                </h2>
                <p style={{ opacity: 0.6 }}>Authorize and manage operational staff accounts</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '30px', alignItems: 'start' }}>
                <div className="glass-form" style={{ padding: '25px', position: 'sticky', top: '20px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: 800 }}>Authorize New Staff</h3>
                    <form onSubmit={handleAddStaff} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div className="form-field">
                            <label style={{ fontSize: '0.8rem', opacity: 0.6 }}>Full Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="glass-input"
                                placeholder="Enter staff name"
                                required
                            />
                        </div>
                        <div className="form-field">
                            <label style={{ fontSize: '0.8rem', opacity: 0.6 }}>Operation Role</label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="glass-input"
                                style={{ width: '100%', padding: '10px' }}
                            >
                                <option value="support">Support Agent</option>
                                <option value="vendor">Vendor / Producer</option>
                                <option value="partner">Delivery Partner</option>
                                <option value="admin">Administrator</option>
                            </select>
                        </div>
                        <div className="form-field">
                            <label style={{ fontSize: '0.8rem', opacity: 0.6 }}>WhatsApp Mobile No</label>
                            <input
                                type="text"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="91xxxxxxxxxx"
                                className="glass-input"
                                required
                            />
                        </div>
                        <button type="submit" className="primary-btn" style={{ marginTop: '10px', padding: '12px' }}>
                            Grant Access
                        </button>
                    </form>
                </div>

                <div className="glass-form" style={{ maxWidth: '100%', padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '15px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Active Team Directory</h3>
                        <input
                            type="text"
                            placeholder="Search..."
                            className="glass-input"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '200px', padding: '6px 12px', fontSize: '0.8rem' }}
                        />
                    </div>
                    <table className="premium-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Contact</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>Match not found.</td></tr>
                            ) : filteredUsers.map(staff => (
                                <tr key={staff._id} style={{ opacity: staff.status === 'inactive' ? 0.5 : 1 }}>
                                    <td style={{ fontWeight: 700 }}>{staff.name}</td>
                                    <td>
                                        <span style={{
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            fontSize: '0.7rem',
                                            fontWeight: 800,
                                            textTransform: 'uppercase',
                                            background: 'rgba(99, 102, 241, 0.1)',
                                            color: 'var(--primary)',
                                            border: '1px solid currentColor'
                                        }}>
                                            {staff.role}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: '0.85rem', color: 'var(--accent-green)', fontWeight: 600 }}>{staff.phone}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: staff.status === 'active' ? 'var(--accent-green)' : 'var(--accent-orange)', fontSize: '0.75rem', fontWeight: 700 }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: staff.status === 'active' ? 'var(--accent-green)' : 'var(--accent-orange)' }}></div>
                                            {staff.status === 'active' ? 'Active' : 'Inactive'}
                                        </div>
                                    </td>
                                    <td style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => startEdit(staff)} title="Edit" style={{ background: 'rgba(255,255,255,0.05)', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer', color: '#fff' }}>✏️</button>
                                        <button onClick={() => handleToggleStatus(staff)} title={staff.status === 'active' ? 'Deactivate' : 'Activate'} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer', color: '#fff' }}>
                                            {staff.status === 'active' ? '🚫' : '✅'}
                                        </button>
                                        <button onClick={() => handleDelete(staff._id)} title="Delete" style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer', color: '#ef4444' }}>🗑️</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editingUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-form animate-in" style={{ width: '400px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Edit Staff Member</h3>
                        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div className="form-field">
                                <label>Full Name</label>
                                <input type="text" value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} className="glass-input" required />
                            </div>
                            <div className="form-field">
                                <label>Phone</label>
                                <input type="text" value={editFormData.phone} onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })} className="glass-input" required />
                            </div>
                            <div className="form-field">
                                <label>Role</label>
                                <select value={editFormData.role} onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })} className="glass-input">
                                    <option value="support">Support Agent</option>
                                    <option value="vendor">Vendor</option>
                                    <option value="partner">Partner</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" className="primary-btn" style={{ flex: 1 }}>Update</button>
                                <button type="button" onClick={() => setEditingUser(null)} style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: '8px' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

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

export default StaffManagement;
