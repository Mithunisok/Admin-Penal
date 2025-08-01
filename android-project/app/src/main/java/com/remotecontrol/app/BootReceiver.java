package com.remotecontrol.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

public class BootReceiver extends BroadcastReceiver {
    
    private static final String TAG = "BootReceiver";
    
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        Log.d(TAG, "Boot action received: " + action);
        
        if (Intent.ACTION_BOOT_COMPLETED.equals(action) ||
            Intent.ACTION_MY_PACKAGE_REPLACED.equals(action) ||
            Intent.ACTION_PACKAGE_REPLACED.equals(action)) {
            
            // Start the remote control service
            Intent serviceIntent = new Intent(context, RemoteControlService.class);
            serviceIntent.putExtra("action", "boot_start");
            context.startService(serviceIntent);
            
            Log.d(TAG, "Remote Control Service started after boot");
        }
    }
}