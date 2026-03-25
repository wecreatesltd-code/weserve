import { useState } from 'react';
import LiveOrders from '../shared/LiveOrders';
import ProcessHistory from '../admin/ProcessHistory';
import VendorBillUpload from '../vendor/VendorBillUpload';
import TransactionLedger from '../shared/TransactionLedger';
import CashClearance from '../admin/CashClearance';
import API_BASE from '../../services/api';


export default function SupportDashboard({ onOrderCreated, view = 'home', user }) {
    const [stats, setStats] = useState({ agents: 0, completed: 0, pending: 0, procurement: 0, logistics: 0 });
    const [orderType, setOrderType] = useState('purchase');
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        customerName: '',
        customerPhone: '',
        messageContent: '',
        pickupAddress: '',
        dropAddress: '',
        itemDescription: '',
        receiverName: '',
        receiverPhone: ''
    });

    useState(() => {
        const fetchStats = async () => {
            try {
                const [oRes, uRes] = await Promise.all([
                    fetch(`${API_BASE}/orders`),
                    fetch(`${API_BASE}/users`)
                ]);
                const orders = await oRes.json();
                const users = await uRes.json();

                setStats({
                    agents: users.filter(u => u.role === 'support' && u.isOnline).length,
                    completed: orders.filter(o => o.status === 'delivered').length,
                    pending: orders.filter(o => o.status === 'pending').length,
                    procurement: orders.filter(o => o.orderType === 'purchase').length,
                    logistics: orders.filter(o => o.orderType === 'logistics').length
                });
            } catch (err) { console.error(err); }
        };
        fetchStats();
    }, []);

    if (view === 'orders') return <LiveOrders user={user} />;
    if (view === 'history') return <ProcessHistory />;
    if (view === 'ledger') return <TransactionLedger user={user} />;
    if (view === 'cash') return <CashClearance user={user} />;
    if (view === 'upload_bill') return <VendorBillUpload user={user} />;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        const orderPayload = {
            orderType,
            status: 'pending',
            customerDetails: {
                name: formData.customerName,
                phone: formData.customerPhone
            },
            messageContent: orderType === 'purchase' ? formData.messageContent : `Logistics: ${formData.itemDescription}`,
            purchaseDetails: orderType === 'purchase' ? {
                items: formData.messageContent.split(',').map(i => i.trim()),
                deliveryAddress: formData.dropAddress
            } : undefined,
            logisticsDetails: orderType === 'logistics' ? {
                itemDescription: formData.itemDescription,
                pickupAddress: formData.pickupAddress,
                dropAddress: formData.dropAddress,
                receiverName: formData.receiverName,
                receiverPhone: formData.receiverPhone
            } : undefined,
            createdAt: new Date()
        };

        try {
            const response = await fetch(`${API_BASE}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                alert('Success: Ticket generated and pushed to live network!');
                setFormData({
                    customerName: '',
                    customerPhone: '',
                    messageContent: '',
                    pickupAddress: '',
                    dropAddress: '',
                    itemDescription: '',
                    receiverName: '',
                    receiverPhone: ''
                });
                if (onOrderCreated) onOrderCreated();
            } else {
                alert('Ticket failure. Please verify input data.');
            }
        } catch (error) {
            console.error('Error creating manual order:', error);
            alert('Core connection error. Check server availability.');
        } finally {
            setLoading(false);
        }
    };

    if (view === 'tickets') {
        return (
            <div className="animate-in">
                <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fff' }}>Manual Ticket Terminal</h2>
                    <p style={{ opacity: 0.6 }}>Create professional order manifests for offline requests</p>
                </div>
                <div className="glass-form" style={{ padding: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                        <h3 style={{ margin: 0 }}>Generate New Manifest</h3>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '12px' }}>
                            <button onClick={() => setOrderType('purchase')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: orderType === 'purchase' ? 'var(--primary)' : 'transparent', color: '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Procurement</button>
                            <button onClick={() => setOrderType('logistics')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: orderType === 'logistics' ? 'var(--primary)' : 'transparent', color: '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Logistics</button>
                        </div>
                    </div>
                    {/* REST OF THE FORM remains the same but separated */}
                    <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>CUSTOMER NAME</label>
                                <input type="text" name="customerName" className="glass-input" placeholder="Full Legal Name" value={formData.customerName} onChange={handleChange} required />
                            </div>
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>MOBILE NUMBER</label>
                                <input type="text" name="customerPhone" className="glass-input" placeholder="10 Digits" value={formData.customerPhone} onChange={handleChange} required />
                            </div>
                        </div>

                        {orderType === 'purchase' ? (
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>PROCUREMENT LIST</label>
                                <textarea name="messageContent" className="glass-input" placeholder="Comma separated list..." rows="4" value={formData.messageContent} onChange={handleChange} required></textarea>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div className="form-field">
                                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>MANIFEST DESCRIPTION</label>
                                    <input type="text" name="itemDescription" className="glass-input" placeholder="e.g. 5 Large Boxes" value={formData.itemDescription} onChange={handleChange} required />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <input type="text" name="pickupAddress" className="glass-input" placeholder="Pickup Hub" value={formData.pickupAddress} onChange={handleChange} required />
                                    <input type="text" name="dropAddress" className="glass-input" placeholder="Drop Destination" value={formData.dropAddress} onChange={handleChange} required />
                                </div>
                            </div>
                        )}
                        <input type="text" name="dropAddress" className="glass-input" placeholder="Delivery Address" value={formData.dropAddress} onChange={handleChange} required />
                        <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'SYNCING...' : '🚀 LAUNCH CYCLE'}</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Success Command Center
                        </h2>
                        <p style={{ opacity: 0.6 }}>Orchestrating the customer experience pipeline</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-form hover-lift" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ fontSize: '2rem' }}>👥</div>
                    <div>
                        <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800 }}>LIVE AGENTS</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--accent-green)' }}>{stats.agents} Online</div>
                    </div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ fontSize: '2rem' }}>🎟️</div>
                    <div>
                        <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800 }}>UNASSIGNED</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--accent-orange)' }}>{stats.pending} Tickets</div>
                    </div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ fontSize: '2rem' }}>🛒</div>
                    <div>
                        <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800 }}>PROCUREMENT</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900 }}>{stats.procurement} Active</div>
                    </div>
                </div>
                <div className="glass-form hover-lift" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ fontSize: '2rem' }}>🚛</div>
                    <div>
                        <div style={{ fontSize: '0.6rem', opacity: 0.5, fontWeight: 800 }}>LOGISTICS</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900 }}>{stats.logistics} Shifting</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', alignItems: 'flex-start' }}>
                <div className="glass-form" style={{ padding: '40px', textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📱</div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '10px' }}>WhatsApp Sync</h3>
                    <p style={{ opacity: 0.6, fontSize: '0.9rem', marginBottom: '30px' }}>Validate customer data via chat before logging the official ticket.</p>
                    <a href="https://web.whatsapp.com/" target="_blank" rel="noreferrer" className="btn-primary" style={{ display: 'block', background: '#25d366', border: 'none' }}>
                        Launch Web Portal
                    </a>
                </div>

                <div className="glass-form" style={{ padding: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Create Professional Ticket</h3>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '12px' }}>
                            <button
                                onClick={() => setOrderType('purchase')}
                                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: orderType === 'purchase' ? 'var(--primary)' : 'transparent', color: '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                            >Procurement</button>
                            <button
                                onClick={() => setOrderType('logistics')}
                                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: orderType === 'logistics' ? 'var(--primary)' : 'transparent', color: '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                            >Logistics</button>
                        </div>
                    </div>

                    <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>CUSTOMER NAME</label>
                                <input
                                    type="text"
                                    name="customerName"
                                    className="glass-input"
                                    placeholder="Full Legal Name"
                                    value={formData.customerName}
                                    onChange={handleChange}
                                    style={{ padding: '12px' }}
                                    required
                                />
                            </div>
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>MOBILE NUMBER</label>
                                <input
                                    type="text"
                                    name="customerPhone"
                                    className="glass-input"
                                    placeholder="10 Digits"
                                    value={formData.customerPhone}
                                    onChange={handleChange}
                                    style={{ padding: '12px' }}
                                    required
                                />
                            </div>
                        </div>

                        {orderType === 'purchase' ? (
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>PROCUREMENT LIST</label>
                                <textarea
                                    name="messageContent"
                                    className="glass-input"
                                    placeholder="Comma separated: Milk, Bread, Eggs..."
                                    rows="4"
                                    value={formData.messageContent}
                                    onChange={handleChange}
                                    style={{ padding: '12px' }}
                                    required
                                ></textarea>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div className="form-field">
                                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>MANIFEST DESCRIPTION</label>
                                    <input
                                        type="text"
                                        name="itemDescription"
                                        className="glass-input"
                                        placeholder="e.g. 5 Large Boxes, Furniture"
                                        value={formData.itemDescription}
                                        onChange={handleChange}
                                        style={{ padding: '12px' }}
                                        required
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div className="form-field">
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>PICKUP HUB</label>
                                        <input
                                            type="text"
                                            name="pickupAddress"
                                            className="glass-input"
                                            placeholder="Origin Point"
                                            value={formData.pickupAddress}
                                            onChange={handleChange}
                                            style={{ padding: '12px' }}
                                            required
                                        />
                                    </div>
                                    <div className="form-field">
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>DROP DESTINATION</label>
                                        <input
                                            type="text"
                                            name="dropAddress"
                                            className="glass-input"
                                            placeholder="Target Point"
                                            value={formData.dropAddress}
                                            onChange={handleChange}
                                            style={{ padding: '12px' }}
                                            required
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div className="form-field">
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>RECEIVER NAME</label>
                                        <input
                                            type="text"
                                            name="receiverName"
                                            className="glass-input"
                                            placeholder="Target Recipient"
                                            value={formData.receiverName}
                                            onChange={handleChange}
                                            style={{ padding: '12px' }}
                                            required
                                        />
                                    </div>
                                    <div className="form-field">
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>RECEIVER PHONE</label>
                                        <input
                                            type="text"
                                            name="receiverPhone"
                                            className="glass-input"
                                            placeholder="Contact at drop-off"
                                            value={formData.receiverPhone}
                                            onChange={handleChange}
                                            style={{ padding: '12px' }}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {orderType === 'purchase' && (
                            <div className="form-field">
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', display: 'block' }}>DELIVERY ADDRESS</label>
                                <input
                                    type="text"
                                    name="dropAddress"
                                    className="glass-input"
                                    placeholder="Destination Point"
                                    value={formData.dropAddress}
                                    onChange={handleChange}
                                    style={{ padding: '12px' }}
                                    required
                                />
                            </div>
                        )}

                        <button type="submit" className="btn-primary shadow-premium hover-lift" disabled={loading} style={{ marginTop: '20px', padding: '18px' }}>
                            {loading ? 'SYNCING...' : (orderType === 'purchase' ? '🚀 LAUNCH PROCUREMENT CYCLE' : '🚛 INITIATE SHIFTING COMMAND')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
