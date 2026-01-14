import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  build: {
    // Target modern browsers for smaller output
    target: 'es2020',

    // Increase chunk size warning limit (default 500KB)
    chunkSizeWarningLimit: 600,

    // Enable source maps for production debugging (optional, remove for smaller builds)
    sourcemap: false,

    // Rollup options for chunk splitting
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: (id) => {
          // Node modules splitting
          if (id.includes('node_modules')) {
            // React core - loaded on every page
            if (id.includes('react-dom') || id.includes('react/')) {
              return 'react-vendor';
            }

            // Router - loaded on every page
            if (id.includes('react-router')) {
              return 'react-vendor';
            }

            // Firebase - large, separate chunk
            if (id.includes('firebase')) {
              return 'firebase';
            }

            // Stripe - only needed for billing pages
            if (id.includes('@stripe')) {
              return 'stripe';
            }

            // PDF libraries - only needed for content upload
            if (id.includes('pdfjs-dist') || id.includes('react-pdf')) {
              return 'pdf';
            }

            // Charts - only needed for admin/analytics
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'charts';
            }

            // Animation library
            if (id.includes('framer-motion')) {
              return 'animation';
            }

            // Google AI SDK - only for AI features
            if (id.includes('@google/generative-ai')) {
              return 'ai-sdk';
            }

            // i18n - needed early but can be separate
            if (id.includes('i18next')) {
              return 'i18n';
            }

            // Capacitor - mobile only
            if (id.includes('@capacitor')) {
              return 'capacitor';
            }

            // Date utilities
            if (id.includes('date-fns')) {
              return 'date-utils';
            }

            // UI utilities (small, bundle together)
            if (
              id.includes('lucide-react') ||
              id.includes('clsx') ||
              id.includes('tailwind-merge') ||
              id.includes('@floating-ui')
            ) {
              return 'ui-utils';
            }

            // Other vendor code
            return 'vendor';
          }
        },

        // Optimize chunk file names for caching
        chunkFileNames: (chunkInfo) => {
          // Use content hash for better caching
          return `assets/[name]-[hash].js`;
        },
      },
    },

    // Minification options
    minify: 'terser',
    terserOptions: {
      compress: {
        // Remove console.log in production
        drop_console: true,
        drop_debugger: true,
        // Optimize boolean expressions
        booleans_as_integers: false,
      },
      mangle: {
        // Preserve function names for better error tracking
        keep_fnames: false,
      },
      format: {
        // Remove comments
        comments: false,
      },
    },
  },

  // Optimize dependency pre-bundling
  optimizeDeps: {
    // Include deps that need pre-bundling
    include: ['react', 'react-dom', 'react-router-dom', 'framer-motion'],
    // Exclude large deps that are lazy-loaded
    exclude: ['pdfjs-dist'],
  },
})
