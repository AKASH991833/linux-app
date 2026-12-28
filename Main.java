package in.linuxprep.study;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
public class Main extends Activity {
 WebView web;
 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowContentAccess(false);
  settings.setAllowFileAccess(false);
  settings.setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
    public boolean shouldOverrideUrlLoading(WebView view,String url){return true;}
  });
  if(android.os.Build.VERSION.SDK_INT>=35){
   web.setOnApplyWindowInsetsListener((v,w)->{
    android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
    v.setPadding(i.left,i.top,i.right,i.bottom);return w;
   });
  }
  setContentView(web);
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){web.evaluateJavascript("typeof back==='function'&&back()",s->{if(!"true".equals(s))finish();});}
}
