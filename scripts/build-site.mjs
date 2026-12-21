// Copies the information page into dist/, beside the app in dist/app/.
import { cpSync, existsSync } from 'node:fs';

if (!existsSync('dist/app/index.html')) throw new Error('Build the app first (vite build).');
cpSync('site', 'dist', { recursive: true });
console.log('site copied to dist/');
