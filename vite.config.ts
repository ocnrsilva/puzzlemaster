
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// fix: Define __dirname for ESM environments to ensure path resolution works correctly
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    
    return {
      base: '/', 
      server: {
        port: 3000,
        host: '0.0.0.0',
        allowedHosts: true, 
      },
      plugins: [react()],
      // Correção robusta para erro de 'process' no navegador
      define: {
        'process.env': JSON.stringify(env),
        'global': 'globalThis',
      },
      resolve: {
        alias: {
          // fix: Use the manually defined __dirname to resolve project root alias
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
