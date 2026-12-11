import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "app.stackd.mobile",
  appName: "stackd",
  webDir: "dist-native",
  server: { androidScheme: "https" },
  android: { backgroundColor: "#0A0A0A" },
};
export default config;
