import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';


export default function VendorBillUpload({ user }) {
    const [orders, setOrders] = useState([]);
    const [shops, setShops] = useState([]);
    const [uploadedBills, setUploadedBills] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedOrder, setSelectedOrder] = useState('');
    const [selectedShop, setSelectedShop] = useState('');
    const [otherShopName, setOtherShopName] = useState('');
    const [otherShopPhone, setOtherShopPhone] = useState('');
    const [amount, setAmount] = useState('');
    const [billPhoto, setBillPhoto] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [editingBillRef, setEditingBillRef] = useState(null);
    const [editAmount, setEditAmount] = useState('');

    const handleDeleteBill = async (orderId, billId) => {
        if (!billId) return alert("Legacy bills without specific IDs cannot be individually isolated for deletion. Please modify inside order manually.");
        if (!window.confirm("Permanently delete this receipt? The order's aggregated math will automatically subtract this bill's amount!")) return;
        try {
            const res = await fetch(`${API_BASE}/orders/${orderId}/bills/${billId}`, { method: 'DELETE' });
            if (res.ok) window.location.reload();
            else alert("Failed to delete receipt");
        } catch (e) { console.error(e); }
    };

    const handleSaveBillEdit = async (orderId, billId) => {
        if (!editAmount || isNaN(editAmount)) return alert("Valid amount strictly required.");
        if (!billId) return alert("Legacy bills without specific IDs cannot be edited inline.");
        try {
            const res = await fetch(`${API_BASE}/orders/${orderId}/bills/${billId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: editAmount })
            });
            if (res.ok) {
                setEditingBillRef(null);
                window.location.reload(); // Simple refresh to accurately fetch new math
            } else alert("Failed to update bill amount");
        } catch (e) { console.error(e); }
    };

    // Filter & Search states for the history table
    const [searchQuery, setSearchQuery] = useState('');
    const [filterShop, setFilterShop] = useState('all');
    const [dateFilter, setDateFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const [ordersRes, shopsRes] = await Promise.all([
                    fetch(`${API_BASE}/orders`),
                    fetch(`${API_BASE}/shops`)
                ]);
                const ordersData = await ordersRes.json();
                const shopsData = await shopsRes.json();

                // Filter active orders for dropdown
                let dropdownOrders = ordersData.filter(o => o.orderType === 'purchase');

                let billsData = [];
                ordersData.forEach(o => {
                    const isAuthorized = user.role !== 'vendor' || (o.assignedVendor?._id === user._id || o.assignedVendor === user._id);
                    if (isAuthorized) {
                        const billArray = (o.bills && o.bills.length > 0) ? o.bills : (o.billDetails && o.billDetails.amount > 0 ? [o.billDetails] : []);
                        billArray.forEach((bill, index) => {
                            billsData.push({ ...o, _tableRowId: `${o._id}-${index}`, billDetails: bill });
                        });
                    }
                });

                // Role Restrictions for Dropdown
                if (user.role === 'vendor') {
                    dropdownOrders = dropdownOrders.filter(o =>
                        ['accepted', 'processing'].includes(o.status) &&
                        (o.assignedVendor?._id === user._id || o.assignedVendor === user._id)
                    );
                }

                setOrders(dropdownOrders);
                setUploadedBills(billsData);
                setShops(shopsData);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        loadData();
    }, [user._id]);

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setBillPhoto(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedOrder || !selectedShop || !amount) {
            alert('Please fill all required fields');
            return;
        }
        if (selectedShop === 'other' && (!otherShopName || !otherShopPhone)) {
            alert('Please provide the custom shop name and phone number');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE}/orders/${selectedOrder}/bill`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    shopId: selectedShop,
                    amount,
                    billPhoto,
                    otherShopName: selectedShop === 'other' ? otherShopName : undefined,
                    otherShopPhone: selectedShop === 'other' ? otherShopPhone : undefined
                })
            });

            if (res.ok) {
                alert('Bill Uploaded Successfully! You can upload another bill for this order if needed.');
                setSelectedShop('');
                setOtherShopName('');
                setOtherShopPhone('');
                setAmount('');
                setBillPhoto('');

                // Refresh data to show in table
                const refreshedOrders = await fetch(`${API_BASE}/orders`).then(r => r.json());
                let flattenedBills = [];
                refreshedOrders.forEach(o => {
                    const isAuthorized = user.role !== 'vendor' || (o.assignedVendor?._id === user._id || o.assignedVendor === user._id);
                    if (isAuthorized) {
                        const billArray = (o.bills && o.bills.length > 0) ? o.bills : (o.billDetails && o.billDetails.amount > 0 ? [o.billDetails] : []);
                        billArray.forEach((bill, index) => {
                            flattenedBills.push({ ...o, _tableRowId: `${o._id}-${index}`, billDetails: bill });
                        });
                    }
                });

                setUploadedBills(flattenedBills);
            } else {
                alert('Failed to upload bill.');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="animate-in">Loading Vendor Terminal...</div>;

    const filteredBills = uploadedBills.filter(order => {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            order._id.toLowerCase().includes(query) ||
            (order.customerDetails?.name && order.customerDetails.name.toLowerCase().includes(query)) ||
            (order.assignedVendor?.name && order.assignedVendor.name.toLowerCase().includes(query)) ||
            (order.billDetails?.shopName && order.billDetails.shopName.toLowerCase().includes(query));

        const matchesShop = filterShop === 'all' || order.billDetails?.shopId === filterShop;

        let matchesDate = true;
        if (dateFilter === 'today') {
            const orderDate = new Date(order.billDetails?.uploadedAt);
            const today = new Date();
            matchesDate = orderDate.getDate() === today.getDate() &&
                orderDate.getMonth() === today.getMonth() &&
                orderDate.getFullYear() === today.getFullYear();
        } else if (dateFilter === 'custom') {
            const orderDate = new Date(order.billDetails?.uploadedAt);
            if (startDate) {
                const sDate = new Date(startDate);
                sDate.setHours(0, 0, 0, 0);
                if (orderDate < sDate) matchesDate = false;
            }
            if (endDate) {
                const eDate = new Date(endDate);
                eDate.setHours(23, 59, 59, 999);
                if (orderDate > eDate) matchesDate = false;
            }
        }

        return matchesSearch && matchesShop && matchesDate;
    });

    const totalAmount = filteredBills.reduce((sum, o) => sum + (o.billDetails?.amount || 0), 0);
    const totalOrders = filteredBills.length;

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Bill Upload Terminal</h2>
                <p style={{ opacity: 0.6 }}>Attach final purchase bills to active customer orders.</p>
            </div>

            <div className="glass-form" style={{ maxWidth: '600px', margin: '0 auto', padding: '30px' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    <div className="form-field">
                        <label>Select Active Order</label>
                        <select
                            className="glass-input"
                            value={selectedOrder}
                            onChange={e => setSelectedOrder(e.target.value)}
                            required
                        >
                            <option value="">-- Choose Order --</option>
                            {orders.map(o => (
                                <option key={o._id} value={o._id}>
                                    #{o._id.toString().slice(-6).toUpperCase()} - {o.customerDetails?.name || 'Guest'}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-field">
                        <label>Select Partner Shop</label>
                        <select
                            className="glass-input"
                            value={selectedShop}
                            onChange={e => setSelectedShop(e.target.value)}
                            required
                        >
                            <option value="">-- Choose Shop --</option>
                            {shops.map(s => (
                                <option key={s._id} value={s._id}>{s.name} - {s.address}</option>
                            ))}
                            <option value="other">⚠️ Other (Unregistered Shop)</option>
                        </select>
                    </div>

                    {selectedShop === 'other' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: 'rgba(245, 158, 11, 0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                            <div className="form-field">
                                <label style={{ color: 'var(--accent-orange)' }}>Custom Shop Name</label>
                                <input
                                    type="text"
                                    className="glass-input"
                                    placeholder="Enter shop name..."
                                    value={otherShopName}
                                    onChange={e => setOtherShopName(e.target.value)}
                                    required={selectedShop === 'other'}
                                />
                            </div>
                            <div className="form-field">
                                <label style={{ color: 'var(--accent-orange)' }}>Shop Contact Number</label>
                                <input
                                    type="text"
                                    className="glass-input"
                                    placeholder="e.g. 9876543210"
                                    value={otherShopPhone}
                                    onChange={e => setOtherShopPhone(e.target.value)}
                                    required={selectedShop === 'other'}
                                />
                            </div>
                        </div>
                    )}

                    <div className="form-field">
                        <label>Purchased Item Total (₹)</label>
                        <input
                            type="number"
                            className="glass-input"
                            placeholder="e.g. 500.00"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label>Upload Bill Photo (Optional)</label>
                        <input
                            type="file"
                            accept="image/*"
                            className="glass-input"
                            onChange={handlePhotoChange}
                            style={{ padding: '10px' }}
                        />
                        {billPhoto && (
                            <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '10px' }}>
                                <img src={billPhoto} alt="Bill Preview" style={{ maxHeight: '150px', borderRadius: '8px' }} />
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn-primary"
                        style={{ marginTop: '10px', padding: '15px', fontWeight: '800' }}
                        disabled={submitting}
                    >
                        {submitting ? 'Uploading...' : '📤 Submit Final Bill'}
                    </button>

                </form>
            </div>

            {/* Uploaded Bills Table */}
            <div className="glass-form" style={{ maxWidth: '100%', marginTop: '40px', padding: 0 }}>
                <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Uploaded Bills History</h3>
                        <p style={{ fontSize: '0.85rem', opacity: 0.6, margin: '5px 0 0 0' }}>Record of all finalized shop purchases.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        <input
                            type="text"
                            className="glass-input"
                            placeholder="🔍 Search orders, names..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ margin: 0, width: '220px', padding: '10px', fontSize: '0.9rem' }}
                        />
                        <select
                            className="glass-input"
                            value={filterShop}
                            onChange={(e) => setFilterShop(e.target.value)}
                            style={{ margin: 0, width: '150px', padding: '10px', fontSize: '0.9rem' }}
                        >
                            <option value="all">🏢 All Shops</option>
                            {shops.map(s => (
                                <option key={s._id} value={s._id}>{s.name}</option>
                            ))}
                        </select>
                        <select
                            className="glass-input"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            style={{ margin: 0, width: '150px', padding: '10px', fontSize: '0.9rem' }}
                        >
                            <option value="all">📅 All Time</option>
                            <option value="today">🌞 Today Only</option>
                            <option value="custom">⚙️ Custom Range</option>
                        </select>
                        {dateFilter === 'custom' && (
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <input
                                    type="date"
                                    className="glass-input"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    style={{ margin: 0, padding: '10px', fontSize: '0.85rem' }}
                                />
                                <span style={{ opacity: 0.5 }}>to</span>
                                <input
                                    type="date"
                                    className="glass-input"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    style={{ margin: 0, padding: '10px', fontSize: '0.85rem' }}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ padding: '0 24px 24px 24px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '15px 25px', borderRadius: '15px', flex: 1, minWidth: '200px' }}>
                        <div style={{ fontSize: '0.8rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '1px' }}>Total Filtered Orders</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>{totalOrders}</div>
                    </div>
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '15px 25px', borderRadius: '15px', flex: 1, minWidth: '200px' }}>
                        <div style={{ fontSize: '0.8rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '1px' }}>Total Filtered Amount</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-green)' }}>₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    </div>
                </div>

                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Shop Details</th>
                            <th>Order Ref</th>
                            {user.role !== 'vendor' && <th>Vendor</th>}
                            <th>Amount</th>
                            <th>Bill Proof</th>
                            {user.role === 'admin' && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBills.length === 0 ? (
                            <tr>
                                <td colSpan={user.role === 'admin' ? "6" : (user.role !== 'vendor' ? "5" : "4")} style={{ textAlign: 'center', opacity: 0.5 }}>
                                    No bills match your criteria.
                                </td>
                            </tr>
                        ) : (
                            filteredBills.map(order => (
                                <tr key={order._tableRowId || order._id}>
                                    <td>
                                        <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-bright)' }}>{order.billDetails?.shopName || 'Unknown Shop'}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '4px' }}>
                                            <span style={{ marginRight: '10px' }}>📅 {new Date(order.billDetails?.uploadedAt).toLocaleDateString()}</span>
                                            {order.billDetails?.shopPhone && <span>📞 {order.billDetails.shopPhone}</span>}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 800 }}>#{order._id.slice(-6).toUpperCase()}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{order.customerDetails?.name}</div>
                                    </td>
                                    {user.role !== 'vendor' && (
                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                                {order.assignedVendor?.name || 'Unassigned'}
                                            </div>
                                        </td>
                                    )}
                                    <td>
                                        {editingBillRef === order._tableRowId ? (
                                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                <input type="number" value={editAmount} onChange={e => setEditAmount(e.target.value)} style={{ width: '80px', padding: '8px', borderRadius: '5px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white', fontSize: '0.9rem' }} />
                                            </div>
                                        ) : (
                                            <span style={{ color: 'var(--accent-green)', fontWeight: 800, padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px' }}>
                                                ₹{order.billDetails?.amount?.toLocaleString() || 0}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {order.billDetails?.billPhoto ? (
                                            <a href={order.billDetails.billPhoto} target="_blank" rel="noreferrer" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem' }}>
                                                View Receipt 📄
                                            </a>
                                        ) : (
                                            <span style={{ opacity: 0.4, fontSize: '0.85rem' }}>No Photo</span>
                                        )}
                                    </td>
                                    {user.role === 'admin' && (
                                        <td>
                                            {editingBillRef === order._tableRowId ? (
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button onClick={() => handleSaveBillEdit(order._id, order.billDetails?._id)} style={{ padding: '6px 14px', background: 'var(--accent-green)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold', transition: 'all 0.2s' }}>Save</button>
                                                    <button onClick={() => setEditingBillRef(null)} style={{ padding: '6px 14px', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold', transition: 'all 0.2s' }}>Cancel</button>
                                                </div>
                                            ) : (
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button onClick={() => { setEditingBillRef(order._tableRowId); setEditAmount(order.billDetails?.amount); }} style={{ padding: '6px 14px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold', transition: 'all 0.2s' }}>Edit</button>
                                                    <button onClick={() => handleDeleteBill(order._id, order.billDetails?._id)} style={{ padding: '6px 14px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold', transition: 'all 0.2s' }}>Delete</button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
