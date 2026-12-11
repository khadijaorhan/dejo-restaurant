import { defineConfig } from "vite";

/* نفس الملف بيخدم كل المطاعم: اللينك /r/<slug> بيوصل لنفس index.html،
   والملفات (css/js/images) بترجع لمكانها الأصلي. على Vercel نفس الشغل
   موجود في vercel.json، وده بس عشان يشتغل محليًا بالظبط زيه. */
function tenantRewrite() {
  const handle = (req) => {
    const url = req.url || "/";
    if (/^\/r\/[a-z0-9_-]+\/?$/i.test(url)) {
      req.url = "/index.html";
    } else {
      req.url = url.replace(/^\/r\/[a-z0-9_-]+\//i, "/");
    }
  };
  return {
    name: "dejo-tenant-rewrite",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => { handle(req); next(); });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => { handle(req); next(); });
    }
  };
}

// relative base so the built site works from any folder or static host
export default defineConfig({
  base: "./",
  plugins: [tenantRewrite()],
  server: { port: 5173, open: false },
  preview: { port: 4173, open: false },
  build: { outDir: "dist", assetsDir: "assets" }
});
