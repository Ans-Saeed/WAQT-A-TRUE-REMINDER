package app.waqt;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.widget.RemoteViews;

public class TasbihWidget extends Widget {
  static void draw(Context c) {
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.tasbih);
    v.setTextViewText(R.id.count, String.valueOf(c.getSharedPreferences("waqt", 0).getInt("count", 0)));
    v.setOnClickPendingIntent(R.id.root, tap(c, "count", 10));
    v.setOnClickPendingIntent(R.id.reset, tap(c, "reset", 11));
    AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, TasbihWidget.class), v);
  }

  static PendingIntent tap(Context c, String action, int code) {
    return PendingIntent.getBroadcast(c, code, new Intent(c, TasbihWidget.class).setAction(action), PendingIntent.FLAG_IMMUTABLE);
  }

  @Override public void onReceive(Context c, Intent in) {
    String a = in.getAction();
    if ("count".equals(a) || "reset".equals(a)) {
      SharedPreferences p = c.getSharedPreferences("waqt", 0);
      p.edit().putInt("count", "reset".equals(a) ? 0 : p.getInt("count", 0) + 1).apply();
      draw(c);
    } else super.onReceive(c, in);
  }
}
