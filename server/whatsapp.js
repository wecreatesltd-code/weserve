const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// Auto-reply rules (Simple Keyword Matches)
const AUTO_REPLY_RULES = [

    {
        keywords: ['hi', 'hello', 'hey', 'வணக்கம்', 'vanakkam'],
        reply:
            `👋 Hello! Welcome to *WeServices* / *WeServices*-க்கு வரவேற்கிறோம்!
            
How can we help you today? / இன்று நாம் தங்களுக்கு எப்படி உதவ முடியும்?

1️⃣ Purchase Items / பொருட்கள் வாங்க
2️⃣ Pickup / Shifting / பொருட்கள் மாற்ற
3️⃣ Track Order / நிலை அறிய
4️⃣ Contact Support / உதவிக்கு

`
    },

    {
        keywords: ['purchase', 'buy', '1', ' பொருள்', 'ஆடர் '],
        reply:
            `🛒 *Purchase Items / பொருட்கள் வாங்க*

Please send:
தயவுசெய்து அனுப்பவும்:

• Item list (text) / பொருட்களின் பட்டியல் (Type)
OR / அல்லது
• Photo of the items / பொருட்களின் பட்டியல் புகைப்படம்

We will review and confirm your order shortly.
நாங்கள் உங்கள் ஆர்டரை சரிபார்த்து விரைவில் உறுதிப்படுத்துவோம்.`
    },

    {
        keywords: ['pickup', 'drop', 'shift', 'shifting', '2'],
        reply:
            `🚚 *Logistics & Shifting / ஷிப்டிங் & டிரான்ஸ்போர்ட்*

For pickup and shifting requests, please contact our specialist directly:
ஷிப்டிங் மற்றும் லாரி வசதிகளுக்கு எங்கள் பொறுப்பாளரை நேரடியாக தொடர்பு கொள்ளவும்:

📞 *+91 80152 23596*

Note: Logistic details are not accepted via WhatsApp messages. Please call for immediate support.
குறிப்பு: ஷிப்டிங் விவரங்கள் வாட்ஸ்அப் மூலம் ஏற்கப்படாது. உடனடியாக அழைக்கவும்.`
    },

    {
        keywords: ['track', 'status', '3'],
        reply:
            `📦 *Track Order / ஆர்டர் நிலை அறிய*

Please send your *Order ID*
உங்கள் 6-இலக்க *Order ID* ஐ அனுப்பவும்.

Example / உதாரணம்:
AB12CD`
    },

    {
        keywords: ['support', 'help', '4', 'உதவி'],
        reply:
            `🆘 *Customer Support / வாடிக்கையாளர் சேவை*

Need help with an order? Contact our support line:
ஏதேனும் உதவி தேவைப்பட்டால் எங்களை அழைக்கவும்:

📞 *+91 82205 43596*

Our team is available to assist you! / எங்கள் குழு உங்களுக்கு உதவ தயாராக உள்ளது!`
    }
];

const Order = require('./models/Order');

let whatsappClient = null;

// --- UTILS ---
const sanitizePhone = (phone) => {
    if (!phone) return '';
    // Remove all non-digit characters
    let cleaned = phone.toString().replace(/\D/g, '');

    // Extract strictly the last 10 digits and prepend 91 for Indian format
    if (cleaned.length >= 10) {
        return '91' + cleaned.slice(-10);
    }
    return cleaned;
};

const initializeWhatsApp = () => {
    const client = new Client({
        authStrategy: new LocalAuth(),
        puppeteer: {
            handleSIGINT: false,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        }
    });

    client.on('qr', (qr) => {
        console.log('QR RECEIVED. Scan this code with your WhatsApp app:');
        qrcode.generate(qr, { small: true });
    });

    client.on('ready', () => {
        console.log('WhatsApp Client is ready!');
        whatsappClient = client;
    });

    client.on('message', async (msg) => {
        const messageText = msg.body.toLowerCase().trim();
        const contact = await msg.getContact();
        const rawPhone = msg.from.split('@')[0];
        // Use contact.number if available to avoid dummy/LIDs, else fallback to rawPhone
        const phone = sanitizePhone(contact.number || rawPhone);

        // 1. Identify Order Intent (Keywords in English & Tamil or Media)
        const orderKeywords = ['order', 'list', 'items', 'ஆர்டர்', 'பட்டியல்', 'பொருட்கள்'];
        const hasOrderKeyword = orderKeywords.some(kw => messageText.includes(kw));

        // 2. Handle Location Sharing
        if (msg.type === 'location') {
            try {
                // Find most recent order for this phone to attach location
                const lastOrder = await Order.findOne({ "customerDetails.phone": phone.slice(-10) }).sort({ createdAt: -1 });

                if (lastOrder) {
                    lastOrder.latitude = msg.location.latitude;
                    lastOrder.longitude = msg.location.longitude;

                    // If the location has a name/description, append it to the message content
                    if (msg.location.description) {
                        lastOrder.messageContent = `${lastOrder.messageContent || ''}\n[📍 Point of Interest: ${msg.location.description}]`.trim();
                    }

                    await lastOrder.save();
                    msg.reply(`📍 *Location Received! / இருப்பிடம் பெறப்பட்டது!*\nThank you. We have updated your Order #${lastOrder._id.toString().slice(-6)} with your exact GPS coordinates.\nநன்றி. உங்கள் தற்போதைய இருப்பிடம் ஆர்டருடன் சேர்க்கப்பட்டது.`);
                } else {
                    msg.reply(`📍 *Location Received! / இருப்பிடம் பெறப்பட்டது!*\nThank you for sharing, but we couldn't find an active order. Please place an order first.\nநன்றி, ஆனால் தங்களுடைய நடப்பு ஆர்டர் எதையும் காணமுடியவில்லை. தயவுசெய்து முதலில் ஆர்டர் செய்யவும்.`);
                }
            } catch (err) {
                console.error('Error saving location:', err);
            }
            return;
        }

        // 3. Handle Order Tracking (Check if message is a 6-character Order ID)
        if (messageText.length === 6 && !isNaN(parseInt(messageText, 16))) {
            try {
                const orders = await Order.find({ "customerDetails.phone": phone.slice(-10) }).sort({ createdAt: -1 });
                const foundOrder = orders.find(o => o._id.toString().slice(-6).toLowerCase() === messageText.toLowerCase());

                if (foundOrder) {
                    const statusEmoji = {
                        'pending': '⏳',
                        'accepted': '✅',
                        'processing': '👨‍🍳',
                        'picked-up': '📦',
                        'ready': '📦',
                        'delivered': '✨',
                        'declined': '❌'
                    }[foundOrder.status] || '📋';

                    let trackingMsg = `${statusEmoji} *Order Status: ${foundOrder.status.toUpperCase()}*\n\n`;
                    trackingMsg += `🆔 Order ID: #${foundOrder._id.toString().slice(-6)}\n`;
                    trackingMsg += `⏰ Created: ${new Date(foundOrder.createdAt).toLocaleString()}\n`;

                    if (foundOrder.timeline && foundOrder.timeline.length > 0) {
                        const lastUpdate = foundOrder.timeline[foundOrder.timeline.length - 1];
                        trackingMsg += `📍 Last update: ${lastUpdate.status.toUpperCase()} (${new Date(lastUpdate.timestamp).toLocaleTimeString()})`;
                        if (lastUpdate.note) trackingMsg += `\n📝 Note: ${lastUpdate.note}`;
                    }

                    trackingMsg += `\n\nNeed more help? Type 'support' to chat with an agent.\nமேலும் உதவிக்கு 'support' என்று டைப் செய்யவும்.`;
                    msg.reply(trackingMsg);
                    return;
                }
            } catch (err) {
                console.error('Error tracking order:', err);
            }
        }

        // 4. Handle Auto-Reply Keywords (Menu navigation)
        const matchedRule = AUTO_REPLY_RULES.find(rule => {
            return rule.keywords.some(keyword => {
                // For short commands or single digits, must be an exact match
                if (keyword.length <= 3) {
                    return messageText === keyword;
                }
                // For longer keywords, still use exact match to avoid blocking orders like "I want to buy milk"
                return messageText === keyword;
            });
        });

        if (matchedRule) {
            msg.reply(matchedRule.reply);
            return;
        }

        // 5. Fallback: Treat as New Order (If multi-line, has media, long, or has keyword)
        const isMultiLine = msg.body.includes('\n');
        const isLong = messageText.length > 15;

        if (msg.hasMedia || isMultiLine || isLong || hasOrderKeyword) {
            try {
                let mediaData = null;
                if (msg.hasMedia) {
                    const media = await msg.downloadMedia();
                    mediaData = media.data;
                }

                const newOrder = new Order({
                    orderType: 'purchase',
                    status: 'pending',
                    customerDetails: {
                        name: contact.pushname || 'WhatsApp Customer',
                        phone: phone.slice(-10)
                    },
                    messageContent: msg.body,
                    mediaData: mediaData,
                    createdAt: new Date()
                });

                await newOrder.save();

                const replyMsg = `✅ *Order Received! / ஆர்டர் பெறப்பட்டது!*
Your request has been logged. Our vendor will review your list shortly.
உங்கள் ஆர்டர் பதிவு செய்யப்பட்டது. எங்கள் வெண்டர் விரைவில் சரிபார்ப்பார்.

📍 *Action Required / சிறிய உதவி:* 
Please share your current *Pin Location* via WhatsApp for accurate delivery.
டெலிவரி செய்ய வசதியாக, தயவுசெய்து உங்கள் தற்போதைய *இருப்பிடத்தை (Location)* வாட்ஸ்அப்பில் பகிரவும்.

🆔 Order ID: #${newOrder._id.toString().slice(-6)}`;
                msg.reply(replyMsg);
                console.log(`New order created from ${phone}: ${newOrder._id}`);
            } catch (err) {
                console.error('Error creating order from WhatsApp:', err);
            }
        }
    });

    client.initialize();

    return client;
};

const sendWhatsAppMessage = async (phone, message) => {
    if (!whatsappClient) {
        console.error('WhatsApp client not initialized');
        return;
    }
    const cleanPhone = sanitizePhone(phone);
    const chatId = cleanPhone.includes('@c.us') ? cleanPhone : `${cleanPhone}@c.us`;
    await whatsappClient.sendMessage(chatId, message);
};

module.exports = { initializeWhatsApp, sendWhatsAppMessage };
