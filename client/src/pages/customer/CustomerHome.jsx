import PurchaseForm from '../../components/PurchaseForm';
import LogisticsForm from '../../components/LogisticsForm';

import conciergeImg from '../../assets/concierge_showcase.png';
import pharmacyImg from '../../assets/pharmacy_showcase.png';
import groceryImg from '../../assets/grocery_showcase.png';
import courierImg from '../../assets/courier_showcase.png';
import bespokeImg from '../../assets/bespoke_showcase.png';

const CustomerHome = ({ activeService, setActiveService, submitted, handleSuccess, user, focusForms = false, onCategoryClick }) => {
    const showcaseItems = [
        { type: 'image', src: conciergeImg, label: 'PREMIUM CONCIERGE' },
        { type: 'video', src: 'https://assets.mixkit.co/videos/preview/mixkit-delivery-man-handing-over-a-package-to-a-woman-32863-large.mp4', label: 'EXPRESS SERVICE' },
        { type: 'image', src: pharmacyImg, label: 'INSTANT PHARMA' },
        { type: 'image', src: groceryImg, label: 'FRESH PRODUCE' },
        { type: 'image', src: courierImg, label: 'PRIORITY COURIER' },
        { type: 'image', src: bespokeImg, label: 'BESPOKE REQUESTS' },
        // Repeat for infinite effect
        { type: 'image', src: conciergeImg, label: 'EXPRESS DELIVERY' },
        { type: 'video', src: 'https://assets.mixkit.co/videos/preview/mixkit-delivery-man-handing-over-a-package-to-a-woman-32863-large.mp4', label: 'VIP CONCIERGE' },
        { type: 'image', src: pharmacyImg, label: 'SECURE HANDLING' },
    ];

    if (focusForms) {
        return (
            <div className="animate-in customer-portal-view">
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div className="mode-selector glass-form shadow-premium" style={{
                        padding: '12px',
                        borderRadius: '30px',
                        display: 'flex',
                        gap: '12px',
                        marginBottom: '40px',
                        background: 'white',
                        border: '1px solid rgba(0,0,0,0.05)'
                    }}>
                        <button
                            className={`mode-btn ${activeService === 'purchase' ? 'active' : ''}`}
                            onClick={() => setActiveService('purchase')}
                            style={{
                                flex: 1,
                                padding: '18px',
                                borderRadius: '20px',
                                background: activeService === 'purchase' ? '#10b981' : 'transparent',
                                color: activeService === 'purchase' ? 'white' : '#64748b',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.3s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '12px',
                                fontWeight: '800',
                                boxShadow: activeService === 'purchase' ? '0 10px 20px rgba(16, 185, 129, 0.2)' : 'none'
                            }}
                        >
                            <span style={{ fontSize: '1.4rem' }}>🛒</span> PROCUREMENT
                        </button>
                        <button
                            className={`mode-btn ${activeService === 'logistics' ? 'active' : ''}`}
                            onClick={() => setActiveService('logistics')}
                            style={{
                                flex: 1,
                                padding: '18px',
                                borderRadius: '20px',
                                background: activeService === 'logistics' ? '#3b82f6' : 'transparent',
                                color: activeService === 'logistics' ? 'white' : '#64748b',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.3s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '12px',
                                fontWeight: '800',
                                boxShadow: activeService === 'logistics' ? '0 10px 20px rgba(59, 130, 246, 0.2)' : 'none'
                            }}
                        >
                            <span style={{ fontSize: '1.4rem' }}>🚛</span> LOGISTICS
                        </button>
                    </div>

                    {submitted ? (
                        <div className="success-state glass-form shadow-premium animate-in" style={{
                            textAlign: 'center',
                            padding: '80px 40px',
                            background: '#0f172a',
                            borderRadius: '50px',
                            color: '#fff',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            <div style={{ fontSize: '5rem', marginBottom: '25px', animation: 'bounce 2s infinite' }}>✨</div>
                            <h2 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#fff' }}>Request Secured.</h2>
                            <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.7)', maxWidth: '500px', margin: '0 auto 40px auto' }}>
                                Your personal concierge has been notified. We will reach out via WhatsApp to facilitate your request momentarily.
                            </p>
                            <button onClick={() => window.location.reload()} className="btn-primary" style={{ padding: '16px 40px', display: 'inline-block', background: activeService === 'logistics' ? '#3b82f6' : '#10b981' }}>Create New Request</button>
                        </div>
                    ) : (
                        <div className="request-form-container glass-form shadow-premium animate-in" style={{
                            padding: '50px',
                            borderRadius: '50px',
                            background: '#0f172a',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderTop: `8px solid ${activeService === 'purchase' ? '#10b981' : '#3b82f6'}`,
                            color: '#fff'
                        }}>
                            <div style={{ marginBottom: '40px' }}>
                                <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#fff', marginBottom: '10px' }}>
                                    {activeService === 'purchase' ? (
                                        <span style={{ color: '#10b981' }}>🛒 Procurement Request</span>
                                    ) : (
                                        <span style={{ color: '#3b82f6' }}>🚛 Express Logistics</span>
                                    )}
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.6)' }}>Provide the details below for instant fulfillment.</p>
                            </div>
                            {activeService === 'purchase' ? (
                                <PurchaseForm onSubmitSuccess={handleSuccess} />
                            ) : (
                                <LogisticsForm onSubmitSuccess={handleSuccess} />
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in customer-portal-view" style={{ overflow: 'hidden' }}>
            {/* PREMIUM SHOWCASE SCROLL */}
            <div className="showcase-marquee-wrapper" style={{
                position: 'fixed',
                top: '0',
                left: '0',
                width: '100%',
                height: '25vh',
                zIndex: 1,
                background: '#0f172a',
                overflow: 'hidden',
                borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div className="marquee-content" style={{
                    display: 'flex',
                    height: '100%',
                    width: 'max-content',
                    animation: 'marquee 40s linear infinite'
                }}>
                    {[...showcaseItems, ...showcaseItems].map((item, idx) => (
                        <div key={idx} className="showcase-item" style={{
                            height: '100%',
                            width: '400px',
                            position: 'relative',
                            flexShrink: 0
                        }}>
                            {item.type === 'video' ? (
                                <video
                                    src={item.src}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        filter: 'brightness(0.7)'
                                    }}
                                />
                            ) : (
                                <img src={item.src} alt={item.label} style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    filter: 'brightness(0.7)'
                                }} />
                            )}
                            <div style={{
                                position: 'absolute',
                                bottom: '20px',
                                left: '25px',
                                color: 'white'
                            }}>
                                <span style={{
                                    fontSize: '0.7rem',
                                    fontWeight: '800',
                                    letterSpacing: '2px',
                                    background: 'rgba(0,0,0,0.5)',
                                    padding: '4px 10px',
                                    borderRadius: '4px'
                                }}>{item.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* MARGIN FOR THE STICKY SHOWCASE */}
            <div style={{ marginTop: '25vh', padding: '40px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: '900', color: '#1e293b' }}>Elevated Lifestyle Management</h1>
                <p style={{ color: '#64748b', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                    Welcome to WeServices. Experience the pinnacle of personal assistance and logistics.
                    Your time is precious — let us handle the details.
                </p>

                <div style={{ marginTop: '50px', display: 'flex', gap: '20px', justifyContent: 'center' }}>
                    <button
                        onClick={() => onCategoryClick('purchase')}
                        className="btn-primary"
                        style={{ padding: '16px 40px', background: '#10b981' }}
                    >
                        New Procurement
                    </button>
                    <button
                        onClick={() => onCategoryClick('logistics')}
                        className="btn-primary"
                        style={{ padding: '16px 40px', background: '#3b82f6' }}
                    >
                        Book Logistics
                    </button>
                </div>
            </div>

            <style jsx>{`
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .showcase-item:hover img {
                    filter: brightness(1) transition: all 0.5s;
                }
            `}</style>
        </div>
    );
};

export default CustomerHome;
