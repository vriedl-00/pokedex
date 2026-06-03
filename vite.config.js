import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/pokedex/',
  server: {
    watch: {
      usePolling: true,
      interval: 100,
    },
  },
})
