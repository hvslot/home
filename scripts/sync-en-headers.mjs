import fs from "node:fs";

const DOMAIN = "https://hvslot.com";
const routes = JSON.parse(fs.readFileSync("routes.json", "utf8"));
const SCRIPT_TAG = '<script src="/assets/js/lang-switch.js" defer></script>';

for (const r of routes) {
  if (!fs.existsSync(r.en)) {
    console.warn(`Skipping missing file: ${r.en}`);
    continue;
  }

  const viUrl = r.vi === "vi/index.html" ? `${DOMAIN}/vi/` : `${DOMAIN}/${r.vi}`;
  let html = fs.readFileSync(r.en, "utf8");

  // 1. Cập nhật <link rel="alternate" hreflang="vi" href="..." />
  html = html.replace(
    /<link\b[^>]*\bhreflang="vi"[^>]*>/i,
    `<link rel="alternate" hreflang="vi" href="${viUrl}" />`
  );

  // 2. Cập nhật nút .pill-lang (🇻🇳 Tiếng Việt)
  html = html.replace(
    /(<a\b[^>]*class="[^"]*pill-lang[^"]*"[^>]*\bhref=")[^"]*(")/i,
    `$1${viUrl}$2`
  );

  // 3. Gắn <script src="/assets/js/lang-switch.js" defer></script> trước </body> nếu chưa có
  if (!html.includes("/assets/js/lang-switch.js")) {
    html = html.replace(/<\/body>/i, `  ${SCRIPT_TAG}\n</body>`);
  }

  fs.writeFileSync(r.en, html, "utf8");
  console.log(`Updated ${r.en} -> ${viUrl}`);
}

// Cập nhật thêm 404.html nếu tồn tại
if (fs.existsSync("404.html")) {
  let html404 = fs.readFileSync("404.html", "utf8");
  if (!html404.includes("/assets/js/lang-switch.js")) {
    html404 = html404.replace(/<\/body>/i, `  ${SCRIPT_TAG}\n</body>`);
    fs.writeFileSync("404.html", html404, "utf8");
    console.log("Updated 404.html with lang-switch.js");
  }
}