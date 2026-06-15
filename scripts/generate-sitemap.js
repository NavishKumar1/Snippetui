import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LIBRARY_DIR = path.resolve(__dirname, '../src/library');
const PUBLIC_SITEMAP = path.resolve(__dirname, '../public/sitemap.xml');
const DIST_SITEMAP = path.resolve(__dirname, '../dist/sitemap.xml');

// Helper to recursively get files
function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(fullPath));
    } else if (file.endsWith('.js')) {
      results.push(fullPath);
    }
  });
  return results;
}

const componentUrls = [];
const categories = new Set();

const files = getFiles(LIBRARY_DIR);
files.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  // Regex parsing of component definition to get id and category
  if (content.includes('export const component = {')) {
    const idMatch = content.match(/id:\s*['"`]([^'"`]+)['"`]/);
    const catMatch = content.match(/category:\s*['"`]([^'"`]+)['"`]/);
    if (idMatch && catMatch) {
      const id = idMatch[1];
      const category = catMatch[1];
      categories.add(category);
      componentUrls.push(`https://navishkumar1.github.io/Snippetui/#editor?component=${id}`);
    }
  }
});

const today = new Date().toISOString().split('T')[0];

let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#landing</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#library</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#extension</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#cli-guide</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#privacy</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#terms</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#404</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
`;

// Add Category links dynamically
Array.from(categories).sort().forEach(category => {
  xml += `  <url>
    <loc>https://navishkumar1.github.io/Snippetui/#library?category=${category}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>\n`;
});

// Add Component links dynamically
componentUrls.sort().forEach(url => {
  xml += `  <url>
    <loc>${url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>\n`;
});

xml += `</urlset>`;

fs.writeFileSync(PUBLIC_SITEMAP, xml, 'utf8');
console.log(`[Sitemap Generator] Generated public sitemap.xml with ${componentUrls.length} component URLs.`);

if (fs.existsSync(path.dirname(DIST_SITEMAP))) {
  fs.writeFileSync(DIST_SITEMAP, xml, 'utf8');
  console.log(`[Sitemap Generator] Generated dist sitemap.xml.`);
}
