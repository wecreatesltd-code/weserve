import { useState, useEffect } from 'react';
import API_BASE from '../services/api';

export default function LogisticsForm({ onSubmitSuccess, user, initialItems = '' }) {
  const [formData, setFormData] = useState({
    itemDescription: initialItems,
    pickupAddress: '',
    dropAddress: '',
    receiverName: '',
    receiverPhone: '',
    customerName: user?.name || '',
    customerPhone: user?.phone || ''
  });

  useEffect(() => {
    if (initialItems) {
      setFormData(prev => ({ ...prev, itemDescription: initialItems }));
    }
  }, [initialItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      orderType: 'logistics',
      customerDetails: {
        name: formData.customerName,
        phone: formData.customerPhone
      },
      logisticsDetails: {
        itemDescription: formData.itemDescription,
        pickupAddress: formData.pickupAddress,
        dropAddress: formData.dropAddress,
        receiverName: formData.receiverName,
        receiverPhone: formData.receiverPhone
      }
    };

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) onSubmitSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-in">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="form-group">
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Pickup From</label>
            <textarea
              className="glass-input"
              placeholder="Complete address for pickup"
              required
              rows="3"
              value={formData.pickupAddress}
              onChange={e => setFormData({ ...formData, pickupAddress: e.target.value })}
              style={{ padding: '15px' }}
            ></textarea>
          </div>
          <div className="form-group">
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Drop To</label>
            <textarea
              className="glass-input"
              placeholder="Complete destination address"
              required
              rows="3"
              value={formData.dropAddress}
              onChange={e => setFormData({ ...formData, dropAddress: e.target.value })}
              style={{ padding: '15px' }}
            ></textarea>
          </div>
        </div>

        <div className="form-group">
          <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Items to Shift / Carry</label>
          <input
            type="text"
            className="glass-input"
            placeholder="e.g. 2 Sofa sets, 3 boxes of clothes..."
            required
            value={formData.itemDescription}
            onChange={e => setFormData({ ...formData, itemDescription: e.target.value })}
            style={{ padding: '15px' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="form-group">
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Receiver Name</label>
            <input
              type="text"
              className="glass-input"
              placeholder="Person receiving the items"
              required
              value={formData.receiverName}
              onChange={e => setFormData({ ...formData, receiverName: e.target.value })}
              style={{ padding: '15px' }}
            />
          </div>
          <div className="form-group">
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Receiver Phone</label>
            <input
              type="tel"
              className="glass-input"
              placeholder="WhatsApp for delivery code"
              required
              value={formData.receiverPhone}
              onChange={e => setFormData({ ...formData, receiverPhone: e.target.value })}
              style={{ padding: '15px' }}
            />
          </div>
        </div>

        {!user && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="form-group">
              <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Your Name</label>
              <input
                type="text"
                className="glass-input"
                required
                value={formData.customerName}
                onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                style={{ padding: '15px' }}
              />
            </div>
            <div className="form-group">
              <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)' }}>Your Mobile</label>
              <input
                type="tel"
                className="glass-input"
                required
                value={formData.customerPhone}
                onChange={e => setFormData({ ...formData, customerPhone: e.target.value })}
                style={{ padding: '15px' }}
              />
            </div>
          </div>
        )}

        <button type="submit" className="btn-primary shadow-premium hover-lift" style={{ marginTop: '20px', padding: '18px', background: '#3b82f6', border: 'none', color: 'white', fontWeight: '800' }}>
          🚛 Deploy Logistics Support
        </button>
      </form>
    </div>
  );
}
