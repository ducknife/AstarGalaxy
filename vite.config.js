import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Dev proxy: frontend gọi /api/* same-origin → proxy sang API Gateway,
    // tránh CORS hoàn toàn khi chạy local. Production (Vercel) dùng
    // VITE_API_BASE_URL tuyệt đối nên không qua proxy này.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
