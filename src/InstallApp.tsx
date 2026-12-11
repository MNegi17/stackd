import { useEffect, useState } from "react";
import { Download, Check } from "lucide-react";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
export default function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null),
    [installed, setInstalled] = useState(false),
    [help, setHelp] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState("");
  useEffect(() => {
    const standalone = window.matchMedia?.("(display-mode: standalone)");
    setInstalled(
      !!standalone?.matches ||
        !!(navigator as Navigator & { standalone?: boolean }).standalone,
    );
    const ready = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
      setStatus("stackd is installed. Find it on your home screen.");
    };
    const changed = () => setInstalled(!!standalone?.matches);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    standalone?.addEventListener("change", changed);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
      standalone?.removeEventListener("change", changed);
    };
  }, []);
  const install = async () => {
    if (!prompt) {
      setHelp(true);
      return;
    }
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setStatus(
        choice.outcome === "accepted"
          ? "Installation requested. Follow your browser to finish."
          : "No rush. You can install from your browser menu later.",
      );
      setHelp(choice.outcome === "dismissed");
    } catch {
      setHelp(true);
      setStatus("Use your browser menu to add stackd.");
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  };
  return (
    <section
      id="download-app"
      className="sk-install sk-section"
      aria-labelledby="install-title"
    >
      <img src="/icon-192.png" alt="stackd app icon" width="76" height="76" />
      <div>
        <span className="sk-eyebrow">YOUR STACK. TO GO.</span>
        <h2 id="install-title">stackd, on your phone.</h2>
        <p>Android preview · v0.2</p>
      </div>
      <a
        className="sk-cta sk-apk-download"
        href="/downloads/stackd-v0.2.apk"
        download="stackd-v0.2.apk"
      >
        <Download size={19} />
        Download APK · v0.2
      </a>
      <div className="sk-install-guide">
        <small>
          Android 6+. Test build. Internet needed to sign in and save.
        </small>
        <details>
          <summary>How to install the APK</summary>
          <p>
            Download, open the file, and allow installation from your browser if
            Android asks. Open stackd from your app drawer. The app runs without
            your PC.
          </p>
          <p>
            Use your stackd account to keep test records. Demo data resets. This
            preview is signed for testing and has not been tested on a physical
            phone.
          </p>
        </details>
        <button
          className="sk-web-install"
          onClick={install}
          disabled={busy || installed}
        >
          {installed ? <Check size={19} /> : <Download size={19} />}
          {installed
            ? "App installed"
            : busy
              ? "Opening…"
              : "Install web app instead"}
        </button>
        {status && <p role="status">{status}</p>}
        <details open={help} onToggle={(e) => setHelp(e.currentTarget.open)}>
          <summary>iPhone & Android install steps</summary>
          <div className="sk-install-steps">
            <div>
              <strong>iPhone · Safari</strong>
              <p>
                Open this page in Safari. Share → Add to Home Screen → Add. Keep
                “Open as Web App” on if shown.
              </p>
              <a
                href="https://support.apple.com/en-lamr/guide/iphone/iphea86e5236/ios"
                target="_blank"
                rel="noreferrer"
              >
                Apple’s guide
              </a>
            </div>
            <div>
              <strong>Android · Chrome</strong>
              <p>
                Open this page in Chrome. Tap ⋮ → Add to home screen → Install.
                Menu wording may vary.
              </p>
              <a
                href="https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid"
                target="_blank"
                rel="noreferrer"
              >
                Chrome’s guide
              </a>
            </div>
          </div>
          <p className="sk-install-note">
            Open the hosted link in your phone’s browser, outside the chat
            preview. This private preview may ask you to sign in with the
            owner’s ChatGPT account first. Use your stackd account to save test
            data; the demo resets on refresh.
          </p>
        </details>
      </div>
    </section>
  );
}
