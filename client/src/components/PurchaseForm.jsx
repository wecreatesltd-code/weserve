import { useState, useEffect } from 'react';
import API_BASE from '../services/api';

export default function PurchaseForm({ onSubmitSuccess, initialItems = '' }) {
  const [formData, setFormData] = useState({
    items: initialItems,
    preferredStore: '',
    estimatedBudget: '',
    deliveryAddress: '',
    customerName: '',
    customerPhone: ''
  });

  useEffect(() => {
    if (initialItems) {
      setFormData(prev => ({ ...prev, items: initialItems }));
    }
  }, [initialItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      orderType: 'purchase',
      customerDetails: {
        name: formData.customerName,
        phone: formData.customerPhone
      },
      purchaseDetails: {
        items: formData.items.split(',').map(item => item.trim()),
        preferredStore: formData.preferredStore,
        estimatedBudget: Number(formData.estimatedBudget),
        deliveryAddress: formData.deliveryAddress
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
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="form-group">
          <label style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: '0.85rem' }}>Items Required</label>
          <input
            type="text"
            className="glass-input"
            placeholder="e.g. Bread, Milk, Apples"
            required
            value={formData.items}
            onChange={e => setFormData({ ...formData, items: e.target.value })}
            style={{ padding: '15px' }}
          />
        </div>
        <div className="form-group">
          <label style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: '0.85rem' }}>Preferred Store</label>
          <input
            type="text"
            className="glass-input"
            placeholder="Store name (optional)"
            value={formData.preferredStore}
            onChange={e => setFormData({ ...formData, preferredStore: e.target.value })}
            style={{ padding: '15px' }}
          />
        </div>
        <div className="form-group">
          <label style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: '0.85rem' }}>Delivery Address</label>
          <textarea
            className="glass-input"
            rows="3"
            required
            value={formData.deliveryAddress}
            onChange={e => setFormData({ ...formData, deliveryAddress: e.target.value })}
            style={{ padding: '15px' }}
          ></textarea>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="form-group">
            <label style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: '0.85rem' }}>Customer Name</label>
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
            <label style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: '0.85rem' }}>WhatsApp Number</label>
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
        <button type="submit" className="btn-primary shadow-premium hover-lift" style={{ marginTop: '20px', padding: '18px', background: '#10b981', border: 'none', width: '100%', color: 'white', borderRadius: '15px', fontWeight: '800' }}>
          🚀 Launch Procurement Cycle
        </button>
      </form>
    </div>
  );
}
