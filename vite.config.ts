import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "private-static-pwa",
      generateBundle(_, bundle) {
        const assets = [
          "/",
          "/index.html",
          "/icon.svg",
          "/icon-192.png",
          "/icon-512.png",
          "/manifest.webmanifest",
          "/favicon.svg",
          "/favicon.ico",
          "/apple-touch-icon.png",
          "/fonts/bricolage-grotesque.ttf",
          "/brand/stackd-lockup-on-dark.svg",
          "/brand/stackd-lockup-on-light.svg",
          ...Object.keys(bundle).map((p) => "/" + p),
        ];
        const version = "stackd-" + Date.now();
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `const CACHE=${JSON.stringify(version)}; const ASSETS=${JSON.stringify(assets)}; self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));}); self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('spendrova-')||k.startsWith('spendtrack-')||k.startsWith('stackd-'))&&k!==CACHE).map(k=>caches.delete(k)))));}); self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==self.location.origin)return;if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('/index.html')));return;}if(ASSETS.includes(u.pathname))event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));});`,
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ["recharts"],
          icons: ["lucide-react"],
          backend: ["@supabase/supabase-js"],
        },
      },
    },
  },
});
