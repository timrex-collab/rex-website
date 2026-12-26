import { defineConfig, type Plugin } from "vite";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import express from "express";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

// Keep the fallback frames and video profiles together in Git. Publish only
// the individual media files so the CDN can serve byte ranges. UHD is a
// separate static file under client/public/dach and never part of the archive.
function dachmedien(): Plugin {
  function extract(directory: string) {
    mkdirSync(directory, { recursive: true });
    // dachreise: Startseite, dachfenster: Unterordner fenster/ für /dachfenster-bochum,
    // rollladen: Unterordner rollladen/ für /velux-dachfenster-rolllaeden-bochum
    for (const name of ["dachreise", "dachfenster", "rollladen"]) {
      const archive = path.resolve(import.meta.dirname, `media/${name}.tar`);
      execFileSync("tar", ["-xf", archive, "-C", directory]);
    }
  }

  return {
    name: "rex-dachmedien",
    configureServer(server) {
      const cache = path.resolve(server.config.cacheDir, "dach");
      extract(cache);
      server.middlewares.use("/dach", express().use(express.static(cache)));
    },
    writeBundle({ dir }) {
      if (dir) extract(path.join(dir, "dach"));
    },
  };
}

export default defineConfig({
  define: {
    __BUILD_DATE__: JSON.stringify(
      new Date().toLocaleDateString("de-DE", { month: "long", year: "numeric" })
    ),
  },
  plugins: [
    react(),
    dachmedien(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer(),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
