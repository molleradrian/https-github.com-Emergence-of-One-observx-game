import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
    const realRoot = fs.realpathSync(__dirname);
    const env = loadEnv(mode, realRoot, '');
    return {
      root: realRoot,
      server: {
        port: 3008,
        host: '0.0.0.0',
        hmr: {
          port: 24686,
        },
      },
      plugins: [react(), tailwindcss()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': realRoot,
        }
      }
    };
});
