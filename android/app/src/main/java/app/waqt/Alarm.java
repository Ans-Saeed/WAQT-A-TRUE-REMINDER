package app.waqt;

import android.app.*;
import android.content.*;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import org.json.*;

public class Alarm extends BroadcastReceiver {
  static JSONArray events(Context c) {
    try { return new JSONArray(c.getSharedPreferences("waqt", 0).getString("events", "[]")); }
    catch (JSONException e) { return new JSONArray(); }
  }

  static void save(Context c, String json) {
    c.getSharedPreferences("waqt", 0).edit().putString("events", json).apply();
    next(c);
    Widget.refresh(c);
  }

  static PendingIntent open(Context c) {
    return PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
  }

  static void next(Context c) {
    JSONArray all = events(c);
    AlarmManager am = c.getSystemService(AlarmManager.class);
    for (int i = 0; i < all.length(); i++) {
      JSONObject e = all.optJSONObject(i);
      if (e.optLong("t") <= System.currentTimeMillis() + 1000) continue;
      Intent in = new Intent(c, Alarm.class).setAction("fire").putExtra("title", e.optString("title")).putExtra("mode", e.optString("mode"));
      PendingIntent pi = PendingIntent.getBroadcast(c, 1, in, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
      try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(e.optLong("t"), open(c)), pi); }
      catch (SecurityException x) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, e.optLong("t"), pi); }
      return;
    }
  }

  @Override public void onReceive(Context c, Intent in) {
    String mode = in.getStringExtra("mode");
    if ("fire".equals(in.getAction()) && !"off".equals(mode)) {
      NotificationManager nm = c.getSystemService(NotificationManager.class);
      NotificationChannel ch = new NotificationChannel("waqt_" + mode, "Prayer " + mode, NotificationManager.IMPORTANCE_HIGH);
      Uri sound = "adhan".equals(mode) ? Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.adhan)
          : "chime".equals(mode) ? RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION) : null;
      ch.setSound(sound, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
      nm.createNotificationChannel(ch);
      nm.notify(1, new Notification.Builder(c, ch.getId()).setSmallIcon(R.drawable.icon)
          .setContentTitle(in.getStringExtra("title")).setContentIntent(open(c)).setAutoCancel(true).build());
    }
    next(c);
    Widget.refresh(c);
  }
}
