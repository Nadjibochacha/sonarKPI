import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      "/sonar-api": {
        target: "http://localhost:9001",
        changeOrigin: true,
        secure: false,
        router: (req) => req.headers["x-sonar-target"] || "http://localhost:9001",
        rewrite: (path) => path.replace(/^\/sonar-api/, "/api"),
      },
    },
  }
})
