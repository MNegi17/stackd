import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { isNative, setupNative } from "./native";
import "./style.css";
import "./stackd.css";
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
void setupNative();
if (!isNative() && "serviceWorker" in navigator && !location.port)
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* Offline support is optional. */
    });
  });
