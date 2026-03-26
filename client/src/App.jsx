import { useState, useEffect } from 'react';
import API_BASE from './services/api';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import VendorDashboard from './pages/vendor/VendorDashboard';
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import SupportDashboard from './pages/support/SupportDashboard';
import CustomerHome from './pages/customer/CustomerHome';
import Profile from './pages/shared/Profile';
import CustomerTrack from './pages/customer/CustomerTrack';
import CustomerHistory from './pages/customer/CustomerHistory';
import SupportPage from './pages/customer/Support';

import ShopCredit from './pages/shared/ShopCredit';
import logoUrl from './assets/weservices_logo.png';
import './styles/Services.css';

function App() {
  const [user, setUser] = useState(null);
  const [activeRole, setActiveRole] = useState('customer');
  const [view, setView] = useState('home'); // For sub-navigation within a role
  const [activeService, setActiveService] = useState('purchase');
  const [submitted, setSubmitted] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Fetch notifications periodically
  useEffect(() => {
    if (user && activeRole !== 'customer') {
      const fetchNotes = async () => {
        try {
          const res = await fetch(`${API_BASE}/notifications?userId=${user._id}&role=${activeRole}`);
          const data = await res.json();
          setNotifications(data);
        } catch (e) { }
      };
      fetchNotes();
      const interval = setInterval(fetchNotes, 15000); // Poll every 15s
      return () => clearInterval(interval);
    }
  }, [user, activeRole]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id) => {
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (e) { }
  };

  const clearNotifications = async () => {
    try {
      await fetch(`${API_BASE}/notifications?userId=${user._id}&role=${activeRole}`, { method: 'DELETE' });
      setNotifications([]);
    } catch (e) { }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // On refresh, if they were a staff member, restore their role
      if (parsedUser.role && activeRole === 'customer') {
        setActiveRole(parsedUser.role);
      }

      // Re-validate status from server
      fetch(`${API_BASE}/users`).then(r => r.json()).then(allUsers => {
        const currentUser = allUsers.find(u => u._id === parsedUser._id);
        if (currentUser && currentUser.status === 'inactive') {
          console.log("Account Deactivated. Logging out...");
          handleLogout();
        } else if (currentUser) {
          // Sync any metadata changes (like name or role)
          setUser(currentUser);
          localStorage.setItem('user', JSON.stringify(currentUser));
        }
      }).catch(err => console.error("Verification failed", err));
    }
    setIsInitialized(true);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    // Immediately jump to their role
    setActiveRole(userData.role);
    setView('home'); // Reset sub-view to home on new login
  };

  const handleLogout = () => {
    setUser(null);
    setActiveRole('customer');
    localStorage.removeItem('user');
  };

  const menuConfig = {
    customer: [
      { id: 'home', label: 'Home', icon: '🏦' },
      { id: 'new_booking', label: 'New Booking', icon: '✨' },
      { id: 'track', label: 'Track Order', icon: '📍' },
      { id: 'history', label: 'My History', icon: '⏳' },
      { id: 'support', label: 'Support', icon: '💬' },
      { id: 'profile', label: 'My Profile', icon: '👤' }
    ],
    admin: [
      { id: 'home', label: 'Overview', icon: '📊' },
      { id: 'tickets', label: 'Manual Tickets', icon: '🎟️' },
      { id: 'ops', label: 'Live Orders', icon: '🔔' },
      { id: 'ledger', label: 'Audit Ledger', icon: '📒' },
      { id: 'cash', label: 'Cash Clearance', icon: '💸' },
      { id: 'credit', label: 'Shop Credit', icon: '🏦' },
      { id: 'history', label: 'Process History', icon: '⏳' },
      { id: 'shops', label: 'Partner Shops', icon: '🏪' },
      { id: 'upload_bill', label: 'Upload Bill', icon: '🧾' },
      { id: 'users', label: 'Staff Mgt', icon: '👥' },
      { id: 'payroll', label: 'Staff Payroll', icon: '💰' },
      { id: 'workers', label: 'Worker Directory', icon: '👷' },
      { id: 'settings', label: 'Settings', icon: '⚙️' },
      { id: 'profile', label: 'My Profile', icon: '👤' }
    ],
    vendor: [
      { id: 'home', label: 'Overview', icon: '📊' },
      { id: 'orders', label: 'Live Orders', icon: '🔔' },
      { id: 'upload_bill', label: 'Upload Bill', icon: '🧾' },
      { id: 'history', label: 'Order History', icon: '⏳' },
      { id: 'profile', label: 'My Profile', icon: '👤' }
    ],
    partner: [
      { id: 'home', label: 'Overview', icon: '📊' },
      { id: 'orders', label: 'Active Tasks', icon: '🚚' },
      { id: 'payouts', label: 'Wallet', icon: '👛' },
      { id: 'profile', label: 'My Profile', icon: '👤' }
    ],
    support: [
      { id: 'home', label: 'Overview', icon: '📊' },
      { id: 'tickets', label: 'Manual Tickets', icon: '🎟️' },
      { id: 'orders', label: 'Live Orders', icon: '🔔' },
      // { id: 'ledger', label: 'Audit Ledger', icon: '📒' },
      { id: 'cash', label: 'Cash Clearance', icon: '🏦' },
      { id: 'history', label: 'Process History', icon: '⏳' },
      { id: 'upload_bill', label: 'Upload Bill', icon: '🧾' },
      { id: 'chats', label: 'Live Chats', icon: '💬' },
      { id: 'profile', label: 'My Profile', icon: '👤' }
    ]
  };

  const [preFill, setPreFill] = useState('');

  const handleSuccess = () => {
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  const renderContent = () => {
    if (view === 'profile' && user) {
      return <Profile user={user} activeRole={activeRole} />;
    }
    if (view === 'credit' && user) {
      return <ShopCredit user={user} />;
    }
    if (view === 'notifications' && user) {

      return (
        <div className="animate-in">
          <div className="dashboard-header" style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '800' }}>System Notifications</h2>
              <p style={{ opacity: 0.6 }}>Your full history of alerts and actionable tasks.</p>
            </div>
            <button onClick={clearNotifications} className="btn-decline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Discard All</button>
          </div>
          <div className="glass-form" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>No notifications recorded.</div>
            ) : (
              notifications.map(n => (
                <div key={n._id} onClick={() => { if (!n.isRead) markAsRead(n._id); }} style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: n.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.05)', cursor: 'pointer', transition: 'background 0.2s' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '1rem', color: n.isRead ? '#cbd5e1' : 'white' }}>{n.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>{n.message}</p>
                    <div style={{ fontSize: '0.75rem', opacity: 0.5, marginTop: '8px' }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                  {!n.isRead && <span style={{ padding: '4px 10px', background: 'var(--primary)', color: 'white', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 'bold', marginLeft: '15px' }}>NEW</span>}
                </div>
              ))
            )}
          </div>
        </div>
      );
    }

    if (!user && activeRole !== 'customer') {
      return <Login onLogin={handleLogin} />;
    }

    if (activeRole === 'customer') {
      if (!user && view !== 'home') {
        return <Login onLogin={handleLogin} />;
      }

      switch (view) {
        case 'new_booking':
          return (
            <CustomerHome
              activeService={activeService}
              setActiveService={setActiveService}
              submitted={submitted}
              handleSuccess={handleSuccess}
              user={user}
              focusForms={true}
              preFill={preFill}
            />
          );
        case 'track':
          return <CustomerTrack user={user} />;
        case 'history':
          return <CustomerHistory user={user} />;
        case 'support':
          return <SupportPage />;
        case 'profile':
          return <Profile user={user} activeRole={activeRole} />;

        case 'home':
        default:
          return (
            <CustomerHome
              activeService={activeService}
              setActiveService={setActiveService}
              submitted={submitted}
              handleSuccess={handleSuccess}
              user={user}
              onCategoryClick={(service, label) => {
                setActiveService(service);
                setPreFill(label || '');
                setView('new_booking');
              }}
            />
          );
      }
    }

    if (!user) {
      return <Login onLogin={handleLogin} />;
    }

    if (activeRole !== user.role && user.role !== 'admin') {
      return (
        <div className="error-state animate-in">
          <h2>Access Denied</h2>
          <p>Please switch to your assigned role: <strong>{user.role}</strong></p>
          <button onClick={() => setActiveRole(user.role)} className="btn-primary">Go to My Dashboard</button>
        </div>
      );
    }

    switch (activeRole) {
      case 'admin': return <AdminDashboard view={view} user={user} />;
      case 'support': return <SupportDashboard view={view} onOrderCreated={handleSuccess} user={user} />;
      case 'partner': return <DeliveryDashboard view={view} user={user} />;
      case 'vendor': return <VendorDashboard view={view} user={user} />;
      default: return <div className="animate-in"><h3>{activeRole.toUpperCase()} Panel</h3><p>Coming Soon...</p></div>;
    }
  };

  if (!isInitialized) return null;

  return (
    <div className={`app-shell ${isSidebarOpen ? 'sidebar-open' : ''} ${activeRole === 'customer' ? 'customer-theme' : ''}`}>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="mobile-overlay" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header-mobile">
          <div className="logo-section">
            <img src={logoUrl} alt="WeServices Logo" style={{ height: '32px', objectFit: 'contain' }} />
            <span className="logo-text">WeServices</span>
          </div>
          <button className="close-menu" onClick={() => setIsSidebarOpen(false)}>✕</button>
        </div>

        <div className="logo-section desk-only" style={{ cursor: 'pointer' }}>
          <img src={logoUrl} alt="WeServices Logo" style={{ height: '32px', objectFit: 'contain' }} />
          <span className="logo-text">WeServices</span>
        </div>

        <div className="nav-group">
          <span className="nav-label">{user?.role === activeRole ? `Welcome, ${user.name.split(' ')[0]}` : 'Navigation'}</span>
          {(menuConfig[activeRole] || menuConfig.customer).map(item => (
            <button
              key={item.id}
              className={`nav-item ${view === item.id ? 'active' : ''}`}
              onClick={() => {
                setView(item.id);
                setIsSidebarOpen(false);
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Role Switcher (For demo/admin purposes) */}
        {user?.role === 'admin' && (
          <div className="nav-group" style={{ marginTop: '20px' }}>
            <span className="nav-label">Switch View</span>
            {['admin', 'support', 'partner', 'vendor'].map(role => (
              <button
                key={role}
                className={`nav-item ${activeRole === role ? 'active' : ''}`}
                onClick={() => {
                  setActiveRole(role);
                  setIsSidebarOpen(false);
                }}
                style={{ fontSize: '0.8rem', padding: '8px 12px' }}
              >
                🔄 {role.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        <div className="sidebar-footer">
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activeRole === 'customer' && (
                <button
                  onClick={() => {
                    setActiveRole(user.role);
                    setIsSidebarOpen(false);
                  }}
                  className="btn-primary"
                  style={{ padding: '10px', fontSize: '0.8rem' }}
                >
                  🏠 Back to Dashboard
                </button>
              )}
              <button onClick={handleLogout} className="btn-logout-full">
                <span>🚪</span> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button onClick={() => { setView('profile'); setIsSidebarOpen(false); }} className="btn-primary" style={{ padding: '12px', fontSize: '0.9rem', width: '100%', borderRadius: '12px' }}>
                <span>👋</span> Login / Sign Up
              </button>
            </div>
          )}
        </div>
      </aside>

      <header className="top-bar">
        <div className="top-bar-left">
          <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>☰</button>
          <div className="view-title">
            {menuConfig[activeRole]?.find(m => m.id === view)?.label?.toUpperCase() || view.toUpperCase().replace('_', ' ')}
          </div>
        </div>


        <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>

          {/* Notifications Dropdown */}
          {user && activeRole !== 'customer' && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.4rem', cursor: 'pointer', position: 'relative' }}
              >
                🔔
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-8px', background: '#ef4444', color: 'white', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px', fontWeight: '800', border: '1px solid rgba(255,255,255,0.2)' }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div style={{
                  position: 'absolute',
                  top: '50px',
                  right: '-50px',
                  width: '320px',
                  background: 'rgba(15, 23, 42, 0.95)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '16px',
                  boxShadow: '0 15px 35px rgba(0,0,0,0.5)',
                  zIndex: 1000,
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}>
                  <div style={{ padding: '15px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem' }}>Notifications</span>
                    {notifications.length > 0 && (
                      <div style={{ display: 'flex', gap: '15px' }}>
                        <button onClick={clearNotifications} style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 'bold', padding: 0 }}>Clear</button>
                        <button onClick={() => { setView('notifications'); setIsNotifOpen(false); setIsSidebarOpen(false); }} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 'bold', padding: 0 }}>See All</button>
                      </div>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '30px', textAlign: 'center', opacity: 0.5, fontSize: '0.85rem' }}>No new notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n._id}
                        onClick={() => { if (!n.isRead) markAsRead(n._id); }}
                        style={{
                          padding: '15px 20px',
                          borderBottom: '1px solid rgba(255,255,255,0.02)',
                          cursor: 'pointer',
                          background: n.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.1)',
                          transition: 'background 0.2s',
                          borderLeft: n.isRead ? '3px solid transparent' : '3px solid var(--primary)'
                        }}
                      >
                        <div style={{ fontSize: '0.9rem', fontWeight: n.isRead ? '500' : '700', color: n.isRead ? '#94a3b8' : 'white', marginBottom: '5px' }}>{n.title}</div>
                        <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: '1.4' }}>{n.message}</div>
                        {n.type === 'action_add_shop' && !n.isRead && (
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              try {
                                await fetch(`${API_BASE}/shops`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    name: n.meta?.shopName || 'Unknown Shop',
                                    address: 'Custom Added (Auto)',
                                    phone: n.meta?.shopPhone || ''
                                  })
                                });
                                markAsRead(n._id);
                                alert('Shop successfully added to permanent registry!');
                              } catch (err) {
                                alert('Failed to add shop.');
                              }
                            }}
                            style={{ marginTop: '10px', background: 'var(--primary)', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem', width: '100%', transition: 'all 0.2s' }}
                          >
                            ✅ Add to Partner List
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          <div className="user-profile" onClick={() => setView('profile')} style={{ cursor: 'pointer' }}>
            <div className="status-indicator">● {user ? user.role : 'Guest'}</div>
            {user && <span className="user-name-label desk-only">{user.name}</span>}
            <img
              src={`https://ui-avatars.com/api/?name=${user?.name || 'Guest'}&background=6366f1&color=fff`}
              alt="User"
              className="user-avatar"
            />
          </div>
        </div>
      </header>

      <main className="content-wrapper">
        {renderContent()}

        {activeRole === 'customer' && (
          <footer style={{
            background: '#0f172a',
            color: 'white',
            padding: '80px 40px',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: '80px'
          }}>
            <div style={{ maxWidth: '1000px', width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>
              {/* BRAND */}
              <div>
                <img src={logoUrl} alt="Logo" style={{ height: '60px', marginBottom: '20px' }} />
                <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: '1.6', fontSize: '0.85rem' }}>
                  Premium concierge and logistics partner. Delivering Excellence since 2024.
                </p>
              </div>

              {/* SERVICES */}
              <div>
                <h4 style={{ fontWeight: '700', marginBottom: '20px', color: '#10b981', fontSize: '0.9rem', textTransform: 'uppercase' }}>Services</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>
                  <li style={{ cursor: 'pointer' }} onClick={() => { setView('new_booking'); setActiveService('purchase'); }}>Procurement</li>
                  <li style={{ cursor: 'pointer' }} onClick={() => { setView('new_booking'); setActiveService('logistics'); }}>Logistics</li>
                  <li style={{ cursor: 'pointer' }} onClick={() => setView('track')}>Live Tracking</li>
                  <li style={{ cursor: 'pointer' }} onClick={() => setView('support')}>Support</li>
                </ul>
              </div>

              {/* CONTACT & HELP */}
              <div>
                <h4 style={{ fontWeight: '700', marginBottom: '20px', color: '#3b82f6', fontSize: '0.9rem', textTransform: 'uppercase' }}>Help</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>
                  <li>Privacy Policy</li>
                  <li>Terms of Service</li>
                  <li>WhatsApp Support</li>
                </ul>
              </div>

              {/* LOCATION */}
              <div>
                <h4 style={{ fontWeight: '700', marginBottom: '20px', color: '#8b5cf6', fontSize: '0.9rem', textTransform: 'uppercase' }}>Contact</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>

                  <div>📞 +91 9626900150</div>
                  <div>📍 We Services Hub, Uchippuli</div>
                  <div>📧 weservices.support@gmail.com</div>
                </div>
              </div>
            </div>

            <div style={{ maxWidth: '1000px', width: '100%', marginTop: '40px', padding: '20px 0 0 0', borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>
              © 2026 WeCreates Ltd.
            </div>
          </footer>
        )}
        {activeRole === 'customer' && (
          <a
            href="https://wa.me/919626900150"
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-fab"
            style={{
              position: 'fixed',
              bottom: '30px',
              right: '30px',
              width: '65px',
              height: '65px',
              background: '#25D366',
              color: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              boxShadow: '0 10px 30px rgba(37, 211, 102, 0.4)',
              cursor: 'pointer',
              zIndex: 9999,
              transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              border: '4px solid white',
              textDecoration: 'none'
            }}
          >
            <img src="https://img.icons8.com/color/48/whatsapp--v1.png" alt="whatsapp--v1" />
            <span style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              background: '#ef4444',
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              border: '2px solid white',
              animation: 'pulsate 2s infinite'
            }}></span>
          </a>
        )}

        <style>{`
          @keyframes pulsate {
            0% { transform: scale(0.9); opacity: 0.7; }
            50% { transform: scale(1.1); opacity: 1; }
            100% { transform: scale(0.9); opacity: 0.7; }
          }
          .whatsapp-fab:hover {
            transform: scale(1.1) rotate(5deg);
            box-shadow: 0 15px 40px rgba(37, 211, 102, 0.6);
          }
        `}</style>
      </main>
    </div>
  );
}

export default App;
