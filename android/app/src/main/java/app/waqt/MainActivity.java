package app.waqt;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.webkit.*;

public class MainActivity extends Activity {
  @Override protected void onActivityResult(int code, int result, Intent data) {
    if (code != 7 || data == null || data.getData() == null) return;
    getContentResolver().takePersistableUriPermission(data.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION);
    getSharedPreferences("waqt", 0).edit().putString("custom", data.getData().toString()).apply();
  }

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    WebView web = new WebView(this);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setGeolocationEnabled(true);
    web.getSettings().setMediaPlaybackRequiresUserGesture(false);
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) { cb.invoke(origin, true, false); }
    });
    web.addJavascriptInterface(new Object() {
      @JavascriptInterface public void schedule(String json) { Alarm.save(getApplicationContext(), json); }
      @JavascriptInterface public int getCount() { return getSharedPreferences("waqt", 0).getInt("count", 0); }
      @JavascriptInterface public void setCount(int n) { getSharedPreferences("waqt", 0).edit().putInt("count", n).apply(); TasbihWidget.draw(getApplicationContext()); }
      @JavascriptInterface public String status() {
        boolean notes = getSystemService(android.app.NotificationManager.class).areNotificationsEnabled();
        boolean exact = Build.VERSION.SDK_INT < 31 || getSystemService(android.app.AlarmManager.class).canScheduleExactAlarms();
        android.media.AudioManager a = getSystemService(android.media.AudioManager.class);
        int vol = 100 * a.getStreamVolume(android.media.AudioManager.STREAM_ALARM) / a.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM);
        return "Notifications: " + (notes ? "on" : "OFF") + ". Exact alarms: " + (exact ? "on" : "OFF") + ". Phone alarm volume: " + vol + "%.";
      }
      @JavascriptInterface public void test() { startForegroundService(new Intent(MainActivity.this, Player.class).putExtra("title", "Adhan test")); }
      @JavascriptInterface public void stop() { stopService(new Intent(MainActivity.this, Player.class)); }
      @JavascriptInterface public void pickSound() {
        startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*"), 7);
      }
    }, "WaqtAndroid");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
    if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS", "android.permission.ACCESS_FINE_LOCATION"}, 1);
    else requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION"}, 1);
  }
}
