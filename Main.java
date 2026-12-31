package in.linuxprep.study;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
public class Main extends Activity {
 WebView web;
 android.speech.tts.TextToSpeech voice;
 boolean ready;
 public final class LocalActions {
  @JavascriptInterface public void dictate(String lang){
   runOnUiThread(()->{
    android.content.Intent request=new android.content.Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    request.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    request.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"hi-IN".equals(lang)?"hi-IN":"en-IN");
    request.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
    try{startActivityForResult(request,60);}
    catch(android.content.ActivityNotFoundException|SecurityException e){web.evaluateJavascript("speechResult('')",null);}
   });
  }
  @JavascriptInterface public void tick(){runOnUiThread(()->web.performHapticFeedback(android.view.HapticFeedbackConstants.KEYBOARD_TAP));}
  private void launch(android.content.Intent action){
    runOnUiThread(()->{try{startActivity(action);}catch(android.content.ActivityNotFoundException e){android.widget.Toast.makeText(Main.this,"No compatible app installed",android.widget.Toast.LENGTH_SHORT).show();}});
  }
  @JavascriptInterface public void updates(){
   launch(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/AKASH991833/linux-app/tree/main/downloads")));
  }
  @JavascriptInterface public void remind(){
   long start=System.currentTimeMillis()+86400000L;
   launch(new android.content.Intent(android.content.Intent.ACTION_INSERT).setData(android.provider.CalendarContract.Events.CONTENT_URI)
     .putExtra(android.provider.CalendarContract.Events.TITLE,"Linux Prep practice")
     .putExtra(android.provider.CalendarContract.EXTRA_EVENT_BEGIN_TIME,start)
     .putExtra(android.provider.CalendarContract.EXTRA_EVENT_END_TIME,start+1200000L)
     .putExtra(android.provider.CalendarContract.Events.RRULE,"FREQ=DAILY;COUNT=30"));
  }
  @JavascriptInterface public void copyText(String value){
   runOnUiThread(()->((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("Linux Prep",value)));
  }
  @JavascriptInterface public void printPage(){
   runOnUiThread(()->((android.print.PrintManager)getSystemService(PRINT_SERVICE)).print("Linux Prep notes",web.createPrintDocumentAdapter("Linux Prep notes"),null));
  }
  @JavascriptInterface public void speak(String value){
   runOnUiThread(()->{
    if(ready)voice.speak(value,android.speech.tts.TextToSpeech.QUEUE_FLUSH,null,"lesson");
    else android.widget.Toast.makeText(Main.this,"Speech engine unavailable",android.widget.Toast.LENGTH_SHORT).show();
   });
  }
 }
 protected void onActivityResult(int code,int result,android.content.Intent data){
  super.onActivityResult(code,result,data);
  if(code!=60)return;
  java.util.ArrayList<String> rows=result==RESULT_OK&&data!=null?data.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS):null;
  String text=rows==null||rows.isEmpty()?"":rows.get(0);
  web.evaluateJavascript("speechResult("+org.json.JSONObject.quote(text)+")",null);
 }
 protected void onDestroy(){ if(voice!=null)voice.shutdown();super.onDestroy(); }

 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  web.setWebChromeClient(new WebChromeClient());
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
  voice=new android.speech.tts.TextToSpeech(this,status->ready=status==android.speech.tts.TextToSpeech.SUCCESS);
  web.addJavascriptInterface(new LocalActions(),"NativePrep");
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){web.evaluateJavascript("typeof back==='function'&&back()",s->{if(!"true".equals(s))finish();});}
}
