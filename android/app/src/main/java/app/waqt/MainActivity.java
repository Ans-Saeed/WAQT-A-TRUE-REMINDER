package app.waqt;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.webkit.*;

public class MainActivity extends Activity {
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
    }, "WaqtAndroid");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
    if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS", "android.permission.ACCESS_FINE_LOCATION"}, 1);
    else requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION"}, 1);
  }
}
