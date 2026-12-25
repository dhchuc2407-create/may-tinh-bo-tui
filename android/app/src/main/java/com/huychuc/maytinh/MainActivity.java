package com.huychuc.maytinh;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Hiện máy tính trong WebView. Mọi tệp lấy từ assets, ứng dụng không xin quyền Internet. */
public class MainActivity extends Activity {
    // Miền ảo để trang chạy trong ngữ cảnh https (localStorage, clipboard)
    private static final String HOST = "appassets.maytinh.invalid";
    private WebView web;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16, 20, 31));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new Assets());
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.appBack&&appBack())", closed -> {
            if (!"true".equals(closed)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private final class Assets extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (HOST.equals(uri.getHost()) && path != null && path.length() > 1) {
                try {
                    String mime = mime(path);
                    return new WebResourceResponse(mime, mime.startsWith("font/") ? null : "utf-8", getAssets().open(path.substring(1)));
                } catch (IOException ignored) {
                    // rơi xuống 404 bên dưới
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !HOST.equals(request.getUrl().getHost());
        }

        /** Hệ thống dừng tiến trình hiển thị (thường do thiếu bộ nhớ): mở lại màn hình thay vì đóng ứng dụng. */
        @TargetApi(26)
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (detail.didCrash()) return false;
            recreate();
            return true;
        }

        private String mime(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".js")) return "text/javascript";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".woff2")) return "font/woff2";
            if (path.endsWith(".svg")) return "image/svg+xml";
            return "text/plain";
        }
    }

    private final class Bridge {
        /** Tô thanh trạng thái và thanh điều hướng theo màu máy đang chọn. */
        @JavascriptInterface
        public void setBars(String hex, boolean light) {
            runOnUiThread(() -> {
                int color;
                try {
                    color = Color.parseColor(hex.length() == 4 ? hex.replaceAll("([0-9a-fA-F])", "$1$1") : hex);
                } catch (IllegalArgumentException e) {
                    return;
                }
                Window w = getWindow();
                w.setStatusBarColor(color);
                w.setNavigationBarColor(color);
                web.setBackgroundColor(color);
                int flags = 0;
                if (light) {
                    flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (android.os.Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                }
                w.getDecorView().setSystemUiVisibility(flags);
            });
        }
    }
}
