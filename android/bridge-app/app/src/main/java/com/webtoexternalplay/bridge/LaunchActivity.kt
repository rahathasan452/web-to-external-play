package com.webtoexternalplay.bridge

import android.app.Activity
import android.content.ClipData
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Parcelable
import android.util.Base64
import android.util.Log
import android.widget.Toast
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.nio.charset.StandardCharsets
import java.util.concurrent.Executors
import java.util.zip.GZIPInputStream
import java.util.zip.ZipInputStream

class LaunchActivity : Activity() {

    companion object {
        private const val TAG = "ExternalPlayBridge"
        private const val DEFAULT_UA =
            "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
        private val EXECUTOR = Executors.newSingleThreadExecutor()

        private val FALLBACK_PLAYERS = listOf(
            "live.mehiz.mpvkt",
            "app.marlboroadvance.mpvex",
            "is.xyz.mpv",
            "com.mxtech.videoplayer.pro",
            "com.mxtech.videoplayer.ad"
        )
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        handleIncomingIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(incoming: Intent?) {
        val data = incoming?.data
        val encoded = data?.getQueryParameter("d")?.trim()
        if (encoded.isNullOrEmpty()) {
            Toast.makeText(this, "Missing stream payload", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        val payload = try {
            val bytes = Base64.decode(encoded, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
            JSONObject(String(bytes, StandardCharsets.UTF_8))
        } catch (e: Exception) {
            Log.e(TAG, "Failed decoding payload", e)
            Toast.makeText(this, "Invalid launch payload", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        val videoUrl = payload.optString("url", "").trim()
        if (videoUrl.isEmpty()) {
            Toast.makeText(this, "Missing video URL", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        val playerKey = payload.optString("player", "mpvkt").trim().lowercase()
        val title = payload.optString("title", "").trim()
        val referer = payload.optString("referer", "").trim()
        val origin = payload.optString("origin", "").trim()
        val ua = payload.optString("ua", "").trim().ifEmpty { DEFAULT_UA }
        val subUrl = payload.optString("subUrl", "").trim()
        val subName = payload.optString("subName", "").trim()
        val subLang = payload.optString("subLang", "").trim().lowercase()
        val subSource = payload.optString("subSource", "").trim()
        val subReferer = payload.optString("subReferer", "").trim().ifEmpty { referer }

        EXECUTOR.execute {
            cleanupOldSubs()
            val resolvedSub = if (subUrl.isNotEmpty()) {
                resolveSubtitleUri(subUrl, subName, subLang, subSource, subReferer, ua)
            } else {
                null
            }
            runOnUiThread {
                if (subUrl.isNotEmpty() && resolvedSub != null && resolvedSub.third) {
                    Toast.makeText(this, "Subtitle proxy failed — trying direct URL", Toast.LENGTH_SHORT).show()
                }
                launchPlayer(
                    videoUrl = videoUrl,
                    playerKey = playerKey,
                    title = title,
                    referer = referer,
                    origin = origin,
                    ua = ua,
                    subUri = resolvedSub?.first,
                    subDisplayTitle = resolvedSub?.second ?: subName
                )
                finish()
            }
        }
    }

    // Returns Triple(uri, displayTitle, fellBackToRemoteUrl)
    private fun resolveSubtitleUri(
        subUrl: String,
        subName: String,
        subLang: String,
        subSource: String,
        subReferer: String,
        ua: String
    ): Triple<Uri, String, Boolean> {
        val cleanName = sanitizeName(subName.ifBlank { guessNameFromUrl(subUrl) })
        val displayTitle = buildString {
            if (subLang.isNotBlank() && subLang != "und") {
                append("[")
                append(lang2(subLang).uppercase())
                append("] ")
            }
            append(cleanName)
            if (subSource.isNotBlank()) {
                append(" [")
                append(subSource)
                append("]")
            }
        }

        // HLS subtitle playlists (.m3u8) stream directly
        if (Regex("\\.m3u8(\\?|#|$)", RegexOption.IGNORE_CASE).containsMatchIn(subUrl)) {
            return Triple(Uri.parse(subUrl), displayTitle, false)
        }

        val unwrapped = unwrapBase64InnerUrl(subUrl)
        val downloaded = downloadSubtitleFile(subUrl, cleanName, subLang, subSource, subReferer, ua)
            ?: if (unwrapped != null && unwrapped != subUrl) {
                downloadSubtitleFile(unwrapped, cleanName, subLang, subSource, "", ua)
            } else {
                null
            }

        if (downloaded != null) {
            return try {
                val contentUri = FileProvider.getUriForFile(this, "$packageName.fileprovider", downloaded)
                Triple(contentUri, displayTitle, false)
            } catch (e: Exception) {
                Log.w(TAG, "FileProvider URI failed, falling back to URL", e)
                Triple(Uri.parse(unwrapped ?: subUrl), displayTitle, true)
            }
        }
        return Triple(Uri.parse(unwrapped ?: subUrl), displayTitle, true)
    }

    private fun unwrapBase64InnerUrl(rawUrl: String): String? {
        return try {
            val uri = Uri.parse(rawUrl)
            val segs = uri.pathSegments ?: emptyList()
            for (i in segs.indices.reversed()) {
                val token = segs[i].replace(Regex("\\.(srt|vtt|ass|ssa)$", RegexOption.IGNORE_CASE), "")
                if (token.length in 16..2048 && Regex("^[A-Za-z0-9+/_=-]+$").matches(token)) {
                    val decoded = try {
                        String(Base64.decode(token, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING), StandardCharsets.UTF_8).trim()
                    } catch (_: Exception) {
                        try {
                            String(Base64.decode(token, Base64.DEFAULT), StandardCharsets.UTF_8).trim()
                        } catch (_: Exception) { "" }
                    }
                    if (decoded.startsWith("http://", true) || decoded.startsWith("https://", true)) {
                        return decoded
                    }
                }
            }
            null
        } catch (_: Exception) {
            null
        }
    }

    private fun downloadSubtitleFile(
        rawUrl: String,
        cleanName: String,
        subLang: String,
        subSource: String,
        referer: String,
        ua: String
    ): File? {
        return try {
            var currentUrl = rawUrl
            var activeConn: HttpURLConnection? = null
            var hops = 0
            while (hops < 5) {
                val conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 5000
                    readTimeout = 7000
                    instanceFollowRedirects = false
                    setRequestProperty("User-Agent", ua)
                    setRequestProperty("Accept", "text/plain, text/vtt, application/x-subrip, */*")
                    val effRef = referer.ifBlank {
                        when {
                            currentUrl.contains("yifysubtitles.ch") -> "https://yifysubtitles.ch/"
                            currentUrl.contains("yts-subs.com") -> "https://yts-subs.com/"
                            else -> ""
                        }
                    }
                    if (effRef.isNotBlank()) {
                        setRequestProperty("Referer", effRef)
                        try {
                            val u = URL(effRef)
                            setRequestProperty("Origin", "${u.protocol}://${u.authority}")
                        } catch (_: Exception) {}
                    }
                }
                val code = conn.responseCode
                if (code in 300..399) {
                    val loc = conn.getHeaderField("Location")
                    conn.disconnect()
                    if (loc.isNullOrBlank()) return null
                    currentUrl = URL(URL(currentUrl), loc).toString()
                    hops++
                    continue
                }
                if (code !in 200..299) {
                    conn.disconnect()
                    return null
                }
                activeConn = conn
                break
            }
            if (activeConn == null) return null

            val rawBytes = activeConn.inputStream.use { input ->
                val buf = ByteArrayOutputStream()
                val chunk = ByteArray(8192)
                var total = 0
                while (true) {
                    val n = input.read(chunk)
                    if (n <= 0) break
                    total += n
                    if (total > 8 * 1024 * 1024) break
                    buf.write(chunk, 0, n)
                }
                buf.toByteArray()
            }
            activeConn.disconnect()
            if (rawBytes.isEmpty()) return null

            var subBytes = rawBytes
            var guessedExt = ".srt"

            // Handle ZIP archive (YIFY, YTS, SubDL)
            if (rawBytes.size >= 2 && rawBytes[0] == 0x50.toByte() && rawBytes[1] == 0x4B.toByte()) {
                var bestBytes: ByteArray? = null
                var bestIsSrt = false
                var bestExt = ".srt"
                ZipInputStream(ByteArrayInputStream(rawBytes)).use { zis ->
                    while (true) {
                        val entry = zis.nextEntry ?: break
                        val ename = entry.name
                        if (!entry.isDirectory && !ename.contains("__MACOSX") &&
                            Regex("\\.(srt|vtt|ass|ssa)$", RegexOption.IGNORE_CASE).containsMatchIn(ename)
                        ) {
                            val data = zis.readBytes()
                            val isSrt = ename.endsWith(".srt", ignoreCase = true)
                            if (data.isNotEmpty() && (bestBytes == null || (isSrt && !bestIsSrt) || (isSrt == bestIsSrt && data.size > bestBytes!!.size))) {
                                bestBytes = data
                                bestIsSrt = isSrt
                                bestExt = "." + ename.substringAfterLast('.').lowercase()
                            }
                        }
                        zis.closeEntry()
                    }
                }
                if (bestBytes == null) return null
                subBytes = bestBytes!!
                guessedExt = bestExt
            } else if (rawBytes.size >= 2 && rawBytes[0] == 0x1F.toByte() && rawBytes[1] == 0x8B.toByte()) {
                // Handle GZip (OpenSubtitles REST)
                subBytes = GZIPInputStream(ByteArrayInputStream(rawBytes)).use { it.readBytes() }
            }

            // Validate content & normalize BOM/CRLF so libmpv fd:// probing never fails
            val text = String(subBytes, StandardCharsets.UTF_8)
                .replace("\uFEFF", "")
                .replace("\r\n", "\n")
                .replace("\r", "\n")
                .trimStart('\n', ' ', '\t')

            if (text.length < 10) return null
            if (text.startsWith("<!DOCTYPE", true) || text.startsWith("<html", true) ||
                text.startsWith("<head", true) || text.startsWith("<script", true) ||
                (text.startsWith("{") && !text.contains("-->"))
            ) {
                Log.w(TAG, "Rejected non-subtitle response body (HTML/JSON error page)")
                return null
            }

            val head = text.take(1024)
            val ext = when {
                head.startsWith("WEBVTT", ignoreCase = true) -> ".vtt"
                head.contains("[Script Info]", ignoreCase = true) || Regex("(?m)^Dialogue:").containsMatchIn(head) -> ".ass"
                else -> guessedExt
            }

            val subsDir = File(cacheDir, "subs").apply { mkdirs() }
            val prefix = if (subLang.isNotBlank() && subLang != "und") "${lang2(subLang).uppercase()} - " else ""
            val suffix = if (subSource.isNotBlank()) " ($subSource)" else ""
            val stem = "${prefix}${cleanName}${suffix}".take(96).trim().trimEnd('.')
            val outFile = File(subsDir, "$stem$ext")
            outFile.writeBytes(text.toByteArray(StandardCharsets.UTF_8))
            outFile
        } catch (e: Exception) {
            Log.w(TAG, "Subtitle download failed: ${e.message}")
            null
        }
    }

    private fun launchPlayer(
        videoUrl: String,
        playerKey: String,
        title: String,
        referer: String,
        origin: String,
        ua: String,
        subUri: Uri?,
        subDisplayTitle: String
    ) {
        val preferredPkgs = when (playerKey) {
            "mpvkt" -> listOf("live.mehiz.mpvkt")
            "mpvex" -> listOf("app.marlboroadvance.mpvex")
            "mpv" -> listOf("is.xyz.mpv")
            "mx" -> listOf("com.mxtech.videoplayer.pro", "com.mxtech.videoplayer.ad")
            else -> emptyList()
        }

        val resolvedPkg = preferredPkgs.firstOrNull { isPackageInstalled(it) }
            ?: if (playerKey != "any") FALLBACK_PLAYERS.firstOrNull { isPackageInstalled(it) } else null

        val viewIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(Uri.parse(videoUrl), "video/*")
            if (resolvedPkg != null) setPackage(resolvedPkg)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION)

            if (title.isNotBlank()) {
                putExtra("title", title)
            }

            // Exact headers String[] format expected by mpvKt, mpvEx, and MX Player:
            // [0]="User-Agent", [1]=ua, followed by key/value pairs ("Referer", ref, "Origin", ori)
            val hdrs = mutableListOf<String>()
            hdrs.add("User-Agent"); hdrs.add(ua)
            if (referer.isNotBlank()) { hdrs.add("Referer"); hdrs.add(referer) }
            if (origin.isNotBlank()) { hdrs.add("Origin"); hdrs.add(origin) }
            putExtra("headers", hdrs.toTypedArray())

            if (subUri != null) {
                putExtra("subs", arrayOf<Uri>(subUri))
                putExtra("subs.enable", arrayOf<Uri>(subUri))
                if (subDisplayTitle.isNotBlank()) {
                    putExtra("subs.name", arrayOf(subDisplayTitle))
                    putExtra("subs.filename", arrayOf(subDisplayTitle))
                }
                if (subUri.scheme == "content") {
                    clipData = ClipData.newRawUri("subtitle", subUri)
                }
            }
        }

        // Grant read permission for FileProvider content:// subtitle URI
        if (subUri != null && subUri.scheme == "content") {
            if (resolvedPkg != null) {
                try {
                    grantUriPermission(resolvedPkg, subUri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                } catch (_: Exception) {}
            } else {
                val resInfos = queryViewActivities(viewIntent)
                for (ri in resInfos) {
                    try {
                        grantUriPermission(ri.activityInfo.packageName, subUri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    } catch (_: Exception) {}
                }
            }
        }

        try {
            if (resolvedPkg != null) {
                startActivity(viewIntent)
            } else {
                val chooser = Intent.createChooser(viewIntent, "Play video with").apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                startActivity(chooser)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed starting external player", e)
            Toast.makeText(this, "No compatible video player found (install mpvKt, mpvEx, or mpv)", Toast.LENGTH_LONG).show()
        }
    }

    private fun isPackageInstalled(pkg: String): Boolean {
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

    private fun queryViewActivities(intent: Intent) =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.queryIntentActivities(intent, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()))
        } else {
            @Suppress("DEPRECATION")
            packageManager.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY)
        }

    private fun cleanupOldSubs() {
        try {
            val dir = File(cacheDir, "subs")
            if (!dir.exists()) return
            val cutoff = System.currentTimeMillis() - 2L * 24 * 60 * 60 * 1000
            dir.listFiles()?.forEach { f ->
                if (f.isFile && f.lastModified() < cutoff) f.delete()
            }
        } catch (_: Exception) {}
    }

    private fun guessNameFromUrl(url: String): String {
        return try {
            val path = Uri.parse(url).lastPathSegment ?: "Subtitle"
            val cleaned = path.replace(Regex("\\.(srt|vtt|ass|ssa|zip|gz)$", RegexOption.IGNORE_CASE), "")
            if (cleaned.length >= 36 && !cleaned.contains(' ') && !cleaned.contains('.')) "Subtitle" else cleaned
        } catch (_: Exception) {
            "Subtitle"
        }
    }

    private fun sanitizeName(raw: String): String {
        val s = raw
            .replace(Regex("\\.(srt|vtt|ass|ssa|sub|gz|zip)$", RegexOption.IGNORE_CASE), "")
            .replace(Regex("[\\\\/:*?\"<>|\\r\\n\\t\\[\\]]+"), " ")
            .replace(Regex("\\s{2,}"), " ")
            .trim()
            .trim('.')
        return if (s.isBlank()) "Subtitle" else s.take(68)
    }

    private fun lang2(lang3: String): String = when (lang3.lowercase()) {
        "eng", "en" -> "en"
        "ben", "bn" -> "bn"
        "ara", "ar" -> "ar"
        "spa", "es" -> "es"
        "fre", "fra", "fr" -> "fr"
        "ger", "deu", "de" -> "de"
        "por", "pob", "pt" -> "pt"
        "rus", "ru" -> "ru"
        "jpn", "ja" -> "ja"
        "ita", "it" -> "it"
        "hin", "hi" -> "hi"
        "tur", "tr" -> "tr"
        "pol", "pl" -> "pl"
        "kor", "ko" -> "ko"
        "ind", "id" -> "id"
        else -> lang3.take(2)
    }
}
