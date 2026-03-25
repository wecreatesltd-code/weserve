import { useState } from 'react';

const Earnings = () => {
    const stats = [
        { label: 'Today\'s Earnings', value: '₹1,240', trend: '+12% from yesterday' },
        { label: 'Weekly Revenue', value: '₹8,450', trend: '+5% from last week' },
        { label: 'Total Orders', value: '142', trend: 'Completed' },
        { label: 'Settlement Due', value: '₹3,200', trend: 'Processing' },
    ];

    const transactions = [
        { id: 'T101', date: '2024-03-17', amount: 450, status: 'Paid', orderId: '#9843' },
        { id: 'T102', date: '2024-03-16', amount: 120, status: 'Paid', orderId: '#9839' },
        { id: 'T103', date: '2024-03-16', amount: 840, status: 'Processing', orderId: '#9838' },
        { id: 'T104', date: '2024-03-15', amount: 230, status: 'Paid', orderId: '#9835' },
    ];

    return (
        <div className="animate-in">
            <div className="dashboard-header">
                <h2>Earnings & Settlements</h2>
                <p>Track your revenue and payouts</p>
            </div>

            <div className="dashboard-grid">
                {stats.map((stat, i) => (
                    <div key={i} className="stat-box">
                        <span className="nav-label">{stat.label}</span>
                        <div className="stat-val">{stat.value}</div>
                        <p className="text-muted" style={{fontSize: '0.8rem'}}>{stat.trend}</p>
                    </div>
                ))}
            </div>

            <div className="glass-form" style={{maxWidth: '100%', marginTop: '30px'}}>
                <h3>Recent Settlements</h3>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>TXN ID</th>
                            <th>Date</th>
                            <th>Order</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map(txn => (
                            <tr key={txn.id}>
                                <td>{txn.id}</td>
                                <td>{txn.date}</td>
                                <td>{txn.orderId}</td>
                                <td>₹{txn.amount}</td>
                                <td>
                                    <span className={`status-pill ${txn.status.toLowerCase()}`}>
                                        {txn.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Earnings;
