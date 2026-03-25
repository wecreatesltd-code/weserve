const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize WhatsApp Auto-Reply
const { initializeWhatsApp, sendWhatsAppMessage } = require('./whatsapp');
initializeWhatsApp();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/weservices')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.use(cors());
app.use(express.json());

const Order = require('./models/Order');
const User = require('./models/User');
const Shop = require('./models/Shop');
const Notification = require('./models/Notification');
const Transaction = require('./models/Transaction');

// --- UTILS ---
const sanitizePhone = (phone) => {
  if (!phone) return '';
  let cleaned = phone.toString().replace(/\D/g, '');
  // Capture only the last 10 digits for consistent local storage
  if (cleaned.length >= 10) {
    return cleaned.slice(-10);
  }
  return cleaned;
};

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.get('/api/message', (req, res) => {
  res.json({ message: 'Hello from the backend!' });
});

// --- NOTIFICATIONS API ---
app.get('/api/notifications', async (req, res) => {
  try {
    const { userId, role } = req.query;
    let query = {};
    const conditions = [];
    if (userId) conditions.push({ userId });
    if (role) conditions.push({ role });

    if (conditions.length > 0) {
      query = { $or: conditions };
    }
    const notes = await Notification.find(query).sort({ createdAt: -1 }).limit(30);
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/notifications/:id/read', async (req, res) => {
  try {
    const note = await Notification.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Notification not found' });
    
    if (note.groupId) {
      await Notification.updateMany({ groupId: note.groupId }, { isRead: true });
    } else {
      note.isRead = true;
      await note.save();
    }
    res.json({ success: true, message: 'Notification(s) marked read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/notifications', async (req, res) => {
  try {
    const { userId, role } = req.query;
    let query = {};
    const conditions = [];
    if (userId) conditions.push({ userId });
    if (role) conditions.push({ role });
    if (conditions.length > 0) {
      query = { $or: conditions };
      await Notification.deleteMany(query);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ORDER ACTIONS ---
app.patch('/api/orders/:id/status', async (req, res) => {
  try {
    const { status, note, billing, userId } = req.body;
    const orderToUpdate = await Order.findById(req.params.id);
    if (!orderToUpdate) return res.status(404).json({ error: 'Order not found' });

    // Clean up timeline if an admin moves the status BACKWARDS
    const flowSequence = ['pending', 'accepted', 'processing', 'ready', 'picked-up', 'delivered'];
    const newStatusIndex = flowSequence.indexOf(status);

    let nextTimeline = orderToUpdate.timeline;
    if (newStatusIndex !== -1) {
      nextTimeline = nextTimeline.filter(t => {
        const stageIndex = flowSequence.indexOf(t.status);
        // Re-keep it if it's an unrecognized state (like cancelled), OR if it strictly occurred before/at our target state
        return stageIndex === -1 || stageIndex < newStatusIndex;
      });
    }

    // Push the newest override change
    nextTimeline.push({ status, timestamp: new Date(), note, updatedBy: userId });

    const updateQuery = {
      $set: { status, timeline: nextTimeline }
    };

    if (billing) {
      updateQuery.$set.billing = {
        itemTotal: Number(billing.itemTotal) || 0,
        serviceCharge: Number(billing.serviceCharge) || 0,
        grandTotal: Number(billing.grandTotal) || (Number(billing.itemTotal) + Number(billing.serviceCharge))
      };
    }

    if (status === 'picked-up' && userId) {
      const actingUser = await User.findById(userId);
      if (actingUser) {
        updateQuery.$set.assignedPartner = userId;
      }
    }

    if (status === 'processing' && userId) {
      const actingUser = await User.findById(userId);
      if (actingUser) {
        if (orderToUpdate.orderType === 'logistics') {
          updateQuery.$set.assignedPartner = userId;
        } else {
          updateQuery.$set.assignedVendor = userId;
        }
      }
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateQuery,
      { returnDocument: 'after' }
    ).populate('timeline.updatedBy assignedPartner assignedVendor supportAgent');

    // Notifications
    if (status === 'accepted') {
      // 1. Notify Customer
      if (order.customerDetails?.phone) {
        const customerMsg = `✅ Good news! Your order (ID: ${order._id.toString().slice(-6)}) has been *ACCEPTED* by WeServices.
✅ நற்செய்தி! உங்கள் ஆர்டர் WeServices மூலம் ஏற்கப்பட்டுள்ளது. விரைவில் பணிகள் தொடங்கும்.`;
        await sendWhatsAppMessage(order.customerDetails.phone, customerMsg);
      }

    } else if (status === 'processing') {
      if (order.orderType === 'logistics') {
        // Notify Partner with pickup details
        if (order.assignedPartner?.phone) {
          const partnerMsg = `🚚 *Logistics Task Started! / ஷிப்டிங் தொடக்கம்!*
Order ID: #${order._id.toString().slice(-6)}

📍 Pickup: ${order.logisticsDetails?.pickupAddress}
🏁 Drop: ${order.logisticsDetails?.dropAddress}
📦 Items: ${order.logisticsDetails?.itemDescription}
👤 Customer: ${order.customerDetails?.name} (${order.customerDetails?.phone})
👤 Receiver: ${order.logisticsDetails?.receiverName} (${order.logisticsDetails?.receiverPhone})

Please proceed to the pickup location. / பிக்கப் இடத்திற்குச் செல்லவும்.`;
          await sendWhatsAppMessage(order.assignedPartner.phone, partnerMsg);

          // Notify Customer
          if (order.customerDetails?.phone) {
            const custMsg = `🚚 *Shifting Started! / ஷிப்டிங் தொடங்கப்பட்டது!*
Our partner *${order.assignedPartner.name}* has accepted your shifting request and is on the way to the pickup location.
எங்கள் பார்ட்னர் உங்கள் ஷிப்டிங் கோரிக்கையை ஏற்றுக்கொண்டு கிளம்பிவிட்டார்.`;
            await sendWhatsAppMessage(order.customerDetails.phone, custMsg);
          }
        }
      } else if (order.assignedVendor?.phone) {
        // Existing Procurement Flow: Notify Vendor
        const items = order.purchaseDetails?.items?.join(', ') || order.messageContent || 'Service Request';
        const vendorMsg = `👨‍🍳 *Task Started! / வேலை தொடங்கப்பட்டது!*
Order ID: #${order._id.toString().slice(-6)}

*Request Details / சேவை விவரங்கள்:*
📦 Items: ${items}
👤 Customer: ${order.customerDetails?.name || 'Guest'}
📞 Phone: ${order.customerDetails?.phone || 'N/A'}

Please process the order and mark as "Ready for Delivery" when done.
பொருட்களைத் தயார் செய்து, முடிந்ததும் "Ready for Delivery" என மாற்றவும்.`;
        await sendWhatsAppMessage(order.assignedVendor.phone, vendorMsg);
      }

    } else if (status === 'ready' && order.customerDetails?.phone) {
      // 1. Notify Customer with Invoice
      const { billing: b } = order;
      const readyMsg = `✨ *Order Ready for Delivery!*
✨ *டெலிவரிக்கு தயாராக உள்ளது!*

Your order #${order._id.toString().slice(-6)} is ready for pickup.
உங்கள் ஆர்டர் தயாராக உள்ளது, விரைவில் டெலிவரி செய்யப்படும்.

💰 *Billing Summary / பில் விவரம்:*
• Item Cost / பொருளின் விலை: ₹${b?.itemTotal || 0}
• Service Charge / சேவை கட்டணம்: ₹${b?.serviceCharge || 0}
---------------------------
🚀 *Grand Total / மொத்த கட்டணம்: ₹${b?.grandTotal || 0}*

Our delivery partner will pick it up shortly! 🙏
எங்கள் டெலிவரி பார்ட்னர் விரைவில் எடுத்து வருவார்! 🙏`;
      await sendWhatsAppMessage(order.customerDetails.phone, readyMsg);

      // 2. Notify Delivery Partners
      try {
        const partners = await User.find({ role: 'partner' });
        const partnerMsg = `📦 *New Task: Ready for Pickup! / புதிய வேலை: பிக்கப்பிற்கு தயாராக உள்ளது!*
Order ID: #${order._id.toString().slice(-6)}
Type: ${order.orderType?.toUpperCase()}
Customer: ${order.customerDetails?.name || 'Guest'}

Please check your dashboard to pickup this task.
பிக்கப் செய்ய உங்கள் டாஷ்போர்டை சரிபார்க்கவும்.`;

        for (const partner of partners) {
          if (partner.phone) {
            await sendWhatsAppMessage(partner.phone, partnerMsg);
          }
        }
      } catch (err) {
        console.error('Error notifying partners:', err);
      }

    } else if (status === 'picked-up') {
      if (order.customerDetails?.phone) {
        let pickupMsg = `📦 *Item Picked Up! / பிக்கப் செய்யப்பட்டது!*
Your items for Order #${order._id.toString().slice(-6)} have been picked up and are on the way to you! 🛵
உங்கள் ஆர்டர் எடுக்கப்பட்டு உங்கள் இடத்திற்கு வந்துகொண்டிருக்கிறது! 🛵`;

        if (order.orderType === 'logistics') {
          const { billing: b } = order;
          pickupMsg += `\n\n💰 *Billing Summary / பில் விவரம்:*
• Shifting Fee / சேவை கட்டணம்: ₹${b?.serviceCharge || 0}
---------------------------
🚀 *Grand Total / மொத்த கட்டணம்: ₹${b?.grandTotal || 0}*`;
        }
        await sendWhatsAppMessage(order.customerDetails.phone, pickupMsg);
      }

      // Notify the Delivery Partner with customer/receiver details
      if (order.assignedPartner?.phone) {
        let address = order.orderType === 'purchase' ? order.purchaseDetails?.deliveryAddress : order.logisticsDetails?.dropAddress;
        if (!address) address = 'Address not specified explicitly';

        const mapsLink = (order.latitude && order.longitude)
          ? `\n🗺️ *Maps Pin:* https://maps.google.com/?q=${order.latitude},${order.longitude}`
          : '';

        let recipientMsg = `👤 Name: ${order.customerDetails?.name || 'Guest'}\n📞 Phone: ${order.customerDetails?.phone || 'N/A'}`;
        if (order.orderType === 'logistics' && order.logisticsDetails) {
          recipientMsg = `👤 Receiver: ${order.logisticsDetails.receiverName}\n📞 Receiver Phone: ${order.logisticsDetails.receiverPhone}`;
        }

        const partnerMsg = `🚚 *Delivery Task Assigned! / டெலிவரி வேலை ஒதுக்கப்பட்டுள்ளது!*
Order ID: #${order._id.toString().slice(-6)}

*Delivery Details / டெலிவரி விவரங்கள்:*
${recipientMsg}
📍 Drop-off: ${address}${mapsLink}

Please navigate to the location and update to "Delivered" upon completion.`;
        await sendWhatsAppMessage(order.assignedPartner.phone, partnerMsg);
      }

    } else if (status === 'delivered' && order.customerDetails?.phone) {
      const deliverMsg = `✅ *Order Delivered! / ஆர்டர் டெலிவரி செய்யப்பட்டது!*

Your order #${order._id.toString().slice(-6)} has been successfully delivered.
உங்கள் ஆர்டர் வெற்றிகரமாக வழங்கப்பட்டது.

Thank you for choosing *WeServices*! 🙏
WeServices-ஐத் தேர்ந்தெடுத்ததற்கு நன்றி!`;
      await sendWhatsAppMessage(order.customerDetails.phone, deliverMsg);

      // Financial Settlement Triggers
      try {
        // 1. Update Vendor balance for reimbursement (PURCHASE ONLY)
        if (order.orderType === 'purchase' && order.assignedVendor?._id && order.billing?.itemTotal > 0) {
          await User.findByIdAndUpdate(order.assignedVendor._id, { $inc: { balance: order.billing.itemTotal } });
        }

        // 2. Update Partner balance for commissions
        if (order.assignedPartner?._id) {
          const pAmt = order.orderType === 'logistics' ? (order.billing?.itemTotal || 0) : (order.billing?.deliveryCharge || 0);
          if (pAmt > 0) {
             await User.findByIdAndUpdate(order.assignedPartner._id, { $inc: { balance: pAmt } });
          }
        }
      } catch (fErr) {
        console.error('Financial Settlement Error:', fErr);
      }

    } else if (status === 'declined' || status === 'cancelled') {
      if (order.customerDetails?.phone) {
        const declineMsg = `❌ We're sorry, your order (ID: ${order._id.toString().slice(-6)}) has been *CANCELLED*. Please contact support.
❌ மன்னிக்கவும், உங்கள் ஆர்டர் ரத்து செய்யப்பட்டுள்ளது. மேலும் விவரங்களுக்கு வாடிக்கையாளர் சேவையைத் தொடர்பு கொள்ளவும்.`;
        await sendWhatsAppMessage(order.customerDetails.phone, declineMsg);
      }
    }

    // ----------------------------------------------------
    // IN-APP NOTIFICATIONS (Broadcasted)
    // ----------------------------------------------------
    if (status === 'accepted') {
      await new Notification({ role: 'vendor', title: 'New Order Accepted', message: `Order #${order._id.toString().slice(-6)} needs processing.` }).save();
    } else if (status === 'ready') {
      await new Notification({ role: 'partner', title: 'Order Ready', message: `Order #${order._id.toString().slice(-6)} is ready for pickup!` }).save();
    }

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Create a new order
app.post('/api/orders', async (req, res) => {
  try {
    const orderData = req.body;
    if (orderData.customerDetails?.phone) {
      orderData.customerDetails.phone = sanitizePhone(orderData.customerDetails.phone);
    }
    const newOrder = new Order(orderData);
    const savedOrder = await newOrder.save();

    // Notify Admins and Support about a new incoming order (Synchronized)
    const gId = `new_order_${savedOrder._id}`;
    await new Notification({
      role: 'admin',
      groupId: gId,
      title: '🔔 New Order Received',
      message: `A new order (#${savedOrder._id.toString().slice(-6)}) was placed.`
    }).save();
    await new Notification({
      role: 'support',
      groupId: gId,
      title: '🔔 New Order Received',
      message: `A new order (#${savedOrder._id.toString().slice(-6)}) was placed.`
    }).save();

    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Upload Bill
app.post('/api/orders/:id/bill', async (req, res) => {
  try {
    const { shopId, amount, billPhoto, otherShopName, otherShopPhone } = req.body;
    let shopName = '';
    let shopPhone = '';

    if (shopId === 'other') {
      shopName = otherShopName;
      shopPhone = sanitizePhone(otherShopPhone);
    } else if (shopId) {
      const shop = await Shop.findById(shopId);
      if (shop) shopName = shop.name;
    }

    const billData = { shopName, amount: Number(amount), billPhoto, uploadedAt: new Date() };
    if (shopId !== 'other' && shopId) billData.shopId = shopId;
    if (shopPhone) billData.shopPhone = shopPhone;

    const order = await Order.findByIdAndUpdate(req.params.id, {
      $push: { bills: billData },
      $inc: { 'billing.itemTotal': Number(amount) },
      $set: { billDetails: billData }
    }, { new: true }).populate('assignedVendor');

    // Notify admins and support if a new unregistered shop was used (IN-APP ONLY)
    if (shopId === 'other') {
      const vendorName = order.assignedVendor ? order.assignedVendor.name : 'A vendor';
      const gId = `add_shop_${shopName}_${shopPhone || ''}`;

      const payload = {
        title: '⚠️ Pending Shop Approval',
        message: `${vendorName} processed #${order._id.toString().slice(-6)} at "${shopName}".`,
        type: 'action_add_shop',
        groupId: gId,
        meta: { shopName, shopPhone: shopPhone || '', orderId: order._id, amount }
      };

      await new Notification({ role: 'admin', ...payload }).save();
      await new Notification({ role: 'support', ...payload }).save();
    }

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/orders/:orderId/bills/:billId', async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    let removedAmount = 0;

    const billIndex = order.bills.findIndex(b => b._id.toString() === req.params.billId);
    if (billIndex !== -1) {
      removedAmount = order.bills[billIndex].amount || 0;
      order.bills.splice(billIndex, 1);
    } else if (order.billDetails && order.billDetails._id?.toString() === req.params.billId) {
      removedAmount = order.billDetails.amount || 0;
      order.billDetails = undefined;
    } else {
      return res.status(404).json({ error: 'Bill not found' });
    }

    if (order.billing) {
      order.billing.itemTotal = Math.max(0, (order.billing.itemTotal || 0) - removedAmount);
      order.billing.grandTotal = (order.billing.itemTotal || 0) + (order.billing.serviceCharge || 0);
    }

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:orderId/bills/:billId', async (req, res) => {
  try {
    const newAmt = Number(req.body.amount);
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    let oldAmt = 0;
    const bill = order.bills.id(req.params.billId);
    if (bill) {
      oldAmt = bill.amount || 0;
      bill.amount = newAmt;
    } else if (order.billDetails && order.billDetails._id?.toString() === req.params.billId) {
      oldAmt = order.billDetails.amount || 0;
      order.billDetails.amount = newAmt;
    } else {
      return res.status(404).json({ error: 'Bill not found' });
    }

    if (order.billing) {
      order.billing.itemTotal = Math.max(0, (order.billing.itemTotal || 0) - oldAmt + newAmt);
      order.billing.grandTotal = (order.billing.itemTotal || 0) + (order.billing.serviceCharge || 0);
    }

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- SHOP ROUTES ---
app.post('/api/shops', async (req, res) => {
  try {
    const shop = new Shop(req.body);
    await shop.save();
    res.status(201).json(shop);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/shops', async (req, res) => {
  try {
    const shops = await Shop.find();
    res.json(shops);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/shops/:id', async (req, res) => {
  try {
    await Shop.findByIdAndDelete(req.params.id);
    res.json({ message: 'Shop deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/shops/:id', async (req, res) => {
  try {
    const shop = await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(shop);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- TRANSACTION & LEDGER API ---
app.get('/api/transactions', async (req, res) => {
  try {
    const { entityId, type } = req.query;
    let query = {};
    if (entityId) query.entityId = entityId;
    if (type) query.type = type;

    const txs = await Transaction.find(query).sort({ createdAt: -1 }).limit(100);
    res.json(txs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/transactions/adjust', async (req, res) => {
  try {
    const { entityId, amount, description, type = 'adjustment', monthlyKey, customEntityName } = req.body;
    const numAmt = Number(amount);
    if (isNaN(numAmt)) return res.status(400).json({ error: 'Invalid amount' });

    let finalEntityName = customEntityName;
    if (entityId) {
       const user = await User.findById(entityId);
       if (user) {
          finalEntityName = user.name;
          const updateQuery = { $inc: { balance: numAmt } };
          if (monthlyKey) updateQuery.$inc[`salaryDetails.${monthlyKey}`] = Math.abs(numAmt);
          await User.findByIdAndUpdate(entityId, updateQuery);
       }
    }

    const tx = new Transaction({
      type,
      orderId: req.body.orderId || undefined,
      entityId: entityId || undefined,
      entityName: finalEntityName || 'Manual Entry',
      amount: numAmt,
      status: 'settled',
      description: description || 'Manual adjustment'
    });
    await tx.save();
    res.json({ success: true, transaction: tx });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all orders (for admin/tracking)
app.get('/api/orders', async (req, res) => {
  try {
    const { phone } = req.query;
    let query = {};
    if (phone) {
      const cleanPhone = sanitizePhone(phone); // Guaranteed 10 digits now
      query = {
        $or: [
          { 'customerDetails.phone': cleanPhone },
          { 'customerDetails.phone': '91' + cleanPhone }
        ]
      };
    }
    const orders = await Order.find(query)
      .populate('timeline.updatedBy assignedPartner assignedVendor supportAgent')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- AUTH ROUTES ---
app.post('/api/auth/signup', async (req, res) => {
  try {
    let { name, phone, role } = req.body;
    phone = sanitizePhone(phone);
    console.log(`[Signup Attempt] ${name} (${phone}) as ${role}`);
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    const user = new User({ name, phone, role, status: 'active' });
    await user.save();
    console.log(`[Signup Success] Created user: ${user._id}`);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- AUTHENTICATION & SESSIONS ---
const otpStore = new Map(); // Simple in-memory OTP storage: phone -> { otp, timestamp }

app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    const cleanPhone = sanitizePhone(phone);

    console.log(`[OTP Request] Phone: ${cleanPhone}`);
    let user = await User.findOne({ phone: cleanPhone });

    if (!user) {
      console.log(`[New User] Auto-registering ${cleanPhone} as customer`);
      user = new User({ phone: cleanPhone, name: 'Guest User', role: 'customer', status: 'active' });
      await user.save();
    } else if (user.status === 'inactive') {
      return res.status(403).json({ error: '🚫 Account is deactivated. Contact Admin.' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP with 5-minute expiry
    otpStore.set(cleanPhone, { otp, expires: Date.now() + 300000 });

    // Send via WhatsApp
    const message = `🔐 *WeServices Security Code / பாதுகாப்பு குறியீடு*

Your login verification code is: *${otp}*
உங்கள் உள்நுழைவு குறியீடு: *${otp}*

This code expires in 5 minutes. Do not share it with anyone.
இந்தக் குறியீடு 5 நிமிடங்களில் காலாவதியாகிவிடும். இதை யாருடனும் பகிர வேண்டாம்.`;
    await sendWhatsAppMessage(cleanPhone, message);

    console.log(`[OTP Sent] ${otp} to ${cleanPhone}`);
    res.json({ message: 'OTP sent successfully to WhatsApp.' });

  } catch (err) {
    console.error('OTP Send Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const cleanPhone = sanitizePhone(phone);
    const stored = otpStore.get(cleanPhone);

    if (!stored) {
      return res.status(400).json({ error: 'Session expired. Please request a new OTP.' });
    }
    if (Date.now() > stored.expires) {
      otpStore.delete(cleanPhone);
      return res.status(400).json({ error: 'OTP expired. Please try again.' });
    }
    if (stored.otp !== otp) {
      return res.status(401).json({ error: 'Invalid verification code.' });
    }

    // OTP Valid - Clear it and return user
    otpStore.delete(cleanPhone);
    const user = await User.findOne({ phone: cleanPhone });
    console.log(`[Login Success] Verified ${user.name} via OTP`);
    res.json(user);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- USER ROUTES ---
app.post('/api/users', async (req, res) => {
  try {
    const userData = req.body;
    if (userData.phone) userData.phone = sanitizePhone(userData.phone);
    const user = new User(userData);
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const data = req.body;
    if (data.phone) data.phone = sanitizePhone(data.phone);
    const user = await User.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- ORDER ASSIGNMENT ---
app.patch('/api/orders/:id/assign', async (req, res) => {
  try {
    const { partnerId, vendorId, supportId, status } = req.body;
    const update = {};
    if (partnerId) update.assignedPartner = partnerId;
    if (vendorId) update.assignedVendor = vendorId;
    if (supportId) update.supportAgent = supportId;
    if (status) update.status = status;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: update, $push: { timeline: { status: status || 'updated', timestamp: new Date() } } },
      { returnDocument: 'after' }
    ).populate('assignedPartner assignedVendor supportAgent');

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
