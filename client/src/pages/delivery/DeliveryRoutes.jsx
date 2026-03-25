const DeliveryRoutes = () => {
    return (
        <div className="animate-in">
            <div className="dashboard-header">
                <h2>Optimized Routes</h2>
                <p>Navigate to your pick-up points and destinations</p>
            </div>

            <div className="glass-form" style={{maxWidth: '100%', marginTop: '20px', padding: '40px', textAlign: 'center'}}>
                <div style={{fontSize: '4rem', marginBottom: '20px'}}>🗺️</div>
                <h3>Map Integration Pending</h3>
                <p className="text-muted">
                    We are currently integrating Google Maps API to provide live turn-by-turn navigation.
                    Please use the customer's phone number to coordinate the exact location for now.
                </p>
                <div style={{marginTop: '30px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px', padding: '20px'}}>
                    <h4 style={{marginBottom: '10px'}}>Today's Service Area</h4>
                    <p style={{color: 'var(--primary)', fontWeight: '600'}}>Sector 62, Noida & Surrounding Areas</p>
                </div>
            </div>
        </div>
    );
};

export default DeliveryRoutes;
