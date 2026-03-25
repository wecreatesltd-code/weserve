import React from 'react';

export default function Profile({ user, activeRole }) {
  const isCustomer = activeRole === 'customer';

  if (!user) {
    return (
      <div className="animate-in">
        <h2 style={{ color: isCustomer ? '#1e293b' : '#fff' }}>Please log in to view your profile</h2>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div className="dashboard-header" style={{ marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h2 style={{ 
          fontSize: '1.8rem', 
          fontWeight: '800', 
          background: isCustomer ? 'none' : 'linear-gradient(90deg, #fff, #94a3b8)', 
          WebkitBackgroundClip: isCustomer ? 'none' : 'text', 
          WebkitTextFillColor: isCustomer ? '#1e293b' : 'transparent',
          color: isCustomer ? '#1e293b' : 'inherit'
        }}>
          My Profile
        </h2>
        <p style={{ opacity: 0.6, color: isCustomer ? '#64748b' : 'inherit' }}>Manage your personal information</p>
      </div>

      <div className="glass-form shadow-premium" style={{ 
        maxWidth: '600px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '24px',
        background: isCustomer ? 'white' : 'rgba(255,255,255,0.03)',
        border: isCustomer ? '1px solid rgba(0,0,0,0.05)' : '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingBottom: '24px', borderBottom: isCustomer ? '1px solid rgba(0,0,0,0.05)' : '1px solid rgba(255,255,255,0.05)' }}>
          <img
            src={`https://ui-avatars.com/api/?name=${user.name || 'User'}&background=6366f1&color=fff&size=100`}
            alt="Profile Avatar"
            style={{ borderRadius: '50%', border: isCustomer ? '4px solid rgba(0,0,0,0.05)' : '4px solid rgba(255,255,255,0.1)' }}
          />
          <div>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.5rem', fontWeight: 800, color: isCustomer ? '#1e293b' : 'white' }}>{user.name}</h3>
            <span className="status-indicator" style={{ color: isCustomer ? '#10b981' : 'var(--accent-green)' }}>● {user.role.toUpperCase()}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="input-group">
            <label style={{ fontSize: '0.85rem', opacity: 0.7, fontWeight: 700, marginBottom: '5px', display: 'block', color: isCustomer ? '#64748b' : 'inherit' }}>Full Name</label>
            <div style={{ padding: '12px 16px', background: isCustomer ? '#f8fafc' : 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '1rem', color: isCustomer ? '#334155' : 'white' }}>
              {user.name}
            </div>
          </div>

          <div className="input-group">
            <label style={{ fontSize: '0.85rem', opacity: 0.7, fontWeight: 700, marginBottom: '5px', display: 'block', color: isCustomer ? '#64748b' : 'inherit' }}>Phone Number</label>
            <div style={{ padding: '12px 16px', background: isCustomer ? '#f8fafc' : 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '1rem', fontFamily: 'monospace', color: isCustomer ? '#334155' : 'white' }}>
              {user.phone}
            </div>
          </div>

          <div className="input-group">
            <label style={{ fontSize: '0.85rem', opacity: 0.7, fontWeight: 700, marginBottom: '5px', display: 'block', color: isCustomer ? '#64748b' : 'inherit' }}>Assigned Role</label>
            <div style={{ padding: '12px 16px', background: isCustomer ? '#f8fafc' : 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '1rem', textTransform: 'capitalize', color: isCustomer ? '#334155' : 'white' }}>
              {user.role}
            </div>
          </div>

          <div className="input-group">
            <label style={{ fontSize: '0.85rem', opacity: 0.7, fontWeight: 700, marginBottom: '5px', display: 'block', color: isCustomer ? '#64748b' : 'inherit' }}>System Status</label>
            <div style={{ padding: '12px 16px', background: isCustomer ? 'rgba(16, 185, 129, 0.05)' : 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '1rem', color: '#10b981', fontWeight: 800 }}>
              {user.status === 'active' ? 'ACTIVE & VERIFIED' : (user.status || 'ACTIVE').toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
