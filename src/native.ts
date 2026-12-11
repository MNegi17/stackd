import { Capacitor, registerPlugin } from "@capacitor/core";
export const isNative = () => Capacitor.isNativePlatform();
export const authRedirect = () =>
  isNative()
    ? "https://spendrova-personal-finance-manan.purpleunited-9461.chatgpt.site"
    : location.origin;
export async function shareNativeFile(blob: Blob, name: string) {
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([
    import("@capacitor/filesystem"),
    import("@capacitor/share"),
  ]);
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const file = await Filesystem.writeFile({
    path: `stackd-exports/${Date.now()}-${name}`,
    data,
    directory: Directory.Cache,
    recursive: true,
  });
  await Share.share({
    title: name,
    files: [file.uri],
    dialogTitle: "Save or share your stackd export",
  });
}
const NativePrint = registerPlugin<{ print: () => Promise<void> }>(
  "StackdPrint",
);
export async function printReport() {
  if (isNative()) await NativePrint.print();
  else window.print();
}
export async function setupNative() {
  if (!isNative()) return;
  document.documentElement.classList.add("native-app");
  const { Filesystem, Directory } = await import("@capacitor/filesystem");
  await Filesystem.rmdir({
    path: "stackd-exports",
    directory: Directory.Cache,
    recursive: true,
  }).catch(() => {});
  const { App } = await import("@capacitor/app");
  const { supabase } = await import('./data');
  supabase?.auth.startAutoRefresh();
  await App.addListener('appStateChange', ({ isActive }) => {
    if (isActive) { supabase?.auth.startAutoRefresh(); window.dispatchEvent(new Event('stackd:resume')); }
    else supabase?.auth.stopAutoRefresh();
  });
  await App.addListener("backButton", ({ canGoBack }) => {
    const dialog = document.querySelector<HTMLDialogElement>("dialog[open]");
    if (dialog) {
      dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
      return;
    }
    if (canGoBack) window.history.back();
    else App.minimizeApp();
  });
}
