package com.webtoexternalplay.bridge

import android.app.Activity
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.widget.LinearLayout
import android.widget.TextView

class MainActivity : Activity() {

    private val players = listOf(
        "mpvKt" to "live.mehiz.mpvkt",
        "mpvEx" to "app.marlboroadvance.mpvex",
        "mpv-android" to "is.xyz.mpv",
        "MX Player Pro" to "com.mxtech.videoplayer.pro",
        "MX Player" to "com.mxtech.videoplayer.ad"
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val dp = { v: Int -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt() }
        val isDark = (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) ==
            android.content.res.Configuration.UI_MODE_NIGHT_YES

        val bgColor = if (isDark) Color.parseColor("#000000") else Color.parseColor("#F2F2F7")
        val cardColor = if (isDark) Color.parseColor("#1C1C1E") else Color.parseColor("#FFFFFF")
        val primaryText = if (isDark) Color.WHITE else Color.BLACK
        val secondaryText = if (isDark) Color.parseColor("#A1A1A6") else Color.parseColor("#5C5C60")
        val greenText = if (isDark) Color.parseColor("#4CD964") else Color.parseColor("#146C2E")

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bgColor)
            setPadding(dp(20), dp(48), dp(20), dp(24))
        }

        val title = TextView(this).apply {
            text = "Web to External Play Bridge"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
            setTypeface(Typeface.DEFAULT_BOLD)
            setTextColor(primaryText)
        }
        root.addView(title)

        val subtitle = TextView(this).apply {
            text = "Bridge is active. Open your browser extension and tap Play to auto-launch your video player with subtitles and anti-403 headers."
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            setTextColor(secondaryText)
            setPadding(0, dp(8), 0, dp(20))
        }
        root.addView(subtitle)

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable().apply {
                setColor(cardColor)
                cornerRadius = dp(12).toFloat()
            }
            setPadding(dp(16), dp(14), dp(16), dp(14))
        }

        val hdr = TextView(this).apply {
            text = "DETECTED PLAYERS"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setTypeface(Typeface.DEFAULT_BOLD)
            setTextColor(secondaryText)
            setPadding(0, 0, 0, dp(10))
        }
        card.addView(hdr)

        for ((label, pkg) in players) {
            val installed = isInstalled(pkg)
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(0, dp(8), 0, dp(8))
            }
            val nameTv = TextView(this).apply {
                text = label
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
                setTextColor(primaryText)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }
            val statusTv = TextView(this).apply {
                text = if (installed) "Installed" else "Not installed"
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                setTypeface(if (installed) Typeface.DEFAULT_BOLD else Typeface.DEFAULT)
                setTextColor(if (installed) greenText else secondaryText)
            }
            row.addView(nameTv)
            row.addView(statusTv)
            card.addView(row)
        }

        root.addView(card)
        setContentView(root)
    }

    private fun isInstalled(pkg: String): Boolean {
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                packageManager.getPackageInfo(pkg, PackageManager.PackageInfoFlags.of(0))
            } else {
                @Suppress("DEPRECATION")
                packageManager.getPackageInfo(pkg, 0)
            }
            true
        } catch (_: Exception) {
            false
        }
    }
}
