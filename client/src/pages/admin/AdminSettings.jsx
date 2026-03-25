import React, { useState } from 'react';
import API_BASE from '../../services/api';

export default function AdminSettings() {
    const [settings, setSettings] = useState({
        siteName: 'WeServices',
        maintenanceMode: false,
        deliveryFee: 40,
        supportEmail: 'support@weservices.com'
    });

    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings({
            ...settings,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSave = (e) => {
        e.preventDefault();
        setSaving(true);
        // Simulate API call
        setTimeout(() => {
            setSaving(false);
            alert("Settings saved successfully!");
        }, 800);
    };

    return (
        <div className="animate-in">
            <div className="dashboard-header" style={{ marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Platform Settings</h2>
                <p style={{ opacity: 0.6 }}>Configure global parameters and application preferences.</p>
            </div>

            <div className="glass-form" style={{ maxWidth: '600px', margin: '0 auto', padding: '30px' }}>
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>App Name</label>
                        <input
                            name="siteName"
                            type="text"
                            className="glass-input"
                            style={{ margin: 0 }}
                            value={settings.siteName}
                            onChange={handleChange}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>Base Delivery Fee (₹)</label>
                        <input
                            name="deliveryFee"
                            type="number"
                            className="glass-input"
                            style={{ margin: 0 }}
                            value={settings.deliveryFee}
                            onChange={handleChange}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>Support Email Address</label>
                        <input
                            name="supportEmail"
                            type="email"
                            className="glass-input"
                            style={{ margin: 0 }}
                            value={settings.supportEmail}
                            onChange={handleChange}
                        />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '10px', background: 'rgba(245, 158, 11, 0.1)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                        <input
                            name="maintenanceMode"
                            type="checkbox"
                            id="maintenance"
                            checked={settings.maintenanceMode}
                            onChange={handleChange}
                            style={{ width: '22px', height: '22px', cursor: 'pointer' }}
                        />
                        <label htmlFor="maintenance" style={{ color: 'var(--accent-orange)', fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}>
                            Enable Maintenance Mode (Restricts customer logins)
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="btn-primary"
                        style={{ marginTop: '20px', padding: '16px', fontSize: '1.05rem', fontWeight: '800' }}
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : '💾 Save Settings'}
                    </button>

                </form>
            </div>
        </div>
    );
}
