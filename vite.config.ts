import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const ASSET_EXTENSION_RE =
  /\.(?:js|mjs|cjs|ts|tsx|jsx|css|scss|less|json|map|svg|png|jpe?g|gif|webp|avif|ico|woff2?|ttf|eot|otf|mp3|wav|ogg|webm|txt|xml)$/i;

function isKnownAppRoute(pathname: string): boolean {
  return pathname === '/' || pathname === '/index.html';
}

function isInternalOrAssetPath(pathname: string): boolean {
  if (
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/__vite')
  ) {
    return true;
  }
  return ASSET_EXTENSION_RE.test(pathname);
}

/**
 * Ensures genuine HTTP 404 responses for nonexistent HTML routes during
 * local `vite dev` and `vite preview`, matching Vercel static `dist/404.html`
 * behavior in production.
 */
function genuine404ServerPlugin(): Plugin {
  return {
    name: 'genuine-http-404-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }

        const accept = req.headers.accept ?? '';
        if (!accept.includes('text/html')) {
          return next();
        }

        const pathname = req.url.split('?')[0] || '/';
        if (isKnownAppRoute(pathname) || isInternalOrAssetPath(pathname)) {
          return next();
        }

        // Check if a file exists inside public/ before returning 404
        const publicCandidate = path.resolve(__dirname, 'public', pathname.replace(/^\/+/, ''));
        if (
          publicCandidate.startsWith(path.resolve(__dirname, 'public')) &&
          fs.existsSync(publicCandidate) &&
          fs.statSync(publicCandidate).isFile()
        ) {
          return next();
        }

        try {
          const indexPath = path.resolve(__dirname, 'index.html');
          let html = fs.readFileSync(indexPath, 'utf-8');
          html = html.replace('<html ', '<html data-route-mode="404" ');
          const transformed = await server.transformIndexHtml(req.url, html);
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(req.method === 'HEAD' ? undefined : transformed);
        } catch (err) {
          next(err);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }

        const accept = req.headers.accept ?? '';
        if (!accept.includes('text/html')) {
          return next();
        }

        const pathname = req.url.split('?')[0] || '/';
        if (isKnownAppRoute(pathname) || isInternalOrAssetPath(pathname)) {
          return next();
        }

        const dist404 = path.resolve(__dirname, 'dist', '404.html');
        if (fs.existsSync(dist404)) {
          const html = fs.readFileSync(dist404, 'utf-8');
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(req.method === 'HEAD' ? undefined : html);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      genuine404ServerPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
