package it.dodicisoli.gioco;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/** Il gioco in una finestra a schermo intero: tutti i file stanno dentro l'app, nessuna richiesta esce dal telefono. */
public class Gioco extends Activity {
  /** Dominio riservato da Google ai contenuti interni alle app: dà al gioco un'origine sicura e stabile, quindi salvataggi persistenti. */
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final Map<String, String> TIPI = new HashMap<String, String>();
  static {
    String[] t = { "html", "text/html", "js", "text/javascript", "css", "text/css", "png", "image/png", "woff2", "font/woff2", "webmanifest", "application/manifest+json" };
    for (int i = 0; i < t.length; i += 2) TIPI.put(t[i], t[i + 1]);
  }
  private WebView web;

  @Override protected void onCreate(Bundle stato) {
    super.onCreate(stato);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) try { // usa anche lo spazio ai lati della fotocamera
      WindowManager.LayoutParams p = getWindow().getAttributes();
      WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1);
      getWindow().setAttributes(p);
    } catch (Exception e) { /* resta il bordo nero */ }
    apri();
  }

  private void apri() {
    web = new WebView(this);
    web.setBackgroundColor(0xff160d22);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setHapticFeedbackEnabled(false);
    web.setLongClickable(false);
    web.setOnLongClickListener(new View.OnLongClickListener() { @Override public boolean onLongClick(View v) { return true; } });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setSupportZoom(false);
    s.setTextZoom(100);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return leggi(r); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("https://" + HOST + "/"); }
      // Se il sistema chiude il motore per mancanza di memoria si riparte dall'ultimo salvataggio invece di chiudere l'app.
      public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { v.destroy(); apri(); return true; }
    });
    setContentView(web);
    web.loadUrl(HOME);
  }

  private WebResourceResponse leggi(WebResourceRequest r) {
    String via = r.getUrl().getPath();
    if (HOST.equals(r.getUrl().getHost()) && via != null) try {
      String nome = via.length() < 2 ? "index.html" : via.substring(1), tipo = TIPI.get(nome.substring(nome.lastIndexOf('.') + 1));
      return new WebResourceResponse(tipo == null ? "application/octet-stream" : tipo, tipo != null && (tipo.startsWith("text") || tipo.startsWith("application")) ? "utf-8" : null, getAssets().open("gioco/" + nome));
    } catch (IOException e) { /* risposta 404 qui sotto */ }
    return new WebResourceResponse("text/plain", "utf-8", 404, "Non trovato", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
  }

  /** Indietro: lo decide il gioco (pausa, schermata precedente); dal menu principale l'app va in secondo piano. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("!!(window.__indietro&&window.__indietro())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
    });
  }
  @Override public void onWindowFocusChanged(boolean ho) {
    super.onWindowFocusChanged(ho);
    if (ho) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
