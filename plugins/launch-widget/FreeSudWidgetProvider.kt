package __PACKAGE__

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

/** Static launcher: no background timers, network access or game state in the widget. */
class FreeSudWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        for (id in ids) {
            val views = RemoteViews(context.packageName, R.layout.freesud_widget)
            views.setOnClickPendingIntent(R.id.freesud_widget_new, launch(context, id, "new"))
            views.setOnClickPendingIntent(R.id.freesud_widget_daily, launch(context, id, "daily"))
            manager.updateAppWidget(id, views)
        }
    }

    private fun launch(context: Context, id: Int, action: String): PendingIntent {
        val uri = Uri.Builder().scheme("freesud").authority("").path("/")
            .appendQueryParameter("quickStart", action)
            .appendQueryParameter("widgetId", id.toString()).build()
        val intent = Intent(context, MainActivity::class.java).apply {
            this.action = Intent.ACTION_VIEW
            data = uri
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        // Distinct URI identities keep the two actions and widget instances separate.
        return PendingIntent.getActivity(context, 0, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
}
