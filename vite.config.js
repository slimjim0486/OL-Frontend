import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  build: {
    // Target modern browsers for smaller output
    target: 'es2020',

    // Increase chunk size warning limit (default 500KB)
    chunkSizeWarningLimit: 1000,

    // Enable source maps for production debugging (optional, remove for smaller builds)
    sourcemap: false,

    // Use default esbuild minification
    minify: 'esbuild',

    // Externalize native-only Capacitor plugins that aren't available in web builds
    rollupOptions: {
      external: [
        '@codetrix-studio/capacitor-google-auth',
      ],
    },
  },

  // Optimize dependency pre-bundling
  optimizeDeps: {
    // Include deps that need pre-bundling
    include: ['react', 'react-dom', 'react-router-dom'],
    // Exclude large deps that are lazy-loaded
    exclude: ['pdfjs-dist'],
  },
})
