import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const BASE = "/yellow-sheets/";

// dev/preview: "/" dan "/yellow-sheets" (tanpa slash) diarahkan ke "/yellow-sheets/"
const redirectToBase = () => {
  const middleware = (req, res, next) => {
    if (req.url === "/" || req.url === BASE.slice(0, -1)) {
      res.writeHead(302, { Location: BASE });
      return res.end();
    }
    next();
  };
  return {
    name: "redirect-to-base",
    // dipasang paling depan, sebelum middleware base bawaan Vite (yang membalas 404)
    configureServer: (server) => void server.middlewares.stack.unshift({ route: "", handle: middleware }),
    configurePreviewServer: (server) => void server.middlewares.stack.unshift({ route: "", handle: middleware }),
  };
};

// https://vite.dev/config/
export default defineConfig({
  // aplikasi diakses di /yellow-sheets (contoh: http://localhost:5173/yellow-sheets/)
  base: BASE,
  plugins: [redirectToBase(), react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
