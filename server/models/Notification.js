const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: { type: String }, // 'admin', 'support', 'vendor', 'partner', 'customer'
  title: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  link: { type: String }, // optional link to view related entity
  type: { type: String, default: 'info' }, // 'info', 'action_add_shop', etc.
  groupId: { type: String }, // optional ID to synchronize read status across multiple users/roles
  meta: { type: mongoose.Schema.Types.Mixed }, // to store unstructured data for actions
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', NotificationSchema);
