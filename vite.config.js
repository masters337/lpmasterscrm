import { defineConfig } from 'vite';
import compression from 'vite-plugin-compression';

export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Minificação agressiva
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 2,
      },
    },
    cssMinify: true,
    // Inline assets pequenos (< 8KB) como base64
    assetsInlineLimit: 8192,
    // Rollup options
    rollupOptions: {
      output: {
        // Nomes com hash para cache busting
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },
  },
  plugins: [
    // Gzip compression
    compression({
      algorithm: 'gzip',
      threshold: 1024, // Só comprime > 1KB
      ext: '.gz',
    }),
    // Brotli compression (melhor que gzip, suportado por browsers modernos)
    compression({
      algorithm: 'brotliCompress',
      threshold: 1024,
      ext: '.br',
    }),
  ],
  server: {
    port: 3000,
    open: true,
  },
});
