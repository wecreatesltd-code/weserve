import React, { useState } from 'react';

const Support = () => {
    const [faqActive, setFaqActive] = useState(null);

    const faqs = [
        { q: "How do I place a procurement order?", a: "Go to the 'New Booking' page, select 'Procurement', and fill in the items you need. Our concierge will pick them up and deliver to you." },
        { q: "What is the delivery time?", a: "Most local deliveries are completed within 45-90 minutes depending on the complexity of the request." },
        { q: "How can I track my order?", a: "Use the 'Track Order' section in your sidebar to see real-time updates on your active requests." },
        { q: "What are the payment options?", a: "We currently support Cash on Delivery, UPI, and major cards through our verified delivery partners." }
    ];

    const contactMethods = [
        { icon: '📱', label: 'WhatsApp', value: '+91 9626900150', color: '#25D366' },
        { icon: '📧', label: 'Email Support', value: 'weservices.support@gmail.com', color: '#10b981' },
        { icon: '📞', label: 'Call Us', value: '+91 9626900150', color: '#3b82f6' }
    ];

    return (
        <div className="animate-in support-page" style={{ paddingBottom: '60px' }}>
            <div className="support-hero" style={{
                textAlign: 'center',
                padding: '80px 20px',
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                borderRadius: '40px',
                color: 'white',
                marginBottom: '50px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
            }}>
                <h1 style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '20px' }}>How can we help?</h1>
                <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '600px', margin: '0 auto' }}>
                    Everything you need to know about WeServices. Our support team is available 24/7 to assist you.
                </p>
            </div>

            <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', padding: '0 20px' }}>
                {/* CONTACT SECTION */}
                <div style={{ background: 'white', padding: '40px', borderRadius: '32px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b', marginBottom: '30px' }}>Contact Channels</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {contactMethods.map((method, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '20px', borderRadius: '20px', background: `${method.color}08`, border: `1px solid ${method.color}15` }}>
                                <div style={{ fontSize: '2rem', background: 'white', width: '60px', height: '60px', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
                                    {method.icon}
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>{method.label}</div>
                                    <div style={{ fontSize: '1.1rem', color: '#1e293b', fontWeight: '800' }}>{method.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* FAQ SECTION */}
                <div style={{ background: 'white', padding: '40px', borderRadius: '32px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b', marginBottom: '30px' }}>Frequently Asked</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {faqs.map((faq, i) => (
                            <div key={i}
                                onClick={() => setFaqActive(faqActive === i ? null : i)}
                                style={{
                                    padding: '20px',
                                    borderRadius: '20px',
                                    background: '#f8fafc',
                                    cursor: 'pointer',
                                    border: '1px solid rgba(0,0,0,0.05)',
                                    transition: 'all 0.3s'
                                }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '800', color: '#1e293b' }}>
                                    {faq.q}
                                    <span>{faqActive === i ? '−' : '+'}</span>
                                </div>
                                {faqActive === i && (
                                    <div style={{ marginTop: '15px', color: '#64748b', lineHeight: '1.6', fontSize: '0.95rem' }}>
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Support;
