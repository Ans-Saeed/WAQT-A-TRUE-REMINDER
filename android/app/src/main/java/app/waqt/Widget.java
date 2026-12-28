package app.waqt;

import android.appwidget.*;
import android.content.*;
import android.os.SystemClock;
import android.widget.RemoteViews;
import org.json.*;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class Widget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

  static void refresh(Context c) {
    JSONArray all = Alarm.events(c);
    long now = System.currentTimeMillis();
    JSONObject next = null;
    for (int i = 0; i < all.length() && next == null; i++) {
      JSONObject e = all.optJSONObject(i);
      if (e.optLong("t") > now && !e.optString("prayer").isEmpty()) next = e;
    }
    RemoteViews big = new RemoteViews(c.getPackageName(), R.layout.widget);
    RemoteViews small = new RemoteViews(c.getPackageName(), R.layout.small);
    RemoteViews clockV = new RemoteViews(c.getPackageName(), R.layout.clock);
    RemoteViews strip = new RemoteViews(c.getPackageName(), R.layout.strip);
    RemoteViews bar = new RemoteViews(c.getPackageName(), R.layout.bar);
    for (RemoteViews v : new RemoteViews[]{bar, clockV}) v.setOnClickPendingIntent(R.id.root, Alarm.open(c));
    if (next != null) clockV.setTextViewText(R.id.next, next.optString("prayer") + " " + DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(next.optLong("t"))));
    for (RemoteViews v : new RemoteViews[]{big, small, strip}) {
      v.setOnClickPendingIntent(R.id.root, Alarm.open(c));
      if (next == null) { v.setTextViewText(R.id.next, "Open Waqt to load times"); continue; }
      v.setTextViewText(R.id.next, next.optString("prayer") + (v == big ? " in" : v == strip ? " " + DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(next.optLong("t"))) : ""));
      v.setChronometer(R.id.left, SystemClock.elapsedRealtime() + next.optLong("t") - now, null, true);
      v.setChronometerCountDown(R.id.left, true);
    }
    if (next != null) {
      DateFormat clock = DateFormat.getTimeInstance(DateFormat.SHORT);
      small.setTextViewText(R.id.at, "at " + clock.format(new Date(next.optLong("t"))));
      int[] row = {R.id.row0, R.id.row1, R.id.row2, R.id.row3, R.id.row4};
      int[] name = {R.id.n0, R.id.n1, R.id.n2, R.id.n3, R.id.n4};
      int[] time = {R.id.t0, R.id.t1, R.id.t2, R.id.t3, R.id.t4};
      String[] arabic = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"};
      SimpleDateFormat day = new SimpleDateFormat("yyyyMMdd", Locale.US);
      String wanted = day.format(new Date(next.optLong("t")));
      int n = 0;
      for (int i = 0; i < all.length() && n < 5; i++) {
        JSONObject e = all.optJSONObject(i);
        Date at = new Date(e.optLong("t"));
        if (e.optString("prayer").isEmpty() || !day.format(at).equals(wanted)) continue;
        boolean isNext = e.optLong("t") == next.optLong("t");
        big.setTextViewText(name[n], e.optString("prayer") + "  " + arabic[n]);
        big.setTextViewText(time[n], clock.format(at));
        big.setTextColor(name[n], isNext ? 0xFF6EE7B7 : 0xFFF0FDF8);
        big.setInt(row[n], "setBackgroundResource", isNext ? R.drawable.hl : 0);
        bar.setTextViewText(name[n], e.optString("prayer"));
        bar.setTextViewText(time[n], clock.format(at).replaceAll("(?i)\\s?[ap]m", ""));
        bar.setTextColor(time[n], isNext ? 0xFF6EE7B7 : 0xFFF0FDF8);
        bar.setInt(row[n], "setBackgroundResource", isNext ? R.drawable.hl : 0);
        n++;
      }
    }
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    m.updateAppWidget(new ComponentName(c, Widget.class), big);
    m.updateAppWidget(new ComponentName(c, SmallWidget.class), small);
    m.updateAppWidget(new ComponentName(c, ClockWidget.class), clockV);
    m.updateAppWidget(new ComponentName(c, StripWidget.class), strip);
    m.updateAppWidget(new ComponentName(c, BarWidget.class), bar);
    TasbihWidget.draw(c);
  }
}
