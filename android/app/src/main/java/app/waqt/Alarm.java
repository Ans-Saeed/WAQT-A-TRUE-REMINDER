package app.waqt;

import android.app.*;
import android.content.*;
import org.json.*;

public class Alarm extends BroadcastReceiver {
  static JSONArray events(Context c) {
    try { return new JSONObject(c.getSharedPreferences("waqt", 0).getString("data", "{}")).getJSONArray("events"); }
    catch (JSONException e) { return new JSONArray(); }
  }

  static void save(Context c, String json) {
    c.getSharedPreferences("waqt", 0).edit().putString("data", json).apply();
    next(c);
    Widget.refresh(c);
  }

  static void notifyPlain(Context c, String title, String mode) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    NotificationChannel ch = new NotificationChannel("plain_" + mode, "Prayer " + mode, NotificationManager.IMPORTANCE_HIGH);
    if ("silent".equals(mode)) ch.setSound(null, null);
    nm.createNotificationChannel(ch);
    nm.notify(1, new Notification.Builder(c, ch.getId()).setSmallIcon(R.drawable.icon)
        .setContentTitle(title).setContentIntent(open(c)).setAutoCancel(true).build());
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
      Intent in = new Intent(c, Alarm.class).setAction("fire").putExtra("title", e.optString("title")).putExtra("mode", e.optString("mode")).putExtra("sound", e.optString("sound"));
      PendingIntent pi = PendingIntent.getBroadcast(c, 1, in, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
      try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(e.optLong("t"), open(c)), pi); }
      catch (SecurityException x) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, e.optLong("t"), pi); }
      return;
    }
  }

  @Override public void onReceive(Context c, Intent in) {
    String mode = in.getStringExtra("mode");
    if ("fire".equals(in.getAction()) && !"off".equals(mode)) {
      String title = in.getStringExtra("title");
      if ("adhan".equals(mode)) {
        try { c.startForegroundService(new Intent(c, Player.class).putExtra("title", title).putExtra("sound", in.getStringExtra("sound"))); }
        catch (Exception x) { notifyPlain(c, title, "chime"); }
      } else notifyPlain(c, title, mode);
    }
    next(c);
    Widget.refresh(c);
  }
}
