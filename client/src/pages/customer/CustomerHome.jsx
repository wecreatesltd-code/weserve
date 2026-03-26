import PurchaseForm from '../../components/PurchaseForm';
import LogisticsForm from '../../components/LogisticsForm';

import conciergeImg from '../../assets/concierge_showcase.png';
import pharmacyImg from '../../assets/pharmacy_showcase.png';
import groceryImg from '../../assets/grocery_showcase.png';
import courierImg from '../../assets/courier_showcase.png';
import bespokeImg from '../../assets/bespoke_showcase.png';
import logoImg from '../../assets/weservices_logo.png';
import autocabImg from '../../assets/autocab.jpg';
import deliveryImg from '../../assets/delivery.jpg';
import grocerysImg from '../../assets/grocery.jpg';
import foodImg from '../../assets/food.jpg';
import meatImg from '../../assets/meat.jpg';
import parcelImg from '../../assets/parcel.jpg';
import grindingImg from '../../assets/grinding.jpg';
import fruitsImg from '../../assets/fruites.jpg';
import vehicleImg from '../../assets/vehicle.jpg';
import labourImg from '../../assets/labours.jpg';
import pharmImg from '../../assets/pharm.jpg';

const CustomerHome = ({ activeService, setActiveService, submitted, handleSuccess, user, focusForms = false, onCategoryClick, preFill = '' }) => {
    const showcaseItems = [
        { type: 'image', src: pharmacyImg, label: 'INSTANT PHARMA' },
        { type: 'image', src: groceryImg, label: 'FRESH PRODUCE' },
        { type: 'image', src: courierImg, label: 'PRIORITY COURIER' },
        { type: 'image', src: bespokeImg, label: 'BESPOKE REQUESTS' },
        // Repeat for infinite effect
        { type: 'image', src: deliveryImg, label: 'DELIVERY' },
    ];

    const categories = [
        {
            id: 'groceries',
            label: 'GROCERIES',
            description: 'Daily essentials including rice, oil, spices, snacks, and household items delivered fresh.',
            subCategories: ['Rice & Grains', 'Oils & Ghee', 'Masalas', 'Household'],
            img: grocerysImg,
            service: 'purchase',
            color: '#10b981'
        },
        {
            id: 'fruits-veg',
            label: 'FRUITS & VEGETABLES',
            description: 'Farm-fresh fruits and green vegetables sourced locally and delivered hygienically.',
            subCategories: ['Fresh Fruits', 'Leafy Greens', 'Root Veggies', 'Exotic'],
            img: fruitsImg,
            service: 'purchase',
            color: '#22c55e'
        },
        {
            id: 'pharma',
            label: 'PHARMACY',
            description: 'Safe and fast delivery of prescription medicines, health products, and wellness essentials.',
            subCategories: ['Prescriptions', 'OTC Meds', 'Wellness', 'First Aid'],
            img: pharmImg,
            service: 'purchase',
            color: '#059669'
        },
        {
            id: 'food',
            label: 'FOOD DELIVERY',
            description: 'Order hot and tasty meals from nearby restaurants with quick and reliable delivery service.',
            subCategories: ['Main Course', 'Fast Food', 'Snacks', 'Desserts'],
            img: foodImg,
            service: 'purchase',
            color: '#f59e0b'
        },
        {
            id: 'meats',
            label: 'FRESH MEATS',
            description: 'Premium quality chicken, mutton, and seafood cleaned, cut, and delivered fresh.',
            subCategories: ['Chicken', 'Mutton', 'Seafood', 'Eggs'],
            img: meatImg,
            service: 'purchase',
            color: '#ef4444'
        },
        {
            id: 'parcel',
            label: 'PARCEL DELIVERY',
            description: 'Quick pickup and safe delivery of packages, documents, and goods across your local area.',
            subCategories: ['Documents', 'Gifts', 'Electronics', 'Personal'],
            img: parcelImg,
            service: 'logistics',
            color: '#3b82f6'
        },
        {
            id: 'grinding',
            label: 'GRINDING SERVICE',
            description: 'Convenient pickup, grinding, and return service for flour and spices with hygienic processing.',
            subCategories: ['Wheat/Atta', 'Spices', 'Batters', 'Multi-Grain'],
            img: grindingImg,
            service: 'logistics',
            color: '#8b5cf6'
        },
        {
            id: 'vehicle-booking',
            label: 'VEHICLE BOOKING',
            description: 'Book mini trucks, autos, or vans for goods transport and shifting at affordable rates.',
            subCategories: ['Auto Rickshaw', 'Mini Truck', 'Pickup Van', 'Tempo'],
            img: vehicleImg,
            service: 'logistics',
            color: '#0ea5e9'
        },
        {
            id: 'labour-booking',
            label: 'LABOUR BOOKING',
            description: 'Hire trusted workers for loading, unloading, shifting, and other manual tasks on-demand.',
            subCategories: ['Shifting Help', 'Loading', 'General Tasks', 'Cleaning'],
            img: labourImg,
            service: 'logistics',
            color: '#f97316'
        }
    ];

    if (focusForms) {
        return (
            <div className="animate-in customer-portal-view" style={{ padding: '20px' }}>
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    display: 'flex',
                    gap: '40px',
                    alignItems: 'start',
                    flexWrap: 'wrap'
                }}>
                    {/* LEFT COLUMN: BRANDING */}
                    <div style={{
                        flex: '1',
                        minWidth: '300px',
                        textAlign: 'center',
                        padding: '40px',
                        background: 'white',
                        borderRadius: '40px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.05)',
                        border: '1px solid rgba(0,0,0,0.05)',
                        position: 'sticky',
                        top: '20px'
                    }}>
                        <img src={logoImg} alt="WeCreates Logo" style={{ width: '100%', maxWidth: '200px', marginBottom: '30px' }} />
                        <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b', marginBottom: '15px' }}>Let's Get Started</h2>
                        <p style={{ color: '#64748b', fontSize: '1.1rem', lineHeight: '1.6' }}>
                            Experience seamless service fulfillment at your fingertips.
                            Your personal concierge is ready to assist.
                        </p>
                        <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#0f172a', fontWeight: '700' }}>
                                <span style={{ background: '#10b98120', padding: '8px', borderRadius: '10px' }}>✓</span> Secure Payments
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#0f172a', fontWeight: '700' }}>
                                <span style={{ background: '#3b82f620', padding: '8px', borderRadius: '10px' }}>✓</span> Real-time Tracking
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#0f172a', fontWeight: '700' }}>
                                <span style={{ background: '#8b5cf620', padding: '8px', borderRadius: '10px' }}>✓</span> Verified Partners
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: FORM */}
                    <div style={{ flex: '1.5', minWidth: '350px' }}>
                        <div className="mode-selector glass-form shadow-premium" style={{
                            padding: '12px',
                            borderRadius: '30px',
                            display: 'flex',
                            gap: '12px',
                            marginBottom: '30px',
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
                                    Your personal concierge has been notified. We will reach out via WhatsApp moments.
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
                                    <PurchaseForm onSubmitSuccess={handleSuccess} initialItems={preFill} />
                                ) : (
                                    <LogisticsForm onSubmitSuccess={handleSuccess} initialItems={preFill} />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in customer-portal-view" style={{ position: 'relative' }}>
            {/* PREMIUM SHOWCASE SCROLL */}
            <div className="showcase-marquee-wrapper" style={{
                position: 'relative',
                width: '100%',
                height: '30vh',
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

                {/* Scroll Hint Overlay */}
                <div style={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '5px',
                    pointerEvents: 'none'
                }}>
                    <span>SCROLL</span>
                    <div className="scroll-dot" style={{
                        width: '6px',
                        height: '6px',
                        background: 'white',
                        borderRadius: '50%',
                        animation: 'scrollDown 2s infinite'
                    }}></div>
                </div>
            </div>

            {/* CONTENT SECTION */}
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: '900', color: '#1e293b', marginBottom: '10px' }}>Elevated Lifestyle Management</h1>
                <p style={{ color: '#64748b', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 50px auto' }}>
                    Welcome to WeServices. Experience the pinnacle of personal assistance and logistics.
                </p>

                {/* CATEGORIES GRID */}
                <div className="category-main-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '30px',
                    maxWidth: '1200px',
                    margin: '0 auto 60px auto',
                    padding: '0 20px'
                }}>
                    {categories.map((cat) => (
                        <div
                            key={cat.id}
                            onClick={() => onCategoryClick(cat.service, cat.label)}
                            className="category-card shadow-premium"
                            style={{
                                background: 'white',
                                padding: '0',
                                borderRadius: '32px',
                                cursor: 'pointer',
                                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                border: '1px solid rgba(0,0,0,0.05)',
                                textAlign: 'center',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                position: 'relative',
                                zIndex: 1,
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{
                                width: '100%',
                                height: '220px',
                                overflow: 'hidden',
                                background: '#f8fafc',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <img
                                    src={cat.img}
                                    alt={cat.label}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </div>

                            <div style={{ width: '100%', padding: '25px' }}>
                                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', fontWeight: '900', color: '#1e293b' }}>{cat.label}</h3>
                                <p style={{ margin: '0 0 15px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: '1.5' }}>{cat.description}</p>

                                <div className="card-hover-content" style={{
                                    maxHeight: '0',
                                    opacity: 0,
                                    overflow: 'hidden',
                                    transition: 'all 0.4s ease'
                                }}>
                                    {/* SUB-CATEGORIES TAGS */}
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '8px',
                                        justifyContent: 'center',
                                        marginTop: '15px'
                                    }}>
                                        {cat.subCategories?.map((sub, sidx) => (
                                            <span key={sidx} style={{
                                                fontSize: '0.75rem',
                                                fontWeight: '700',
                                                padding: '5px 12px',
                                                borderRadius: '8px',
                                                background: `${cat.color}10`,
                                                color: cat.color,
                                                border: `1px solid ${cat.color}20`
                                            }}>
                                                {sub}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 
                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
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
                </div> */}
            </div>

            <style jsx>{`
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes scrollDown {
                    0% { transform: translateY(0); opacity: 1; }
                    100% { transform: translateY(15px); opacity: 0; }
                }
                .category-card:hover {
                    transform: scale(1.05) translateY(-10px);
                    box-shadow: 0 30px 60px rgba(0,0,0,0.15) !important;
                    z-index: 10 !important;
                    background: white !important;
                }
                .category-card:hover .card-hover-content {
                    max-height: 250px !important;
                    opacity: 1 !important;
                    margin-top: 15px;
                }
                .category-card:active {
                    transform: scale(0.98);
                }
                
                @media (max-width: 992px) {
                    .category-main-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }
                
                @media (max-width: 640px) {
                    .category-main-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default CustomerHome;
