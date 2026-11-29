import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const notFoundHtmlPath = path.join(distDir, '404.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[generate-404] Error: dist/index.html was not found. Run `vite build` first.');
  process.exit(1);
}

let html = fs.readFileSync(indexHtmlPath, 'utf-8');

// Verify bundled asset paths are root-relative so deeply nested 404 paths
// (e.g., /some/nonexistent/page) resolve JS and CSS properly.
if (html.includes('src="./') || html.includes('href="./')) {
  html = html.replace(/(src|href)="\.\//g, '$1="/');
}

// Mark 404.html explicitly so the React app knows it is inside the custom 404 document.
if (html.includes('<html ')) {
  html = html.replace('<html ', '<html data-route-mode="404" ');
} else {
  html = html.replace('<html>', '<html data-route-mode="404">');
}

// Prevent search engines from indexing arbitrary 404 URLs.
if (!html.includes('name="robots"')) {
  html = html.replace('</head>', '    <meta name="robots" content="noindex, nofollow" />\n  </head>');
}

fs.writeFileSync(notFoundHtmlPath, html, 'utf-8');
console.log('[generate-404] Generated dist/404.html successfully from dist/index.html.');
