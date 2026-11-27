// Plugins
import Vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import Unfonts from "unplugin-fonts/vite";
import Components from "unplugin-vue-components/vite";

// Utilities
import { defineConfig, loadEnv } from "vite";
import { fileURLToPath, URL } from "node:url";

import RekaUiResolver from "reka-ui/resolver";

export default ({ mode }: { mode: string }) => {
  process.env = Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return defineConfig({
    plugins: [
      Vue(),
      tailwindcss(),
      VitePWA({
        registerType: "autoUpdate",
        injectRegister: "auto",
        workbox: {
          cleanupOutdatedCaches: true,
          globPatterns: ["**/*.{js,css,html,ico,png,svg,json,vue,txt,woff2}"],
        },
        manifest: {
          short_name: "Encadrement",
          name: "Encadrement - Sélection",
          theme_color: "#fdcd56",
          background_color: "#fdcd56",
          scope: "./",
          start_url: "./",
          orientation: "portrait",
          display: "standalone",
        },
      }),
      Unfonts({
        custom: {
          families: [
            {
              name: "Garnett",
              local: "Garnett",
              src: "./src/assets/fonts/*.ttf",
              transform(font) {
                if (font.basename === "Garnett-Bold") {
                  font.weight = 700;
                }

                // return null to skip the font
                return font;
              },
            },
          ],
          display: "auto",
          preload: true,
          prefetch: false,
          injectTo: "head-prepend",
        },
      }),
      Components({
        dts: true,
        resolvers: [RekaUiResolver()],
      }),
    ],
    define: { "process.env": {} },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
      extensions: [".js", ".json", ".jsx", ".mjs", ".ts", ".tsx", ".vue"],
    },
    server: {
      host: true,
    },
  });
};
