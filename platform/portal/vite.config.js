import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // the EduVision system UI lives in ../shared-ui and is shared with the other apps
  server: { fs: { allow: ['..'] } },
})
