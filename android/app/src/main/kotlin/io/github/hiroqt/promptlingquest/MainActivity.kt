package io.github.hiroqt.promptlingquest

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.RoundedCorner
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.WindowManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

/** Shows the web game full screen. The game's files are inside the app, under assets/www. */
class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private var safeLeft = 0
    private var safeRight = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        useFastestRefreshRate()

        web = createWebView()
        val frame = FrameLayout(this).apply {
            setBackgroundColor(getColor(R.color.ink))
            addView(web, MATCH_PARENT, MATCH_PARENT)
        }
        setContentView(frame)
        followInsets(frame)
        hideSystemBars()

        onBackPressedDispatcher.addCallback(this) {
            // The page goes back one step, or answers false when there is nowhere left to go.
            web.evaluateJavascript("window.NativeApp?.back()") { if (it != "true") moveTaskToBack(true) }
        }
        web.loadUrl("$ORIGIN/www/index.html")
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
    }

    override fun onPause() {
        web.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        web.destroy()
        super.onDestroy()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    @SuppressLint("SetJavaScriptEnabled") // Only the game's own files run here.
    private fun createWebView() = WebView(this).apply {
        setBackgroundColor(getColor(R.color.ink))
        isVerticalScrollBarEnabled = false
        isHorizontalScrollBarEnabled = false
        settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true // the save lives in localStorage
            allowFileAccess = false
            allowContentAccess = false
            useWideViewPort = true // lets bridge.js choose the page size
            textZoom = 100 // the layout is in fixed pixels, so a larger system font would break it
        }
        webViewClient = GameClient()
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            val bridge = assets.open("native/bridge.js").bufferedReader().use { it.readText() }
            WebViewCompat.addDocumentStartJavaScript(this, bridge, setOf(ORIGIN))
        }
    }

    /** The game is drawn edge to edge. Its buttons stay clear of the camera and the round corners, and the page makes room for the keyboard. */
    private fun followInsets(frame: FrameLayout) {
        ViewCompat.setOnApplyWindowInsetsListener(frame) { view, insets ->
            view.setPadding(0, 0, 0, insets.getInsets(WindowInsetsCompat.Type.ime()).bottom)
            val cutout = insets.getInsets(WindowInsetsCompat.Type.displayCutout())
            safeLeft = maxOf(cutout.left, cornerInset(insets, left = true))
            safeRight = maxOf(cutout.right, cornerInset(insets, left = false))
            sendSafeArea()
            WindowInsetsCompat.CONSUMED
        }
    }

    /** How far a square corner has to move sideways to stay inside the screen's round one. */
    private fun cornerInset(insets: WindowInsetsCompat, left: Boolean): Int {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return 0
        val positions = if (left) {
            listOf(RoundedCorner.POSITION_TOP_LEFT, RoundedCorner.POSITION_BOTTOM_LEFT)
        } else {
            listOf(RoundedCorner.POSITION_TOP_RIGHT, RoundedCorner.POSITION_BOTTOM_RIGHT)
        }
        val radius = positions.maxOf { insets.toWindowInsets()?.getRoundedCorner(it)?.radius ?: 0 }
        return (radius * 0.3f).toInt()
    }

    private fun sendSafeArea() {
        val width = web.width.toFloat()
        if (width == 0f) return // not laid out yet; onPageFinished sends it again
        web.evaluateJavascript("window.NativeApp?.safeArea(${safeLeft / width}, ${safeRight / width})", null)
    }

    /** Asks for the screen's highest refresh rate at the current resolution, such as 90 or 120 Hz. */
    @Suppress("DEPRECATION") // defaultDisplay: Activity.display needs API 30
    private fun useFastestRefreshRate() {
        val now = windowManager.defaultDisplay.mode
        val best = windowManager.defaultDisplay.supportedModes
            .filter { it.physicalWidth == now.physicalWidth && it.physicalHeight == now.physicalHeight }
            .maxByOrNull { it.refreshRate } ?: return
        window.attributes = window.attributes.apply { preferredDisplayModeId = best.modeId }
    }

    private fun hideSystemBars() {
        WindowInsetsControllerCompat(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }

    private inner class GameClient : WebViewClient() {
        private val loader = WebViewAssetLoader.Builder()
            .setDomain(DOMAIN)
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this@MainActivity))
            .build()

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
            if (request.url.host == "fonts.googleapis.com") {
                // The fonts are in the app too, so they also work offline.
                WebResourceResponse("text/css", "utf-8", assets.open("native/fonts.css"))
            } else {
                loader.shouldInterceptRequest(request.url)
            }

        override fun onPageFinished(view: WebView, url: String) = sendSafeArea()

        // Android can stop the page's process to free memory. Start again from the last save instead of crashing.
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            recreate()
            return true
        }
    }

    private companion object {
        // Saves are tied to this address: changing it would lose every player's progress.
        // It must not be localhost, because js/net-config.js then looks for a local test server.
        const val DOMAIN = WebViewAssetLoader.DEFAULT_DOMAIN
        const val ORIGIN = "https://$DOMAIN"
    }
}
