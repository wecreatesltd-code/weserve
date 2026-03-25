import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

export default function ShopManagement() {
    const [shops, setShops] = useState([]);
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [loading, setLoading] = useState(true);
    const [editingShop, setEditingShop] = useState(null);

    const fetchShops = async () => {
        try {
            const res = await fetch(`${API_BASE}/shops`);
            const data = await res.json();
            setShops(data);
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchShops();
    }, []);

    const handleSaveShop = async (e) => {
        e.preventDefault();
        try {
            const url = editingShop ? `${API_BASE}/shops/${editingShop}` : `${API_BASE}/shops`;
            const method = editingShop ? 'PATCH' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, address, contactPhone })
            });

            if (res.ok) {
                setName('');
                setAddress('');
                setContactPhone('');
                setEditingShop(null);
                fetchShops();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditClick = (shop) => {
        setEditingShop(shop._id);
        setName(shop.name);
        setAddress(shop.address || '');
        setContactPhone(shop.contactPhone || '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingShop(null);
        setName('');
        setAddress('');
        setContactPhone('');
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this shop?")) return;
        try {
            const res = await fetch(`${API_BASE}/shops/${id}`, { method: 'DELETE' });
            if (res.ok) fetchShops();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="animate-in">Loading Shops...</div>;

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Manage Partner Shops</h2>
                <p style={{ opacity: 0.6 }}>Add and maintain the list of registered shops for vendor purchases.</p>
            </div>

            <div className="glass-form" style={{ marginBottom: '30px', padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>{editingShop ? 'Edit Shop' : 'Add New Shop'}</h3>
                <form onSubmit={handleSaveShop} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <input
                        className="glass-input"
                        placeholder="Shop Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                    <input
                        className="glass-input"
                        placeholder="Contact Phone"
                        type="tel"
                        value={contactPhone}
                        onChange={e => setContactPhone(e.target.value)}
                    />
                    <input
                        className="glass-input"
                        placeholder="Full Address"
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        style={{ gridColumn: 'span 2' }}
                    />
                    <div style={{ gridColumn: 'span 2', display: 'flex', gap: '15px' }}>
                        <button type="submit" className="btn-primary" style={{ flex: 1 }}>{editingShop ? 'Save Changes' : 'Add Shop'}</button>
                        {editingShop && <button type="button" onClick={cancelEdit} className="glass-input" style={{ flex: 1, cursor: 'pointer', textAlign: 'center', background: 'rgba(255,255,255,0.05)', border: 'none' }}>Cancel</button>}
                    </div>
                </form>
            </div>

            <div className="glass-form" style={{ padding: 0 }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Shop Info</th>
                            <th>Contact</th>
                            <th>Address</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shops.length === 0 ? (
                            <tr><td colSpan="4" style={{ textAlign: 'center', opacity: 0.5 }}>No shops added yet.</td></tr>
                        ) : shops.map(shop => (
                            <tr key={shop._id}>
                                <td>
                                    <strong>{shop.name}</strong>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>Added {new Date(shop.createdAt).toLocaleDateString()}</div>
                                </td>
                                <td>{shop.contactPhone || 'N/A'}</td>
                                <td>{shop.address || 'N/A'}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => handleEditClick(shop)} className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#3b82f6' }}>Edit</button>
                                        <button onClick={() => handleDelete(shop._id)} className="btn-decline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
