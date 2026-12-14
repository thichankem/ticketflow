import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename).replace(/\\/g, '/');

function injectSupabasePreconnect() {
  let supabaseOrigin = '';
  return {
    name: 'inject-supabase-preconnect',
    configResolved(config) {
      const rootDir = path.resolve(__dirname, '..');
      const rootEnv = loadEnv(config.mode, rootDir, 'VITE_');
      const appEnv = loadEnv(config.mode, __dirname, 'VITE_');
      const rawUrl = process.env.VITE_SUPABASE_URL || appEnv.VITE_SUPABASE_URL || rootEnv.VITE_SUPABASE_URL || '';
      if (rawUrl) {
        try {
          supabaseOrigin = new URL(rawUrl).origin;
        } catch {
          supabaseOrigin = '';
        }
      }
    },
    transformIndexHtml(html) {
      if (!supabaseOrigin) return html;
      const tags = [
        `    <link rel="dns-prefetch" href="${supabaseOrigin}" />`,
        `    <link rel="preconnect" href="${supabaseOrigin}" />`,
      ].join('\n');
      return html.replace('</head>', `${tags}\n  </head>`);
    },
  };
}

export default defineConfig({
  root: __dirname,
  plugins: [
    injectSupabasePreconnect(),
    {
      name: 'sync-chunk-versions',
      enforce: 'post',
      transform(code, id) {
        if (id.includes('.vite/deps')) {
          let hash = 'unified';
          try {
            const metaPath = path.resolve(__dirname, 'node_modules/.vite/deps/_metadata.json');
            if (fs.existsSync(metaPath)) {
              const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
              hash = meta.browserHash || 'unified';
            }
          } catch {}

          const regex = /((\bfrom\b|\bimport\b)\s+["'][^"']*?\/chunk-[^"']+?\.js)(?:(?:\?v=[a-zA-Z0-9_-]+)?)(["'])/g;
          const transformed = code.replace(regex, (m, p1, p2, p3) => p1 + '?v=' + hash + p3);
          return { code: transformed, map: null };
        }
      },
    },
    react(),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router-dom',
      '@supabase/supabase-js',
      'dompurify',
      'qrcode',
    ],
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        credentials: true,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        credentials: true,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist').replace(/\\/g, '/'),
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-xlsx': ['xlsx'],
          'vendor-utils': ['dompurify', 'qrcode'],
        },
      },
    },
  },
});
