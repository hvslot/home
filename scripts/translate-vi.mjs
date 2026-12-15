import fs from "node:fs";
import path from "node:path";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY environment variable.");
  process.exit(1);
}

const DOMAIN = "https://hvslot.com";
const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function collectHtmlFiles(dir = ".") {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = path.posix.join(dir === "." ? "" : dir, entry.name);
    if (entry.isDirectory()) {
      if (["vi", ".git", ".github", "node_modules", "scripts", "assets"].includes(entry.name)) {
        continue;
      }
      results = results.concat(collectHtmlFiles(relPath));
    } else if (
      entry.isFile() &&
      entry.name.endsWith(".html") &&
      relPath !== "vi.html" &&
      relPath !== "404.html" &&
      !entry.name.startsWith("_")
    ) {
      results.push(relPath);
    }
  }
  return results;
}

const args = process.argv.slice(2);
const targetFiles = args.includes("--all")
  ? collectHtmlFiles(".")
  : args
      .map((f) => f.replace(/\\/g, "/"))
      .filter(
        (f) =>
          f.endsWith(".html") &&
          !f.startsWith("vi/") &&
          f !== "vi.html" &&
          f !== "404.html" &&
          !path.basename(f).startsWith("_") &&
          fs.existsSync(f)
      );

if (!targetFiles.length) {
  console.log("No English HTML files to translate.");
  process.exit(0);
}

const PAGE_ROUTES = [
  { en: `${DOMAIN}/`, vi: `${DOMAIN}/vi/` },
  { en: `${DOMAIN}/about.html`, vi: `${DOMAIN}/vi/about.html` },
  { en: `${DOMAIN}/showcase.html`, vi: `${DOMAIN}/vi/showcase.html` },
  { en: `${DOMAIN}/hvslot-pricing-and-plans.html`, vi: `${DOMAIN}/vi/hvslot-pricing-and-plans.html` },
  { en: `${DOMAIN}/faq.html`, vi: `${DOMAIN}/vi/faq.html` },
  { en: `${DOMAIN}/inquiries.html`, vi: `${DOMAIN}/vi/inquiries.html` },
  { en: `${DOMAIN}/knowledge/hvslot-app-owners-guide.html`, vi: `${DOMAIN}/vi/knowledge/hvslot-app-owners-guide.html` },
  { en: `${DOMAIN}/knowledge/google-maps-zalo-booking-guide.html`, vi: `${DOMAIN}/vi/knowledge/google-maps-zalo-booking-guide.html` },
  { en: `${DOMAIN}/service-terms.html`, vi: `${DOMAIN}/vi/service-terms.html` },
  { en: `${DOMAIN}/privacy-policy.html`, vi: `${DOMAIN}/vi/privacy-policy.html` },
  { en: `${DOMAIN}/acceptable-use-policy.html`, vi: `${DOMAIN}/vi/acceptable-use-policy.html` },
  { en: `${DOMAIN}/cookie-policy.html`, vi: `${DOMAIN}/vi/cookie-policy.html` },
  { en: `${DOMAIN}/refund-billing-policy.html`, vi: `${DOMAIN}/vi/refund-billing-policy.html` },
  { en: `${DOMAIN}/data-processing-policy.html`, vi: `${DOMAIN}/vi/data-processing-policy.html` }
];

function enforceBilingualLinks(html, enUrl, viUrl) {
  let out = html;

  // Enforce Vietnamese html lang, canonical, and og:url
  out = out.replace(/<html\s+lang="[^"]*"/i, '<html lang="vi"');
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${viUrl}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${viUrl}" />`
  );

  // Enforce bidirectional hreflang tags
  out = out.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="alternate" hreflang="x-default" href="${enUrl}" />`
  );
  out = out.replace(
    /<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="alternate" hreflang="en" href="${enUrl}" />`
  );
  out = out.replace(
    /<link\s+rel="alternate"\s+hreflang="vi"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="alternate" hreflang="vi" href="${viUrl}" />`
  );

  // Flip all internal navigation & footer links from EN to VI (excluding hreflang tags)
  for (const route of PAGE_ROUTES) {
    const escapedEn = route.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const linkRegex = new RegExp(`(<a\\b[^>]*\\bhref=")${escapedEn}(")`, "gi");
    out = out.replace(linkRegex, `$1${route.vi}$2`);
  }

  // Flip the language toggle button back to English
  const escapedVi = viUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const langBtnRegex = new RegExp(
    `(<a\\b[^>]*class="[^"]*pill-lang[^"]*"[^>]*\\bhref=")${escapedVi}("[^>]*>)[\\s\\S]*?(</a>)`,
    "i"
  );
  out = out.replace(langBtnRegex, `$1${enUrl}$2🇬🇧 English$3`);

  return out;
}

function buildPrompt(relPath, enUrl, viUrl, htmlContent) {
  return `Translate this complete HTML page from English to natural, professional Vietnamese for business owners in Vietnam (SaaS & online booking terminology:
- "Your Own Simple Online Booking Page" -> "Trang Đặt Lịch Trực Tuyến Gọn Nhẹ Của Riêng Bạn"
- "Book Online, Pay on Arrival" -> "Đặt Lịch Trực Tuyến, Thanh Toán Khi Đến Nơi"
- "0% booking commission" -> "0% hoa hồng trên mỗi lượt đặt"
- "Pending Admin Setup" -> "Chờ Quản Trị Viên Kích Hoạt"
- "Live Guest Chat" -> "Trò Chuyện Trực Tiếp Với Khách"
- "Customers & Follow-Ups" -> "Khách Hàng & Chăm Sóc Theo Dõi"
- "Updates & Promos" -> "Cập Nhật & Ưu Đãi"
- "Data Controller" -> "Bên Kiểm Soát Dữ Liệu"
- "Data Processor" -> "Bên Xử Lý Dữ Liệu"
).

CRITICAL TECHNICAL RULES — FOLLOW EXACTLY:
1. Keep all HTML structure, CSS classes, <link rel="stylesheet" href="/assets/css/hvslot.css" />, inline SVG, JavaScript logic, WhatsApp (+84 899 945 679), Email (sales@henryvoselects.com), app.hvslot.com, and <brand>.hvslot.com examples intact.
2. Do NOT add any legacy code like HVS0005.
3. Set <html lang="vi">, <link rel="canonical" href="${viUrl}" />, and <meta property="og:url" content="${viUrl}" />.
4. Keep <link rel="alternate" hreflang="x-default" href="${enUrl}" />, hreflang="en" href="${enUrl}", and hreflang="vi" href="${viUrl}".
5. Translate navigation & footer link labels naturally into Vietnamese:
   - Home -> Trang Chủ
   - About -> Giới Thiệu
   - Showcase -> Mẫu Giao Diện
   - Pricing -> Bảng Giá
   - FAQ -> Câu Hỏi Thường Gặp
   - Inquiries -> Gửi Yêu Cầu
   - Sign In -> Đăng Nhập
   - Sign Up -> Đăng Ký
   - Owners’ Guide -> Hướng Dẫn Chủ Tiệm
   - Growth Guide -> Hướng Dẫn Tăng Khách
   - Service Terms -> Điều Khoản Dịch Vụ
   - Privacy Policy -> Chính Sách Bảo Mật
   - Acceptable Use Policy -> Chính Sách Sử Dụng Hợp Lệ
   - Cookie Policy -> Chính Sách Cookie
   - Refund & Billing Policy -> Chính Sách Hoàn Tiền & Thanh Toán
   - Data Processing & Security -> Xử Lý Dữ Liệu & Bảo Mật
   - Language switcher pill (.pill-lang): change href to "${enUrl}" and text to "🇬🇧 English".
6. Return ONLY raw valid HTML with no markdown code fences.

HTML TO TRANSLATE:
${htmlContent}`;
}

async function translateHtml(relPath, htmlContent) {
  const enUrl = relPath === "index.html" ? `${DOMAIN}/` : `${DOMAIN}/${relPath}`;
  const viUrl = relPath === "index.html" ? `${DOMAIN}/vi/` : `${DOMAIN}/vi/${relPath}`;
  const prompt = buildPrompt(relPath, enUrl, viUrl, htmlContent);

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );

      if (res.ok) {
        const data = await res.json();
        let output = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        output = output.replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
        if (!output.includes("<html")) {
          throw new Error(`Empty or invalid HTML returned by ${model} for ${relPath}`);
        }
        return enforceBilingualLinks(output, enUrl, viUrl);
      }

      const errText = await res.text();
      console.warn(`[${model}] Attempt ${attempt} failed (${res.status}) for ${relPath}: ${errText}`);

      if ((res.status === 429 || res.status === 503) && attempt < 3) {
        const waitMs = attempt * 25000;
        console.log(`Waiting ${waitMs / 1000}s before retry...`);
        await sleep(waitMs);
        continue;
      }

      if (res.status === 404) {
        break;
      }

      throw new Error(`Gemini API error (${res.status}) on ${model} for ${relPath}: ${errText}`);
    }
  }

  throw new Error(`All configured Gemini models failed for ${relPath}`);
}

for (let i = 0; i < targetFiles.length; i++) {
  const relPath = targetFiles[i];
  console.log(`[${i + 1}/${targetFiles.length}] Translating ${relPath} -> vi/${relPath} ...`);
  const sourceHtml = fs.readFileSync(relPath, "utf8");
  const translatedHtml = await translateHtml(relPath, sourceHtml);

  const outPath = path.join("vi", relPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, translatedHtml, "utf8");
  console.log(`Saved ${outPath}`);

  if (i < targetFiles.length - 1) {
    console.log("Pausing 12s before next file...");
    await sleep(12000);
  }
}

console.log("All Vietnamese pages generated successfully for https://hvslot.com/");