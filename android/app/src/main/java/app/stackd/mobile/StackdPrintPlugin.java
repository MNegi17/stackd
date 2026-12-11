package app.stackd.mobile;
import android.content.Context;
import android.print.PrintManager;
import android.print.PrintAttributes;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name="StackdPrint")
public class StackdPrintPlugin extends Plugin {
    @PluginMethod public void print(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager manager=(PrintManager)getActivity().getSystemService(Context.PRINT_SERVICE);
                manager.print("stackd report",getBridge().getWebView().createPrintDocumentAdapter("stackd report"),new PrintAttributes.Builder().build());
                call.resolve();
            } catch(Exception e) {call.reject("Could not open Android printing",e);}
        });
    }
}
