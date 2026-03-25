const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  orderType: {
    type: String,
    enum: ['purchase', 'logistics'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'processing', 'ready', 'purchasing', 'in-transit', 'picked-up', 'delivered', 'cancelled'],
    default: 'pending'
  },
  messageContent: String,
  photoUrl: String,
  mediaData: String, // Base64 or local path for now if not using cloud storage
  customerDetails: {
    name: String,
    phone: String,
    email: String
  },
  latitude: Number,
  longitude: Number,
  // Details for 'purchase' type
  purchaseDetails: {
    items: [String],
    preferredStore: String,
    estimatedBudget: Number,
    deliveryAddress: String
  },
  // Details for 'logistics' (pickup/drop) type
  logisticsDetails: {
    itemDescription: String,
    pickupAddress: String,
    dropAddress: String,
    receiverName: String,
    receiverPhone: String
  },
  // Assignments
  assignedVendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  supportAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  billing: {
    itemTotal: Number,
    serviceCharge: Number,
    grandTotal: Number
  },

  // Bill Uploaded by Vendor (Legacy single)
  billDetails: {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
    shopName: String,
    shopPhone: String,
    amount: Number,
    billPhoto: String, // Base64 or URL
    uploadedAt: Date
  },
  
  // Bills Array for multiple purchases on single order
  bills: [{
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
    shopName: String,
    shopPhone: String,
    amount: Number,
    billPhoto: String,
    uploadedAt: Date
  }],
  
  // Audit Trail
  timeline: [{
    status: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', OrderSchema);
