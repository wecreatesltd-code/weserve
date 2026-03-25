const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    type: { 
        type: String, 
        required: true,
        enum: ['revenue', 'payout_vendor', 'payout_partner', 'payout_salary', 'adjustment', 'cash_clearance'] 
    },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    entityId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    entityName: String,
    amount: { type: Number, required: true },
    status: { type: String, default: 'pending', enum: ['pending', 'settled', 'failed', 'paid'] },
    reference: String,
    description: String,
    metadata: mongoose.Schema.Types.Mixed,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);
