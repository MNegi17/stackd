package app.stackd.mobile;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(StackdPrintPlugin.class);
        registerPlugin(StackdSessionPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
