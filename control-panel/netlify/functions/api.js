const express = require('express');
const serverless = require('serverless-http');

const app = express();

// Middleware
app.use(express.json());

// In-memory storage (use external database for production)
let smsMessages = [];
let callCommands = [];
let deviceStatus = {
    online: false,
    lastSeen: null,
    deviceInfo: null
};

// API Routes

// Get current command for the Android device to execute
app.get('/get-command', (req, res) => {
    console.log('Device checking for commands...');
    
    // Update device status
    deviceStatus.online = true;
    deviceStatus.lastSeen = new Date();
    
    // Get the latest call command
    if (callCommands.length > 0) {
        const command = callCommands.shift(); // Remove after sending
        console.log('Sending call command:', command);
        res.json(command);
    } else {
        res.json({ command: 'none' });
    }
});

// Receive call command from control panel
app.post('/make-call', (req, res) => {
    const { number, command } = req.body;
    
    if (!number) {
        return res.status(400).json({ error: 'Phone number is required' });
    }
    
    // Store call command for device to pickup
    const callCommand = {
        command: 'call',
        number: number,
        timestamp: new Date(),
        id: Date.now()
    };
    
    callCommands.push(callCommand);
    console.log('Call command queued:', callCommand);
    
    res.json({ 
        success: true, 
        message: `Call command sent for ${number}`,
        commandId: callCommand.id
    });
});

// Receive SMS data from Android device
app.post('/sms-forward', (req, res) => {
    const smsData = req.body;
    
    console.log('SMS received from device:', smsData);
    
    // Update device status
    deviceStatus.online = true;
    deviceStatus.lastSeen = new Date();
    if (smsData.device_info) {
        deviceStatus.deviceInfo = smsData.device_info;
    }
    
    // Store SMS with timestamp
    const smsEntry = {
        ...smsData,
        receivedAt: new Date(),
        id: Date.now()
    };
    
    smsMessages.unshift(smsEntry); // Add to beginning
    
    // Keep only last 100 SMS messages
    if (smsMessages.length > 100) {
        smsMessages = smsMessages.slice(0, 100);
    }
    
    res.json({ success: true, message: 'SMS received' });
});

// Get SMS messages for control panel
app.get('/get-sms', (req, res) => {
    console.log('Control panel requesting SMS data...');
    res.json({ 
        sms: smsMessages,
        total: smsMessages.length 
    });
});

// Receive call confirmation from Android device
app.post('/call-confirmation', (req, res) => {
    const confirmationData = req.body;
    
    console.log('Call confirmation received:', confirmationData);
    
    // Update device status
    deviceStatus.online = true;
    deviceStatus.lastSeen = new Date();
    if (confirmationData.device_info) {
        deviceStatus.deviceInfo = confirmationData.device_info;
    }
    
    res.json({ success: true, message: 'Call confirmation received' });
});

// Get device status for control panel
app.get('/device-status', (req, res) => {
    // Check if device was seen recently (within last 30 seconds)
    const now = new Date();
    const lastSeenTime = deviceStatus.lastSeen ? new Date(deviceStatus.lastSeen) : null;
    const isOnline = lastSeenTime && (now - lastSeenTime) < 30000;
    
    res.json({
        online: isOnline,
        lastSeen: deviceStatus.lastSeen,
        deviceInfo: deviceStatus.deviceInfo,
        pendingCommands: callCommands.length
    });
});

// Get statistics
app.get('/stats', (req, res) => {
    res.json({
        totalSMS: smsMessages.length,
        totalCalls: callCommands.length,
        deviceOnline: deviceStatus.online,
        lastSeen: deviceStatus.lastSeen
    });
});

// Clear all data (for testing)
app.post('/clear-data', (req, res) => {
    smsMessages = [];
    callCommands = [];
    deviceStatus = {
        online: false,
        lastSeen: null,
        deviceInfo: null
    };
    
    res.json({ success: true, message: 'All data cleared' });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date(),
        message: 'Remote Control Panel API is running'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

module.exports.handler = serverless(app);