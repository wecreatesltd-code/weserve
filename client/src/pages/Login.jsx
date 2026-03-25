import { useState } from 'react';
import logoUrl from '../assets/weservices_logo.png';
import API_BASE from '../services/api';

const Login = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('vendor'); // Default for signup
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (!isLogin) {
                // Signup Flow (Keep direct for now)
                const response = await fetch(`${API_BASE}/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, phone, role })
                });
                const data = await response.json();
                if (response.ok) onLogin(data);
                else setError(data.error || 'Signup failed');
            } else if (!otpSent) {
                // Step 1: Send OTP
                const response = await fetch(`${API_BASE}/auth/send-otp`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone })
                });
                const data = await response.json();
                if (response.ok) {
                    setOtpSent(true);
                } else {
                    setError(data.error || 'Failed to send OTP');
                }
            } else {
                // Step 2: Verify OTP
                const response = await fetch(`${API_BASE}/auth/verify-otp`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone, otp })
                });
                const data = await response.json();
                if (response.ok) {
                    onLogin(data);
                } else {
                    setError(data.error || 'Verification failed');
                }
            }
        } catch (err) {
            setError('Failed to connect to server');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container animate-in">
            <div className="auth-card">
                <div className="auth-header" style={{ textAlign: 'center' }}>
                    <img src={logoUrl} alt="WeServices Logo" style={{ height: '150px', objectFit: 'contain', marginBottom: '10px' }} />
                    <h2>{otpSent ? '🔐 Verify Identity' : ' Login'}</h2>
                    <p style={{ opacity: 0.7 }}>
                        {otpSent
                            ? `Enter the secure code sent to ${phone}`
                            : 'Enter your mobile number to login or register'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: '20px' }}>
                    {!otpSent && (
                        <div className="form-group animate-in">
                            <label style={{ fontSize: '0.8rem' }}>Registered Mobile No</label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="e.g. 919876543210"
                                className="glass-input"
                                style={{ padding: '15px' }}
                                required
                            />
                        </div>
                    )}

                    {otpSent && (
                        <div className="form-group slide-in">
                            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                6-Digit WhatsApp Code
                                <button type="button" onClick={() => { setOtpSent(false); setOtp(''); }} className="btn-link" style={{ fontSize: '0.7rem' }}>Change Phone?</button>
                            </label>
                            <input
                                type="text"
                                maxLength="6"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="------"
                                style={{
                                    textAlign: 'center',
                                    letterSpacing: '12px',
                                    fontSize: '1.5rem',
                                    fontWeight: '900',
                                    marginTop: '10px'
                                }}
                                className="glass-input"
                                required
                                autoFocus
                            />
                        </div>
                    )}

                    {error && (
                        <div className="error-msg animate-pop" style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid #ef4444',
                            padding: '12px',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            textAlign: 'center',
                            margin: '15px 0',
                            color: '#fb7185'
                        }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '16px', borderRadius: '12px', fontSize: '1rem', fontWeight: 'bold', marginTop: '10px' }}>
                        {loading
                            ? '⌛ Authorizing...'
                            : (otpSent ? '🔓 Access Dashboard' : '📲 Request Access Code')
                        }
                    </button>
                </form>

                <div className="auth-footer" style={{ marginTop: '30px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', opacity: 0.5 }}>
                        New customers are automatically registered. <br />
                        For staff, ensure you use your registered number.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
