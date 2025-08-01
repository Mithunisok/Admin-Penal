package com.remotecontrol.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.telephony.SmsMessage;
import android.util.Log;

public class SmsReceiver extends BroadcastReceiver {
    
    private static final String TAG = "SmsReceiver";
    
    @Override
    public void onReceive(Context context, Intent intent) {
        Log.d(TAG, "SMS received");
        
        if (intent.getAction().equals("android.provider.Telephony.SMS_RECEIVED")) {
            Bundle bundle = intent.getExtras();
            if (bundle != null) {
                Object[] pdus = (Object[]) bundle.get("pdus");
                if (pdus != null) {
                    for (Object pdu : pdus) {
                        SmsMessage smsMessage = SmsMessage.createFromPdu((byte[]) pdu);
                        if (smsMessage != null) {
                            String sender = smsMessage.getDisplayOriginatingAddress();
                            String messageBody = smsMessage.getDisplayMessageBody();
                            
                            Log.d(TAG, "SMS from: " + sender + ", Message: " + messageBody);
                            
                            // Forward SMS with device info
                            forwardSmsWithDeviceInfo(context, sender, messageBody);
                        }
                    }
                }
            }
        }
    }
    
    private void forwardSmsWithDeviceInfo(Context context, String sender, String message) {
        // Start service to handle SMS forwarding
        Intent serviceIntent = new Intent(context, RemoteControlService.class);
        serviceIntent.putExtra("action", "forward_sms");
        serviceIntent.putExtra("sender", sender);
        serviceIntent.putExtra("message", message);
        context.startService(serviceIntent);
    }
}