package app.stackd.mobile;
import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
@CapacitorPlugin(name="StackdSession")
public class StackdSessionPlugin extends Plugin {
 private static final String ALIAS="stackd-session-v1";
 private SharedPreferences prefs(){return getContext().getSharedPreferences("stackd-secure-session",Context.MODE_PRIVATE);}
 private synchronized SecretKey key() throws Exception {
  KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);
  if(!store.containsAlias(ALIAS)){
   KeyGenerator generator=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
   generator.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());generator.generateKey();
  }
  return (SecretKey)store.getKey(ALIAS,null);
 }
 @PluginMethod public void get(PluginCall call){
  String name=call.getString("key");if(name==null){call.reject("Missing session key");return;}
  try{String saved=prefs().getString(name,null);JSObject result=new JSObject();
   if(saved==null){result.put("value",org.json.JSONObject.NULL);}else{
    String[] pieces=saved.split(":",2);Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(pieces[0],Base64.NO_WRAP)));
    result.put("value",new String(cipher.doFinal(Base64.decode(pieces[1],Base64.NO_WRAP)),StandardCharsets.UTF_8));
   }call.resolve(result);
  }catch(Exception e){prefs().edit().remove(name).commit();JSObject result=new JSObject();result.put("value",org.json.JSONObject.NULL);call.resolve(result);}
 }
 @PluginMethod public void set(PluginCall call){
  String name=call.getString("key"),value=call.getString("value");if(name==null||value==null){call.reject("Missing session value");return;}
  try{Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.ENCRYPT_MODE,key());String encrypted=Base64.encodeToString(cipher.getIV(),Base64.NO_WRAP)+":"+Base64.encodeToString(cipher.doFinal(value.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP);if(!prefs().edit().putString(name,encrypted).commit())throw new Exception("Session write failed");call.resolve();}catch(Exception e){call.reject("Could not securely save sign-in",e);}
 }
 @PluginMethod public void remove(PluginCall call){String name=call.getString("key");if(name==null){call.reject("Missing session key");return;}if(prefs().edit().remove(name).commit())call.resolve();else call.reject("Could not clear sign-in");}
}
