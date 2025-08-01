# Remote Control Android APK

📱 **A complete Android APK solution for remote call triggering and SMS forwarding with YouTube fullscreen display**

## 🚀 Project Overview

This project creates an Android APK that can be remotely controlled via a web panel to:
- **Make calls** automatically when triggered from the control panel
- **Forward SMS messages** with device information to the control panel
- **Display YouTube video** in fullscreen when the app is opened
- **Auto-start** after device boot
- **AIDE IDE compatible** - Build directly on Android without Android Studio

## 📋 Features

### 🔹 Remote Call Trigger
- Web control panel to send call commands
- Automatic dialing without manual intervention
- Real-time call confirmation
- Runtime permission handling for Android 6+

### 🔹 SMS Forwarding with Device Info
- Automatic forwarding of all incoming SMS
- Device information included:
  - Device model name
  - SIM phone number (if accessible)
  - Battery percentage
  - Android version
  - Timestamp

### 🔹 YouTube Fullscreen Display
- Opens YouTube video immediately after permissions are granted
- Fullscreen immersive mode
- No visible UI elements except video
- Prevents back button from closing app

### 🔹 Auto-start Functionality
- Automatically starts service after device boot
- Background service runs continuously
- Polls for remote commands every 5 seconds

### 🔹 AIDE IDE Compatibility
- Pure Java + XML implementation
- Compatible with Android API 21-34
- No external build dependencies
- All resources properly configured

## 📁 Project Structure

```
├── android-project/                 # Android APK source code
│   └── app/
│       ├── src/main/
│       │   ├── java/com/remotecontrol/app/
│       │   │   ├── MainActivity.java         # Main activity with YouTube WebView
│       │   │   ├── RemoteControlService.java # Background service for SMS/calls
│       │   │   ├── SmsReceiver.java         # SMS broadcast receiver
│       │   │   ├── BootReceiver.java        # Boot-time auto-start receiver
│       │   │   └── R.java                   # Resource file for AIDE IDE
│       │   ├── res/
│       │   │   ├── layout/
│       │   │   │   └── activity_main.xml    # Main activity layout
│       │   │   ├── values/
│       │   │   │   └── strings.xml          # String resources
│       │   │   └── drawable/
│       │   │       └── ic_launcher.xml      # App icon
│       │   └── AndroidManifest.xml          # App permissions and components
│       └── build.gradle                     # Build configuration
│
├── control-panel/                   # Web-based control panel
│   ├── index.html                   # Control panel UI
│   ├── app.js                      # Frontend JavaScript logic
│   ├── server.js                   # Node.js Express server
│   ├── package.json                # Node.js dependencies
│   ├── netlify.toml                # Netlify deployment config
│   └── netlify/functions/
│       └── api.js                  # Serverless API functions
│
└── README.md                       # This documentation
```

## 🛠️ Setup Instructions

### Android APK Development (AIDE IDE)

1. **Install AIDE IDE** on your Android device from Google Play Store

2. **Create New Project** in AIDE IDE:
   - Choose "Android App"
   - Package name: `com.remotecontrol.app`
   - Min SDK: API 21 (Android 5.0)
   - Target SDK: API 34 (Android 14)

3. **Copy Source Files**:
   - Copy all files from `android-project/` to your AIDE project
   - Ensure proper directory structure is maintained

4. **Build APK**:
   - Open project in AIDE IDE
   - Build → Build APK
   - APK will be generated in `bin/` folder

### Control Panel Deployment

#### Option 1: Netlify Deployment (Recommended)

1. **Deploy to Netlify**:
   ```bash
   # Upload control-panel folder to Netlify
   # Or connect GitHub repository to Netlify
   ```

2. **Update Server URL** in Android APK:
   - Edit `RemoteControlService.java`
   - Update `SERVER_URL` with your Netlify URL
   ```java
   private static final String SERVER_URL = "https://your-app-name.netlify.app/api";
   ```

3. **Rebuild APK** with updated server URL

#### Option 2: Local Development

1. **Install Dependencies**:
   ```bash
   cd control-panel
   npm install
   ```

2. **Start Server**:
   ```bash
   npm start
   # Server runs on http://localhost:3000
   ```

3. **Update Android APK**:
   - Use your local IP address in `SERVER_URL`
   - Example: `http://192.168.1.100:3000/api`

## 🔧 Configuration

### Android APK Configuration

1. **YouTube Video URL** (MainActivity.java):
   ```java
   private static final String YOUTUBE_VIDEO_URL = "https://www.youtube.com/embed/VIDEO_ID?autoplay=1&controls=0";
   ```

2. **Server URL** (RemoteControlService.java):
   ```java
   private static final String SERVER_URL = "https://your-control-panel.netlify.app/api";
   ```

3. **Polling Interval** (RemoteControlService.java):
   ```java
   handler.postDelayed(this, 5000); // Check every 5 seconds
   ```

### Control Panel Configuration

1. **API Base URL** (app.js):
   ```javascript
   this.apiBaseUrl = 'https://your-control-panel.netlify.app/api';
   ```

2. **Refresh Intervals** (app.js):
   ```javascript
   // SMS refresh every 10 seconds
   setInterval(() => this.refreshSMS(), 10000);
   
   // Device status check every 5 seconds
   setInterval(() => this.checkDeviceStatus(), 5000);
   ```

## 📱 APK Installation & Usage

### Installation

1. **Enable Unknown Sources**:
   - Settings → Security → Unknown Sources → Enable

2. **Install APK**:
   - Transfer APK file to target device
   - Open file manager and tap APK
   - Follow installation prompts

3. **Grant Permissions**:
   - The app will request necessary permissions on first launch
   - Grant all permissions for full functionality

### Usage

1. **Open App**:
   - App opens with permission requests
   - After granting permissions, YouTube video plays fullscreen
   - App minimizes to background but services continue running

2. **Control Panel**:
   - Open web control panel
   - Enter phone number and click "Make Call"
   - Monitor incoming SMS in real-time
   - View device status and statistics

## 🔍 API Endpoints

### Control Panel → Android Device

- `GET /api/get-command` - Android device polls for call commands
- `POST /api/sms-forward` - Android device sends SMS data
- `POST /api/call-confirmation` - Android device confirms call completion

### Control Panel Operations

- `POST /api/make-call` - Send call command to device
- `GET /api/get-sms` - Retrieve SMS messages
- `GET /api/device-status` - Check device online status
- `GET /api/stats` - Get usage statistics

## 🛡️ Permissions Required

The APK requires these permissions:

```xml
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.RECEIVE_SMS" />
<uses-permission android:name="android.permission.READ_SMS" />
<uses-permission android:name="android.permission.READ_PHONE_STATE" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
```

## 🔧 Troubleshooting

### Common Issues

1. **APK Build Errors in AIDE**:
   - Ensure all files are in correct directories
   - Check AndroidManifest.xml syntax
   - Verify R.java resource IDs match

2. **Permissions Not Working**:
   - Manually grant permissions in Settings → Apps → Remote Control
   - Ensure target Android version supports runtime permissions

3. **Server Connection Issues**:
   - Verify SERVER_URL is correct and accessible
   - Check device internet connection
   - Ensure server is running and responding

4. **SMS Not Forwarding**:
   - Grant SMS permissions
   - Check if device is set as default SMS app (if required)
   - Verify server endpoint is receiving data

5. **Calls Not Working**:
   - Grant CALL_PHONE permission
   - Ensure device has active SIM card
   - Check if phone number format is correct

### Debug Mode

Enable debug logging by adding to AndroidManifest.xml:
```xml
<application android:debuggable="true">
```

View logs using:
```bash
adb logcat -s RemoteControlService SmsReceiver BootReceiver
```

## 🚀 Deployment Checklist

### Before Deployment

- [ ] Update SERVER_URL in RemoteControlService.java
- [ ] Change YouTube video URL if needed
- [ ] Test all permissions on target Android version
- [ ] Deploy control panel and verify API endpoints
- [ ] Test call functionality
- [ ] Test SMS forwarding
- [ ] Test boot receiver functionality

### Production Considerations

- [ ] Use HTTPS for server communication
- [ ] Implement proper error handling
- [ ] Add authentication for control panel
- [ ] Use database instead of in-memory storage
- [ ] Implement rate limiting
- [ ] Add logging and monitoring
- [ ] Test on multiple Android versions

## 📄 License

This project is for educational purposes. Please ensure compliance with local laws regarding call monitoring and SMS forwarding applications.

## 🤝 Support

For issues and questions:
1. Check the troubleshooting section
2. Review Android logs for errors
3. Verify server endpoint responses
4. Test with different devices and Android versions

---

**⚠️ Important**: This application requires sensitive permissions. Use responsibly and in compliance with applicable laws and regulations.
