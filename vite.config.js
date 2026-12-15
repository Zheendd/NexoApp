import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  console.info(
    `[NexoApp] Supabase build variables: URL=${Boolean(env.VITE_SUPABASE_URL)}, ANON_KEY=${Boolean(env.VITE_SUPABASE_ANON_KEY)}`,
  )

  return {
    plugins: [react(), tailwindcss()],
  }
})