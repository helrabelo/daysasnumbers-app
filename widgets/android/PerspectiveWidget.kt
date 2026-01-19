package com.helskyapps.daysasnumbers.widget

import android.content.Context
import android.graphics.Color
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.glance.*
import androidx.glance.action.clickable
import androidx.glance.appwidget.*
import androidx.glance.appwidget.lazy.LazyColumn
import androidx.glance.appwidget.provideContent
import androidx.glance.layout.*
import androidx.glance.state.GlanceStateDefinition
import androidx.glance.state.PreferencesGlanceStateDefinition
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File

/**
 * DaysAsNumbers Perspective Widget using Jetpack Glance
 * Displays a grid visualization of life perspectives
 */
class PerspectiveWidget : GlanceAppWidget() {

    override val stateDefinition: GlanceStateDefinition<*> = PreferencesGlanceStateDefinition

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val widgetData = loadWidgetData(context)

        provideContent {
            PerspectiveWidgetContent(data = widgetData)
        }
    }

    private suspend fun loadWidgetData(context: Context): WidgetData {
        return withContext(Dispatchers.IO) {
            try {
                // Try to load from SharedPreferences first
                val prefs = context.getSharedPreferences(
                    WIDGET_PREFS_NAME,
                    Context.MODE_PRIVATE
                )
                val jsonString = prefs.getString(WIDGET_DATA_KEY, null)

                if (jsonString != null) {
                    parseWidgetData(jsonString)
                } else {
                    // Fallback: try to load from file
                    val file = File(context.filesDir, "widget_data.json")
                    if (file.exists()) {
                        parseWidgetData(file.readText())
                    } else {
                        defaultWidgetData()
                    }
                }
            } catch (e: Exception) {
                defaultWidgetData()
            }
        }
    }

    private fun parseWidgetData(json: String): WidgetData {
        val obj = JSONObject(json)
        return WidgetData(
            perspectiveId = obj.optString("perspectiveId", ""),
            title = obj.optString("title", "DaysAsNumbers"),
            subtitle = obj.optString("subtitle", "Open app to configure"),
            total = obj.optInt("total", 100),
            filled = obj.optInt("filled", 0),
            colorFilled = obj.optString("colorFilled", "#1A1A1A"),
            colorEmpty = obj.optString("colorEmpty", "#E5E5E5"),
            backgroundColor = obj.optString("backgroundColor", "#FFFFFF"),
            textColor = obj.optString("textColor", "#1A1A1A")
        )
    }

    private fun defaultWidgetData() = WidgetData(
        perspectiveId = "",
        title = "DaysAsNumbers",
        subtitle = "Open app to configure",
        total = 100,
        filled = 45,
        colorFilled = "#1A1A1A",
        colorEmpty = "#E5E5E5",
        backgroundColor = "#FFFFFF",
        textColor = "#1A1A1A"
    )

    companion object {
        const val WIDGET_PREFS_NAME = "daysasnumbers_widget_prefs"
        const val WIDGET_DATA_KEY = "widget_data"
    }
}

/**
 * Data class for widget display data
 */
data class WidgetData(
    val perspectiveId: String,
    val title: String,
    val subtitle: String,
    val total: Int,
    val filled: Int,
    val colorFilled: String,
    val colorEmpty: String,
    val backgroundColor: String,
    val textColor: String
)

/**
 * Main widget content composable
 */
@Composable
fun PerspectiveWidgetContent(data: WidgetData) {
    val size = LocalSize.current

    // Determine grid dimensions based on widget size
    val (columns, rows) = when {
        size.width >= 200.dp && size.height >= 200.dp -> 10 to 10 // Large
        size.width >= 200.dp -> 12 to 4 // Medium (wide)
        else -> 6 to 6 // Small
    }

    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(ColorProvider(parseColor(data.backgroundColor)))
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Title
        Text(
            text = data.title,
            style = TextStyle(
                color = ColorProvider(parseColor(data.textColor)),
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold
            ),
            maxLines = 1
        )

        Spacer(modifier = GlanceModifier.height(8.dp))

        // Grid
        PerspectiveGrid(
            total = minOf(data.total, columns * rows),
            filled = scaleFilled(data.total, data.filled, columns * rows),
            columns = columns,
            colorFilled = parseColor(data.colorFilled),
            colorEmpty = parseColor(data.colorEmpty)
        )

        Spacer(modifier = GlanceModifier.height(8.dp))

        // Subtitle
        Text(
            text = data.subtitle,
            style = TextStyle(
                color = ColorProvider(parseColor(data.textColor).copy(alpha = 0.6f)),
                fontSize = 11.sp
            ),
            maxLines = 1
        )
    }
}

/**
 * Grid of squares representing the perspective
 */
@Composable
fun PerspectiveGrid(
    total: Int,
    filled: Int,
    columns: Int,
    colorFilled: androidx.compose.ui.graphics.Color,
    colorEmpty: androidx.compose.ui.graphics.Color
) {
    val rows = (total + columns - 1) / columns

    Column(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        for (row in 0 until rows) {
            Row(
                modifier = GlanceModifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                for (col in 0 until columns) {
                    val index = row * columns + col
                    if (index < total) {
                        val squareNumber = total - index
                        val isFilled = squareNumber <= filled

                        Box(
                            modifier = GlanceModifier
                                .size(12.dp)
                                .padding(1.dp)
                                .background(
                                    ColorProvider(
                                        if (isFilled) colorFilled else colorEmpty
                                    )
                                )
                                .cornerRadius(2.dp)
                        ) {}
                    } else {
                        Spacer(modifier = GlanceModifier.size(12.dp))
                    }
                }
            }
        }
    }
}

/**
 * Scale filled count when total exceeds max displayable squares
 */
private fun scaleFilled(total: Int, filled: Int, maxSquares: Int): Int {
    if (total <= maxSquares) return filled
    val ratio = filled.toFloat() / total.toFloat()
    return (ratio * maxSquares).toInt()
}

/**
 * Parse hex color string to Compose Color
 */
private fun parseColor(hex: String): androidx.compose.ui.graphics.Color {
    return try {
        val cleanHex = hex.removePrefix("#")
        val colorInt = when (cleanHex.length) {
            6 -> Color.parseColor("#$cleanHex")
            8 -> Color.parseColor("#$cleanHex")
            else -> Color.BLACK
        }
        androidx.compose.ui.graphics.Color(colorInt)
    } catch (e: Exception) {
        androidx.compose.ui.graphics.Color.Black
    }
}

/**
 * Widget Receiver for handling widget updates
 */
class PerspectiveWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = PerspectiveWidget()
}
