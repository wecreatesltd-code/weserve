import { useState, useEffect } from 'react';
import API_BASE from '../../services/api';

const ActiveTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTasks = async () => {
        try {
            const response = await fetch(`${API_BASE}/orders`);
            const data = await response.json();
            // Partners handle 'ready' and 'picked-up' tasks
            setTasks(data.filter(task => ['ready', 'picked-up'].includes(task.status)));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching tasks:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
        const interval = setInterval(fetchTasks, 15000);
        return () => clearInterval(interval);
    }, []);

    const updateStatus = async (taskId, status) => {
        try {
            const response = await fetch(`${API_BASE}/orders/${taskId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (response.ok) {
                fetchTasks();
            }
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };

    if (loading) return <div className="loading">Loading tasks...</div>;

    return (
        <div className="animate-in">
            <div className="dashboard-header">
                <h2>Active Delivery Tasks</h2>
                <p>Pick up and deliver items to customers</p>
            </div>

            <div className="vendor-grid">
                {tasks.length === 0 ? (
                    <div className="empty-state">
                        <div className="icon">🚚</div>
                        <h3>No active tasks</h3>
                        <p>Pull over and wait. We'll alert you when an order is ready for delivery.</p>
                    </div>
                ) : (
                    tasks.map(task => (
                        <div key={task._id} className="vendor-card animate-in">
                            <div className="vendor-card-header">
                                <span className={`status-pill ${task.status}`}>{task.status?.toUpperCase()}</span>
                                <span className="order-time">{task.orderType?.toUpperCase()}</span>
                            </div>

                            <div className="customer-info" style={{ marginTop: '10px' }}>
                                <strong>👤 {task.customerDetails?.name || 'Guest'}</strong>
                                <span className="phone">📞 {task.customerDetails?.phone}</span>
                            </div>

                            <div className="message-bubble" style={{ marginTop: '10px', fontSize: '0.9rem' }}>
                                {task.messageContent || "No description provided."}
                            </div>

                            <div className="vendor-actions" style={{ marginTop: '15px' }}>
                                {task.status === 'ready' && (
                                    <button
                                        className="btn-primary"
                                        style={{ gridColumn: 'span 2' }}
                                        onClick={() => updateStatus(task._id, 'picked-up')}
                                    >
                                        Mark as Picked Up
                                    </button>
                                )}
                                {task.status === 'picked-up' && (
                                    <button
                                        className="btn-primary"
                                        style={{ gridColumn: 'span 2', background: 'var(--accent-green)' }}
                                        onClick={() => updateStatus(task._id, 'delivered')}
                                    >
                                        Mark as Delivered
                                    </button>
                                )}

                                <a
                                    href={`https://wa.me/${task.customerDetails?.phone}`}
                                    target="_blank"
                                    className="btn-link"
                                    style={{ textAlign: 'center', gridColumn: 'span 2', marginTop: '5px' }}
                                >
                                    Chat with Customer
                                </a>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ActiveTasks;
