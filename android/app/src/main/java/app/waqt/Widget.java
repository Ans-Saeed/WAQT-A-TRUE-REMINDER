package app.waqt;

import android.appwidget.*;
import android.content.*;
import android.os.SystemClock;
import android.widget.RemoteViews;
import org.json.*;
import java.text.DateFormat;
import java.util.Date;

public class Widget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

  static void refresh(Context c) {
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
    JSONArray all = Alarm.events(c);
    long now = System.currentTimeMillis();
    StringBuilder list = new StringBuilder();
    int count = 0;
    for (int i = 0; i < all.length() && count < 5; i++) {
      JSONObject e = all.optJSONObject(i);
      long t = e.optLong("t");
      if (t <= now || e.optString("prayer").isEmpty()) continue;
      String time = DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(t));
      if (count == 0) {
        v.setTextViewText(R.id.next, e.optString("prayer") + "  " + time);
        v.setChronometer(R.id.left, SystemClock.elapsedRealtime() + t - now, null, true);
        v.setChronometerCountDown(R.id.left, true);
      }
      list.append(e.optString("prayer")).append("   ").append(time).append('\n');
      count++;
    }
    v.setTextViewText(R.id.list, count == 0 ? "Open Waqt to load prayer times" : list.toString().trim());
    v.setOnClickPendingIntent(R.id.root, Alarm.open(c));
    AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, Widget.class), v);
  }
}
