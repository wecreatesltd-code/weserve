import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import API_BASE from '../../services/api';



const BillingModal = ({ isOpen, onClose, onSubmit, order }) => {
    const [itemTotal, setItemTotal] = useState('');
    const [serviceCharge, setServiceCharge] = useState('');

    useEffect(() => {
        if (isOpen && order) {
            setItemTotal(order.billing?.itemTotal?.toString() || '');
            setServiceCharge(order.billing?.serviceCharge?.toString() || '');
        }
    }, [isOpen, order]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const billing = {
            itemTotal: parseFloat(itemTotal) || 0,
            serviceCharge: parseFloat(serviceCharge) || 0,
            grandTotal: (parseFloat(itemTotal) || 0) + (parseFloat(serviceCharge) || 0)
        };
        // Logistics orders go straight to 'picked-up' after fee confirmation since the partner is already at pickup point
        const nextStatus = order.orderType === 'logistics' ? 'picked-up' : 'ready';
        onSubmit(order._id, nextStatus, billing);
    };

    return createPortal(
        <div className="modal-overlay animate-in" style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999999,
            padding: '20px'
        }}>
            <div className="modal-content glass-form" style={{ width: '100%', maxWidth: '420px', padding: '30px' }}>
                <h3 style={{ marginBottom: '25px', textAlign: 'center', fontSize: '1.5rem' }}>💳 Final Bill Details</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="form-field">
                        <label style={{ display: 'block', marginBottom: '8px', opacity: 0.8 }}>Item Cost (to be paid to Vendor)</label>
                        <input
                            type="number"
                            placeholder="₹ 0.00"
                            value={itemTotal}
                            onChange={(e) => setItemTotal(e.target.value)}
                            required
                            readOnly={order.orderType === 'purchase'}
                            style={{ 
                                width: '100%', 
                                padding: '12px', 
                                background: order.orderType === 'purchase' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)', 
                                border: '1px solid rgba(255,255,255,0.1)', 
                                borderRadius: '10px', 
                                color: 'white',
                                cursor: order.orderType === 'purchase' ? 'not-allowed' : 'text'
                            }}
                        />
                    </div>
                    <div className="form-field">
                        <label style={{ display: 'block', marginBottom: '8px', opacity: 0.8 }}>Service Charge (WeServices Fee)</label>
                        <input
                            type="number"
                            placeholder="₹ 0.00"
                            value={serviceCharge}
                            onChange={(e) => setServiceCharge(e.target.value)}
                            required
                            style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: 'white' }}
                        />
                    </div>

                    <div style={{ padding: '20px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', marginTop: '5px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ opacity: 0.8 }}>Total Amount:</span>
                            <span style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--accent-green)' }}>
                                ₹ {(parseFloat(itemTotal) || 0) + (parseFloat(serviceCharge) || 0)}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '10px' }}>
                        <button type="button" onClick={onClose} className="btn-decline" style={{ width: '100%', padding: '14px', borderRadius: '12px' }}>Cancel</button>
                        <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', background: 'var(--accent-green)', borderRadius: '12px' }}>Confirm & Notify</button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
};

const LiveOrders = ({ user }) => {
    const userRole = user?.role;
    const [orders, setOrders] = useState([]);
    const [oldOrders, setOldOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [modalOrder, setModalOrder] = useState(null);
    const [historySearchTerm, setHistorySearchTerm] = useState('');
    const [historyStatusFilter, setHistoryStatusFilter] = useState('all');
    const [activeTab, setActiveTab] = useState('live');

    const getStatusLabel = (order) => {
        const isLogistics = order.orderType === 'logistics';
        switch (order.status) {
            case 'pending': return '⏳ Pending';
            case 'accepted': return isLogistics ? '🚚 Accepted' : '✅ Accepted';
            case 'processing': return isLogistics ? '📍 To Pickup' : '👨‍🍳 Preparing';
            case 'ready': return isLogistics ? '📦 Shifting' : '🎯 Ready';
            case 'picked-up': return isLogistics ? '🚚 In Transit' : '🛵 Out for Delivery';
            case 'delivered': return '✨ Delivered';
            case 'declined': return '❌ Declined';
            case 'cancelled': return '❌ Cancelled';
            default: return order.status?.toUpperCase();
        }
    };

    const fetchOrders = async () => {
        try {
            const response = await fetch(`${API_BASE}/orders`);
            const data = await response.json();

            // Comprehensive active lifecycle statuses
            const activeStatuses = ['pending', 'accepted', 'processing', 'ready', 'picked-up'];
            let filtered = data.filter(order => activeStatuses.includes(order.status));

            // Role-based visibility and filtering
            if (userRole === 'vendor') {
                // Vendors only handle procurement (Purchase orders)
                filtered = filtered.filter(order => {
                    if (order.orderType !== 'purchase') return false;
                    if (order.status === 'accepted') return true;
                    if (order.status === 'processing') {
                        const vendorId = order.assignedVendor?._id || order.assignedVendor;
                        return vendorId === user?._id;
                    }
                    return false;
                });
            } else if (userRole === 'partner') {
                filtered = filtered.filter(order => {
                    if (order.orderType === 'logistics') {
                        // Logistics Flow for Partners: Accepted (Any) -> Processing (Self) -> Picked Up (Self)
                        if (order.status === 'accepted') return true;
                        if (['processing', 'picked-up'].includes(order.status)) {
                            const partnerId = order.assignedPartner?._id || order.assignedPartner;
                            return partnerId === user?._id;
                        }
                    } else {
                        // Procurement Flow for Partners: Ready (Any) -> Picked Up (Self)
                        if (order.status === 'ready') return true;
                        if (order.status === 'picked-up') {
                            const partnerId = order.assignedPartner?._id || order.assignedPartner;
                            return partnerId === user?._id;
                        }
                    }
                    return false;
                });
            }
            // Support and Admin see all requested active statuses

            setOrders(filtered);

            let legacy = data.filter(order => ['delivered', 'cancelled', 'declined'].includes(order.status));
            if (userRole === 'vendor') {
                legacy = legacy.filter(order => {
                    const vendorId = order.assignedVendor?._id || order.assignedVendor;
                    return vendorId === user?._id;
                });
            } else if (userRole === 'partner') {
                legacy = legacy.filter(order => {
                    const partnerId = order.assignedPartner?._id || order.assignedPartner;
                    return partnerId === user?._id;
                });
            }
            setOldOrders(legacy);

            setLoading(false);
        } catch (error) {
            console.error('Error fetching orders:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000); // 10s auto-refresh
        return () => clearInterval(interval);
    }, []);

    const handleAction = async (orderId, status, billing = null) => {
        try {
            const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, billing, userId: user?._id })
            });
            if (response.ok) {
                setModalOrder(null);
                fetchOrders();
            }
        } catch (error) {
            console.error('Error updating order status:', error);
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            order.customerDetails?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customerDetails?.phone?.includes(searchTerm) ||
            order._id.toString().toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const filteredOldOrders = oldOrders.filter(order => {
        const matchesSearch =
            order.customerDetails?.name?.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
            order.customerDetails?.phone?.includes(historySearchTerm) ||
            order._id.toString().toLowerCase().includes(historySearchTerm.toLowerCase());

        const matchesStatus = historyStatusFilter === 'all' || order.status === historyStatusFilter;

        return matchesSearch && matchesStatus;
    });

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>Syncing Live Operations...</p>
        </div>
    );

    return (
        <div className="animate-in">
            <BillingModal
                isOpen={!!modalOrder}
                onClose={() => setModalOrder(null)}
                onSubmit={handleAction}
                order={modalOrder}
            />

            <div className="dashboard-header" style={{ marginBottom: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            {userRole === 'partner' ? 'Delivery Task Terminal' : 'Live Operations Hub'}
                        </h2>
                        <p style={{ opacity: 0.6 }}>
                            {userRole === 'partner' ? 'Manage your active pickups and deliveries' : 'Real-time monitoring of service network'}
                        </p>
                    </div>
                    <div className="live-badge">
                        <span className="dot"></span> LIVE
                    </div>
                </div>
            </div>

            <div className="tab-navigation glass-form" style={{ display: 'flex', gap: '10px', marginBottom: '30px', padding: '10px', borderRadius: '15px' }}>
                <button
                    onClick={() => setActiveTab('live')}
                    style={{
                        flex: 1, padding: '12px', borderRadius: '10px', fontWeight: 'bold', transition: 'all 0.3s',
                        background: activeTab === 'live' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'live' ? 'white' : 'rgba(255,255,255,0.6)',
                        border: 'none', cursor: 'pointer'
                    }}
                >
                    🟢 Live Orders
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    style={{
                        flex: 1, padding: '12px', borderRadius: '10px', fontWeight: 'bold', transition: 'all 0.3s',
                        background: activeTab === 'history' ? 'rgba(255,255,255,0.2)' : 'transparent',
                        color: activeTab === 'history' ? 'white' : 'rgba(255,255,255,0.6)',
                        border: 'none', cursor: 'pointer'
                    }}
                >
                    📚 History & Completed Orders
                </button>
            </div>

            {activeTab === 'live' ? (
                <>
                    {/* Filter Bar */}
                    <div className="filter-bar glass-form" style={{
                        display: 'flex',
                        gap: '15px',
                        marginBottom: '40px',
                        flexWrap: 'wrap',
                        padding: '20px',
                        borderRadius: '18px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.05)'
                    }}>
                        <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', fontSize: '1.2rem', opacity: 0.4 }}>🔍</span>
                            <input
                                type="text"
                                placeholder="Search by ID, Name or Phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '14px 14px 14px 45px',
                                    background: 'rgba(15, 23, 42, 0.4)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    color: 'white',
                                    outline: 'none',
                                    transition: 'all 0.3s'
                                }}
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{
                                padding: '14px 25px',
                                background: 'rgba(15, 23, 42, 0.4)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                color: 'white',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="all">🌐 All Stages</option>
                            {['support', 'admin'].includes(userRole) && <option value="pending">⏳ Pending</option>}
                            {['support', 'admin', 'vendor'].includes(userRole) && <option value="accepted">✅ Accepted</option>}
                            {['support', 'admin', 'vendor'].includes(userRole) && <option value="processing">⚙️ In Progress</option>}
                            {['support', 'admin', 'partner'].includes(userRole) && <option value="ready">🎯 Ready</option>}
                            {['support', 'admin', 'partner'].includes(userRole) && <option value="picked-up">🚚 Out for Delivery</option>}
                        </select>

                        <div style={{ display: 'flex', alignItems: 'center', padding: '0 10px', color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: '600' }}>
                            Active: <span style={{ color: 'var(--primary)', marginLeft: '8px' }}>{filteredOrders.length}</span>
                        </div>
                    </div>

                    <div className="vendor-grid">
                        {filteredOrders.length === 0 ? (
                            <div className="empty-state glass-form" style={{ gridColumn: '1 / -1', padding: '80px 20px' }}>
                                <div className="icon" style={{ fontSize: '4rem', marginBottom: '20px' }}>📭</div>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>No Tasks Found</h3>
                                <p style={{ opacity: 0.6 }}>Stay alert. New requests will appear here in real-time.</p>
                            </div>
                        ) : (
                            filteredOrders.map(order => (
                                <div key={order._id} className="vendor-card animate-in glass-card">
                                    <div className="vendor-card-header">
                                        <span className={`order-type status-${order.status}`} style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '800', letterSpacing: '0.5px' }}>
                                            {getStatusLabel(order)}
                                        </span>
                                        {order.orderType && (
                                            <span style={{ fontSize: '0.75rem', opacity: 0.6, fontWeight: '700' }}>
                                                {order.orderType === 'purchase' ? '🛒 PURCHASE' : '📦 LOGISTICS'}
                                            </span>
                                        )}
                                    </div>

                                    <div className="customer-info" style={{ padding: '15px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                                👤
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <strong style={{ fontSize: '1.1rem' }}>{order.customerDetails?.name || 'Customer'}</strong>
                                                <span style={{ fontSize: '0.8rem', opacity: 0.5 }}>#{order._id.toString().slice(-6).toUpperCase()}</span>
                                            </div>
                                        </div>
                                        <div style={{ marginTop: '15px', color: 'var(--accent-green)', fontWeight: '600', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span>📞</span> {order.customerDetails?.phone}
                                        </div>
                                        {(order.assignedVendor || order.assignedPartner) && (
                                            <div style={{ marginTop: '12px', padding: '10px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '700', display: 'flex', flexDirection: 'column', gap: '4px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                                                {order.assignedVendor && <span>🏪 Processing By: {order.assignedVendor.name}</span>}
                                                {order.assignedPartner && <span>🚚 Delivered By: {order.assignedPartner.name}</span>}
                                            </div>
                                        )}
                                    </div>

                                    <div className="order-content" style={{ marginBottom: '20px' }}>
                                        {order.orderType === 'logistics' && order.logisticsDetails ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                                <div style={{ padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#6366f1', textTransform: 'uppercase', marginBottom: '8px' }}>📍 Pickup Point</div>
                                                    <div style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{order.logisticsDetails.pickupAddress}</div>
                                                </div>
                                                <div style={{ padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#10b981', textTransform: 'uppercase', marginBottom: '8px' }}>🏁 Destination</div>
                                                    <div style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{order.logisticsDetails.dropAddress}</div>
                                                </div>
                                                <div style={{ padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#f59e0b', textTransform: 'uppercase', marginBottom: '8px' }}>📋 Item Details</div>
                                                    <div style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{order.logisticsDetails.itemDescription}</div>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="message-bubble" style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '12px', fontSize: '0.95rem', lineHeight: '1.5', border: '1px solid rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.8)' }}>
                                                {order.messageContent || "No description provided."}
                                            </p>
                                        )}

                                        {order.mediaData && (
                                            <div className="media-preview" style={{ marginTop: '15px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                <img
                                                    src={`data:image/jpeg;base64,${order.mediaData}`}
                                                    alt="Order Media"
                                                    className="order-image"
                                                    style={{ width: '100%', display: 'block' }}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="vendor-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        {['admin', 'support'].includes(userRole) ? (
                                            <div style={{ gridColumn: 'span 2', marginBottom: '10px' }}>
                                                <select
                                                    className="glass-input"
                                                    value={order.status}
                                                    onChange={(e) => {
                                                        const newStatus = e.target.value;
                                                        if (newStatus === 'ready') setModalOrder(order);
                                                        else handleAction(order._id, newStatus);
                                                    }}
                                                    style={{ width: '100%', padding: '12px', fontWeight: 'bold', background: 'rgba(255,255,255,0.05)' }}
                                                >
                                                    <option value="pending" style={{ color: 'black' }}>⏳ Pending</option>
                                                    <option value="accepted" style={{ color: 'black' }}>✅ Accepted</option>
                                                    {order.orderType === 'purchase' && <option value="processing" style={{ color: 'black' }}>👨‍🍳 Processing</option>}
                                                    <option value="ready" style={{ color: 'black' }}>🎯 Ready for Delivery</option>
                                                    <option value="picked-up" style={{ color: 'black' }}>📦 Picked Up</option>
                                                    <option value="delivered" style={{ color: 'black' }}>✨ Delivered</option>
                                                    <option value="declined" style={{ color: 'black' }}>❌ Declined / Cancelled</option>
                                                </select>
                                                {/* Direct Logistics Dispatch Button (Disabled in favour of new flow) */}
                                                {/* {order.orderType === 'logistics' && ['pending', 'accepted'].includes(order.status) && (
                                            <button 
                                                className="btn-primary shadow-premium"
                                                onClick={() => setModalOrder(order)}
                                                style={{ gridColumn: 'span 2', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', padding: '12px', borderRadius: '10px', marginTop: '10px', fontWeight: '800' }}
                                            >
                                                🎯 Ready for Dispatch (Skip Vendor)
                                            </button>
                                        )} */}
                                            </div>
                                        ) : (
                                            <>
                                                {/* PROCUREMENT: ACCEPTED -> PROCESSING (Vendor) */}
                                                {order.status === 'accepted' && order.orderType === 'purchase' && userRole === 'vendor' && (
                                                    <button
                                                        className="btn-primary"
                                                        style={{ gridColumn: 'span 2', background: 'var(--accent-orange)', padding: '12px', borderRadius: '10px', fontWeight: '700' }}
                                                        onClick={() => handleAction(order._id, 'processing')}
                                                    >
                                                        🚀 Start Processing
                                                    </button>
                                                )}

                                                {/* LOGISTICS: ACCEPTED -> PROCESSING (Partner) */}
                                                {order.status === 'accepted' && order.orderType === 'logistics' && userRole === 'partner' && (
                                                    <button
                                                        className="btn-primary shadow-premium"
                                                        style={{ gridColumn: 'span 2', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', padding: '12px', borderRadius: '10px', fontWeight: '800' }}
                                                        onClick={() => handleAction(order._id, 'processing')}
                                                    >
                                                        🚚 Accept & Start Shifting
                                                    </button>
                                                )}

                                                {/* LOGISTICS: PROCESSING -> PICKED UP (Partner) */}
                                                {order.status === 'processing' && order.orderType === 'logistics' && userRole === 'partner' && (
                                                    <button
                                                        className="btn-primary shadow-premium"
                                                        style={{ gridColumn: 'span 2', background: 'linear-gradient(135deg, #10b981, #14b8a6)', padding: '12px', borderRadius: '10px', fontWeight: '800' }}
                                                        onClick={() => setModalOrder(order)}
                                                    >
                                                        📦 Confirm Pickup & Set Fee
                                                    </button>
                                                )}

                                                {/* STAGE 4: READY -> PICKED UP (Partner - Any order type) */}
                                                {order.status === 'ready' && userRole === 'partner' && (
                                                    <button
                                                        className="btn-primary"
                                                        style={{ gridColumn: 'span 2', background: '#3b82f6', padding: '12px', borderRadius: '10px', fontWeight: '700' }}
                                                        onClick={() => handleAction(order._id, 'picked-up')}
                                                    >
                                                        📦 Mark as Picked Up
                                                    </button>
                                                )}

                                                {/* STAGE 5: PICKED UP -> DELIVERED (Partner) */}
                                                {order.status === 'picked-up' && userRole === 'partner' && (
                                                    <button
                                                        className="btn-primary"
                                                        style={{ gridColumn: 'span 2', background: 'var(--accent-green)', padding: '12px', borderRadius: '10px', fontWeight: '700' }}
                                                        onClick={() => handleAction(order._id, 'delivered')}
                                                    >
                                                        🏁 Mark as Delivered
                                                    </button>
                                                )}
                                            </>
                                        )}

                                        {/* COMMUNICATION HELPERS (Universal for active tasks) */}
                                        <a
                                            href={`https://wa.me/${order.customerDetails?.phone}`}
                                            target="_blank" rel="noreferrer"
                                            className="btn-link"
                                            style={{ gridColumn: 'span 2', textAlign: 'center', marginTop: '10px', fontSize: '0.85rem', fontWeight: '700', color: '#25d366' }}
                                        >
                                            💬 Chat on WhatsApp
                                        </a>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </>
            ) : oldOrders.length > 0 ? (
                <div className="glass-form animate-in" style={{ maxWidth: '100%', padding: 0 }}>
                    <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>History & Completed Orders</h3>
                                <p style={{ fontSize: '0.85rem', opacity: 0.6 }}>Manage past orders and view history.</p>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input
                                    type="text"
                                    placeholder="Search history by name, phone or ID..."
                                    value={historySearchTerm}
                                    onChange={(e) => setHistorySearchTerm(e.target.value)}
                                    className="glass-input"
                                    style={{ padding: '10px 15px', fontSize: '0.85rem', width: '250px' }}
                                />
                                <select
                                    className="glass-input"
                                    value={historyStatusFilter}
                                    onChange={(e) => setHistoryStatusFilter(e.target.value)}
                                    style={{ padding: '10px 15px', fontSize: '0.85rem', width: 'auto' }}
                                >
                                    <option value="all">Status: All</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="declined">Declined</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Order Info</th>
                                    <th>Assigned</th>
                                    <th>Status / Override</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOldOrders.map(order => (
                                    <tr key={order._id}>
                                        <td>
                                            <div style={{ fontWeight: 800 }}>#{order._id.toString().slice(-6).toUpperCase()}</div>
                                            <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{order.customerDetails?.name} - {order.customerDetails?.phone}</div>
                                            <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                                        </td>
                                        <td>
                                            <div style={{ fontSize: '0.85rem' }}>
                                                {order.assignedVendor ? `🏪 ${order.assignedVendor.name}` : ''}
                                                {order.assignedVendor && order.assignedPartner ? <br /> : ''}
                                                {order.assignedPartner ? `🚚 ${order.assignedPartner.name}` : ''}
                                                {!order.assignedVendor && !order.assignedPartner ? <span style={{ opacity: 0.4 }}>Unassigned</span> : ''}
                                            </div>
                                        </td>
                                        <td>
                                            <select
                                                className="glass-input"
                                                value={order.status}
                                                disabled={userRole === 'vendor' || userRole === 'partner'}
                                                onChange={(e) => {
                                                    const newStatus = e.target.value;
                                                    if (newStatus === 'ready') setModalOrder(order);
                                                    else handleAction(order._id, newStatus);
                                                }}
                                                style={{ padding: '8px', fontSize: '0.85rem', fontWeight: 'bold', width: 'auto', background: 'rgba(255,255,255,0.1)' }}
                                            >
                                                <option value="pending" style={{ color: 'black' }}>⏳ Pending</option>
                                                <option value="accepted" style={{ color: 'black' }}>✅ Accepted</option>
                                                <option value="processing" style={{ color: 'black' }}>👨‍🍳 Processing</option>
                                                <option value="ready" style={{ color: 'black' }}>🎯 Ready for Delivery</option>
                                                <option value="picked-up" style={{ color: 'black' }}>📦 Picked Up</option>
                                                <option value="delivered" style={{ color: 'black' }}>✨ Delivered</option>
                                                <option value="declined" style={{ color: 'black' }}>❌ Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="empty-state glass-form animate-in" style={{ padding: '80px 20px' }}>
                    <div className="icon" style={{ fontSize: '4rem', marginBottom: '20px' }}>📚</div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>No History Found</h3>
                    <p style={{ opacity: 0.6 }}>Completed and cancelled orders will appear here.</p>
                </div>
            )}

            <style jsx>{`
                .live-badge {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: rgba(239, 68, 68, 0.1);
                    color: #ef4444;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    font-weight: 800;
                    border: 1px solid rgba(239, 68, 68, 0.2);
                }
                .dot {
                    width: 8px;
                    height: 8px;
                    background: #ef4444;
                    border-radius: 50%;
                    animation: pulse 1.5s infinite;
                }
                @keyframes pulse {
                    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
                    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
                }
                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 400px;
                    gap: 20px;
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(99, 102, 241, 0.1);
                    border-top-color: var(--primary);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                .glass-card {
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    transition: all 0.3s ease;
                }
                .glass-card:hover {
                    transform: translateY(-5px);
                    background: rgba(255, 255, 255, 0.05);
                    border-color: rgba(255, 255, 255, 0.1);
                }
                .status-ready { background: #3b82f6 !important; }
                .status-picked-up { background: #f59e0b !important; }
            `}</style>
        </div>
    );
};

export default LiveOrders;
