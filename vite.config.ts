import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const STATIC_NAV_ROUTES = [
  'listings',
  'stays',
  'cabs',
  'girivalam-calendar',
  'ashta-lingam',
  'pournami-pass',
  'contact',
];

function staticRouteHtmlPlugin() {
  return {
    name: 'static-route-html',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;
      const html = fs.readFileSync(indexHtmlPath, 'utf-8');
      for (const route of STATIC_NAV_ROUTES) {
        const routeDir = path.join(distDir, route);
        fs.mkdirSync(routeDir, { recursive: true });
        fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf-8');
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), staticRouteHtmlPlugin()],
  server: {
    port: 3000
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          const normalized = id.replace(/\\/g, '/');
          if (
            normalized.includes('/node_modules/react/') || 
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/react-router/') ||
            normalized.includes('/node_modules/react-router-dom/')
          ) {
            return 'vendor-react';
          }
          if (normalized.includes('/node_modules/firebase/')) {
            return 'vendor-firebase';
          }
        }
      }
    }
  }
});

