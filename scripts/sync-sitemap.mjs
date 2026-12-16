import fs from "node:fs";

const DOMAIN = "https://hvslot.com";
const routes = JSON.parse(fs.readFileSync("routes.json", "utf8"));
const today = new Date().toISOString().slice(0, 10);

const toUrl = (file) =>
  file === "index.html"
    ? `${DOMAIN}/`
    : file === "vi/index.html"
    ? `${DOMAIN}/vi/`
    : `${DOMAIN}/${file}`;

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
xml += `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;

for (const r of routes) {
  const enUrl = toUrl(r.en);
  const viUrl = toUrl(r.vi);
  const viPriority = Math.max(0.5, Number(r.priority) - 0.05).toFixed(2).replace(/\.00$/, ".0");

  for (const [loc, priority] of [
    [enUrl, r.priority],
    [viUrl, viPriority]
  ]) {
    xml += `  <url>\n`;
    xml += `    <loc>${loc}</loc>\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="vi" href="${viUrl}" />\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>weekly</changefreq>\n`;
    xml += `    <priority>${priority}</priority>\n`;
    xml += `  </url>\n`;
  }
}

xml += `</urlset>\n`;
fs.writeFileSync("sitemap.xml", xml, "utf8");
console.log(`Generated sitemap.xml with ${routes.length * 2} bilingual URLs.`);