package uz.lockeddoors;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/**
 * Ilova ichidagi o'yin https://app.lockeddoors.local/ manzilida ochiladi: bu sayt
 * internetda yo'q, fayllari APK ichidagi assets/ papkasidan beriladi. Internet bo'lsa,
 * offline/online.js undan haqiqiy serverga o'tkazadi.
 */
public class MainActivity extends Activity {
    private static final String HOST = "app.lockeddoors.local";
    private static final String HOME = "https://" + HOST + "/index.html";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF15172B);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Client());
        final FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF15172B);
        root.addView(web);
        // To'liq ekranda klaviatura oynani o'zi kichraytirmaydi, joyni qo'lda bo'shatamiz.
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                int keyboard = in.getSystemWindowInsetBottom();
                v.setPadding(0, 0, 0, keyboard > v.getRootView().getHeight() / 6 ? keyboard : 0);
                return in.consumeSystemWindowInsets();
            }
        });
        setContentView(root);
        goFullscreen();
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    /** Holat va navigatsiya satrlari yashirinadi, chetdan surilsa vaqtincha ko'rinadi. */
    private void goFullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) goFullscreen();
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            if (!HOST.equals(req.getUrl().getHost())) return null;
            String path = req.getUrl().getPath();
            if (path == null || path.length() < 2) path = "/index.html";
            try {
                return new WebResourceResponse(mime(path), "utf-8", getAssets().open(path.substring(1), AssetManager.ACCESS_STREAMING));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
        }

        /** Yangi APK havolasi telefon brauzerida ochiladi: yuklash va o'rnatishni o'sha bajaradi. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            if (!url.startsWith("https://github.com/")) return false;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (ActivityNotFoundException e) { /* brauzer yo'q */ }
            return true;
        }

        /** Server topilmasa, texnik xato sahifasi o'rniga telefondagi o'yinga qaytamiz. */
        @Override
        public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError error) {
            if (!req.isForMainFrame() || HOST.equals(req.getUrl().getHost())) return;
            view.loadUrl(HOME + ("https".equals(req.getUrl().getScheme()) ? "?xato=internet" : "?xato=server"));
        }
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/json";
    }

    @Override
    public void onBackPressed() {
        String url = web.getUrl();
        // Wi-Fi dagi kompyuterdan (http) asosiy o'yinga qaytamiz, boshqa hollarda ilova yig'iladi.
        if (url != null && url.startsWith("http://")) web.loadUrl(HOME);
        else moveTaskToBack(true);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
