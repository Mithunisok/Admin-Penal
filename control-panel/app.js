class RemoteControlPanel {
    constructor() {
        this.apiBaseUrl = 'https://your-control-panel.netlify.app/api';
        this.smsData = [];
        this.callCount = 0;
        this.deviceOnline = false;
        
        this.initializeElements();
        this.attachEventListeners();
        this.startPeriodicUpdates();
        this.loadInitialData();
    }
    
    initializeElements() {
        this.phoneNumberInput = document.getElementById('phoneNumber');
        this.callBtn = document.getElementById('callBtn');
        this.deviceStatus = document.getElementById('deviceStatus');
        this.refreshSMSBtn = document.getElementById('refreshSMS');
        this.smsContainer = document.getElementById('smsContainer');
        this.totalCalls = document.getElementById('totalCalls');
        this.totalSMS = document.getElementById('totalSMS');
        this.connectedDevices = document.getElementById('connectedDevices');
    }
    
    attachEventListeners() {
        this.callBtn.addEventListener('click', () => this.makeRemoteCall());
        this.refreshSMSBtn.addEventListener('click', () => this.refreshSMS());
        this.phoneNumberInput.addEventListener('input', () => this.validatePhoneNumber());
        
        // Enter key to make call
        this.phoneNumberInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !this.callBtn.disabled) {
                this.makeRemoteCall();
            }
        });
    }
    
    validatePhoneNumber() {
        const phoneNumber = this.phoneNumberInput.value.trim();
        const isValid = phoneNumber.length >= 10 && /^[\+]?[0-9\-\s]+$/.test(phoneNumber);
        this.callBtn.disabled = !isValid || !this.deviceOnline;
    }
    
    async makeRemoteCall() {
        const phoneNumber = this.phoneNumberInput.value.trim();
        if (!phoneNumber) return;
        
        this.callBtn.disabled = true;
        this.callBtn.textContent = '📞 Calling...';
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/make-call`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    command: 'call',
                    number: phoneNumber,
                    timestamp: Date.now()
                })
            });
            
            if (response.ok) {
                this.callCount++;
                this.updateStats();
                this.showNotification(`Call command sent to ${phoneNumber}`, 'success');
                this.phoneNumberInput.value = '';
            } else {
                throw new Error('Failed to send call command');
            }
        } catch (error) {
            console.error('Error making call:', error);
            this.showNotification('Failed to send call command', 'error');
        } finally {
            this.callBtn.disabled = false;
            this.callBtn.textContent = '📞 Make Call';
            this.validatePhoneNumber();
        }
    }
    
    async refreshSMS() {
        this.refreshSMSBtn.disabled = true;
        this.refreshSMSBtn.textContent = '🔄 Loading...';
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/get-sms`);
            if (response.ok) {
                const data = await response.json();
                this.smsData = data.sms || [];
                this.renderSMS();
                this.updateStats();
                this.showNotification('SMS data refreshed', 'success');
            } else {
                throw new Error('Failed to fetch SMS data');
            }
        } catch (error) {
            console.error('Error fetching SMS:', error);
            this.showNotification('Failed to refresh SMS data', 'error');
        } finally {
            this.refreshSMSBtn.disabled = false;
            this.refreshSMSBtn.textContent = '🔄 Refresh SMS';
        }
    }
    
    renderSMS() {
        if (this.smsData.length === 0) {
            this.smsContainer.innerHTML = '<div class="no-sms">No SMS messages received yet...</div>';
            return;
        }
        
        const smsHTML = this.smsData.map(sms => {
            const timestamp = new Date(sms.timestamp || Date.now());
            const deviceInfo = sms.device_info || {};
            
            return `
                <div class="sms-item">
                    <div class="sms-header">
                        <div class="sms-sender">📱 ${sms.sender || 'Unknown'}</div>
                        <div class="sms-time">${timestamp.toLocaleString()}</div>
                    </div>
                    <div class="sms-message">${this.escapeHtml(sms.message || 'No message content')}</div>
                    <div class="device-info">
                        <span>📱 ${deviceInfo.device_model || 'Unknown Device'}</span>
                        <span>🔋 ${deviceInfo.battery_percentage || 'N/A'}%</span>
                        <span>📞 ${deviceInfo.sim_number || 'Unknown'}</span>
                        <span>📱 Android ${deviceInfo.android_version || 'Unknown'}</span>
                    </div>
                </div>
            `;
        }).join('');
        
        this.smsContainer.innerHTML = smsHTML;
    }
    
    updateDeviceStatus(online = false) {
        this.deviceOnline = online;
        if (online) {
            this.deviceStatus.className = 'status-indicator status-online';
            this.deviceStatus.innerHTML = '<span class="status-dot"></span>Device Online';
            this.connectedDevices.textContent = '1';
        } else {
            this.deviceStatus.className = 'status-indicator status-offline';
            this.deviceStatus.innerHTML = '<span class="status-dot"></span>Device Offline';
            this.connectedDevices.textContent = '0';
        }
        this.validatePhoneNumber();
    }
    
    updateStats() {
        this.totalCalls.textContent = this.callCount;
        this.totalSMS.textContent = this.smsData.length;
    }
    
    async checkDeviceStatus() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/device-status`);
            if (response.ok) {
                const data = await response.json();
                this.updateDeviceStatus(data.online || false);
            } else {
                this.updateDeviceStatus(false);
            }
        } catch (error) {
            console.error('Error checking device status:', error);
            this.updateDeviceStatus(false);
        }
    }
    
    async loadInitialData() {
        await Promise.all([
            this.refreshSMS(),
            this.checkDeviceStatus()
        ]);
    }
    
    startPeriodicUpdates() {
        // Check for new SMS every 10 seconds
        setInterval(() => {
            this.refreshSMS();
        }, 10000);
        
        // Check device status every 5 seconds
        setInterval(() => {
            this.checkDeviceStatus();
        }, 5000);
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        
        // Set background color based on type
        switch (type) {
            case 'success':
                notification.style.background = '#28a745';
                break;
            case 'error':
                notification.style.background = '#dc3545';
                break;
            default:
                notification.style.background = '#17a2b8';
        }
        
        notification.textContent = message;
        
        // Add animation keyframes if not already added
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RemoteControlPanel();
});

// Demo mode for testing without backend
window.enableDemoMode = function() {
    const panel = new RemoteControlPanel();
    
    // Override API calls for demo
    panel.apiBaseUrl = '#demo';
    
    // Simulate device online
    panel.updateDeviceStatus(true);
    
    // Add demo SMS data
    panel.smsData = [
        {
            sender: '+1234567890',
            message: 'Hello, this is a test SMS message!',
            timestamp: Date.now() - 300000,
            device_info: {
                device_model: 'Samsung Galaxy S21',
                battery_percentage: 85,
                sim_number: '+1987654321',
                android_version: '13'
            }
        },
        {
            sender: '+9876543210',
            message: 'Another test message with emoji 😊📱',
            timestamp: Date.now() - 600000,
            device_info: {
                device_model: 'Google Pixel 7',
                battery_percentage: 67,
                sim_number: '+1987654321',
                android_version: '14'
            }
        }
    ];
    
    panel.renderSMS();
    panel.updateStats();
    
    console.log('Demo mode enabled! You can test the interface without a backend.');
};