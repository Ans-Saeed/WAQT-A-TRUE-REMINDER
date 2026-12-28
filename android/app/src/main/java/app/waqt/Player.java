package app.waqt;

import android.app.*;
import android.content.*;
import android.media.*;
import android.net.Uri;
import android.os.IBinder;
import org.json.JSONObject;

/** Plays the adhan itself, so it does not depend on notification sound settings. */
public class Player extends Service {
  private MediaPlayer mp;
  private float volume = 1f;
  private boolean fade;
  private final android.os.Handler handler = new android.os.Handler(android.os.Looper.getMainLooper());

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent in, int flags, int id) {
    if (in == null || "stop".equals(in.getAction())) { stopSelf(); return START_NOT_STICKY; }
    NotificationChannel ch = new NotificationChannel("adhan_player", "Adhan", NotificationManager.IMPORTANCE_HIGH);
    ch.setSound(null, null);
    getSystemService(NotificationManager.class).createNotificationChannel(ch);
    PendingIntent stop = PendingIntent.getService(this, 2, new Intent(this, Player.class).setAction("stop"), PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, ch.getId()).setSmallIcon(R.drawable.icon)
        .setContentTitle(in.getStringExtra("title")).setContentText("Adhan is playing")
        .setContentIntent(Alarm.open(this)).addAction(new Notification.Action.Builder(null, "Stop", stop).build()).build();
    startForeground(2, n);
    release();
    SharedPreferences p = getSharedPreferences("waqt", 0);
    String sound = "melodic";
    try {
      JSONObject d = new JSONObject(p.getString("data", "{}"));
      sound = d.optString("sound", sound);
      volume = d.optInt("volume", 100) / 100f;
      fade = d.optBoolean("fade");
    } catch (Exception e) { }
    String own1 = in.getStringExtra("sound");
    if (own1 != null && !own1.isEmpty()) sound = own1;
    int res = "spoken".equals(sound) ? R.raw.spoken : "azan".equals(sound) ? R.raw.azan : R.raw.melodic;
    Uri own = "custom".equals(sound) && p.contains("custom") ? Uri.parse(p.getString("custom", "")) : null;
    if (own == null || !play(own)) play(Uri.parse("android.resource://" + getPackageName() + "/" + res));
    return START_NOT_STICKY;
  }

  private boolean play(Uri uri) {
    try {
      release();
      mp = new MediaPlayer();
      mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
      mp.setWakeMode(this, android.os.PowerManager.PARTIAL_WAKE_LOCK);
      mp.setDataSource(this, uri);
      mp.setOnCompletionListener(m -> { stopForeground(STOP_FOREGROUND_DETACH); stopSelf(); });
      mp.prepare();
      float start = fade ? volume * 0.1f : volume;
      mp.setVolume(start, start);
      mp.start();
      if (fade) for (int i = 1; i <= 20; i++) {
        float v = volume * (0.1f + 0.9f * i / 20f);
        handler.postDelayed(() -> { if (mp != null) mp.setVolume(v, v); }, i * 500L);
      }
      return true;
    } catch (Exception e) { return false; }
  }

  private void release() { handler.removeCallbacksAndMessages(null); if (mp != null) { mp.release(); mp = null; } }

  @Override public void onDestroy() { release(); }
}
