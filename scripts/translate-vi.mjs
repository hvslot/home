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
  : args.filter(
      (f) =>
        f.endsWith(".html") &&
        !f.startsWith("vi/") &&
        f !== "vi.html" &&
        !path.basename(f).startsWith("_")
    );

if (!targetFiles.length) {
  console.log("No English HTML files to translate.");
  process.exit(0);
}

function buildPrompt(normalized, htmlContent) {
  const enUrl = normalized === "index.html" ? `${DOMAIN}/` : `${DOMAIN}/${normalized}`;
  const viUrl = normalized === "index.html" ? `${DOMAIN}/vi/` : `${DOMAIN}/vi/${normalized}`;

  return `Translate this complete HTML page from English to formal, clear, business-grade Vietnamese for local and cross-border business owners in Vietnam.

STRICT TECHNICAL & BRAND RULES — FOLLOW EXACTLY:
1. Preserve ALL HTML tags, CSS styles, classes, IDs, SVG elements, attributes, and inline JavaScript logic untouched.
2. Translate ONLY user-facing visible text, <title>, meta description/og tags, form placeholders, aria-label attributes, and user-facing strings inside inline <script>.
3. Keep brand, domain, and technical terms in English: "HVSlot", "HVS0005", "Henry Vo Selects", "app.hvslot.com", "yourbrand.hvslot.com", "<brand>.hvslot.com", "WhatsApp", "Zalo", "CRM", "SaaS", "Subdomain", "Custom Domain", "R2", "SEO", "AI", "VND", "USD", "Combo 1", "Combo 2", and all USD prices ($110, $220, $330, $440, $550, $11, $25).
4. Use consistent Vietnamese SaaS & hospitality terminology:
   - "Your Own Simple Online Booking Page" -> "Trang Đặt Lịch Trực Tuyến Gọn Nhẹ Của Riêng Bạn"
   - "Book Online, Pay on Arrival" -> "Đặt Lịch Trực Tuyến, Thanh Toán Khi Đến"
   - "Product Pre-Orders" -> "Đặt Trước Sản Phẩm"
   - "0% Booking Commission" -> "0% Hoa Hồng Đặt Lịch"
   - "Live Guest Chat & AI Concierge" -> "Chat Trực Tiếp Với Khách & Trợ Lý AI"
   - "Customers & Follow-Ups CRM" -> "CRM Quản Lý & Chăm Sóc Khách Hàng"
   - "Pending Admin Setup" -> "Chờ Quản Trị Viên Kích Hoạt"
5. Update language & canonical metadata:
   - Set <html lang="vi">.
   - Set <link rel="canonical" href="${viUrl}" />.
   - Set <meta property="og:url" content="${viUrl}" />.
   - Keep <link rel="alternate" hreflang="x-default" href="${enUrl}" />, <link rel="alternate" hreflang="en" href="${enUrl}" />, and <link rel="alternate" hreflang="vi" href="${viUrl}" /> intact.
6. Update navigation and footer links to their Vietnamese equivalents on ${DOMAIN}:
   - Change href="${DOMAIN}/" to href="${DOMAIN}/vi/" (label: "Trang Chủ")
   - Change href="${DOMAIN}/platform.html" to href="${DOMAIN}/vi/platform.html" (label: "Nền Tảng")
   - Change href="${DOMAIN}/showcase.html" to href="${DOMAIN}/vi/showcase.html" (label: "Giao Diện Mẫu")
   - Change href="${DOMAIN}/hvslot-pricing-and-plans.html" to href="${DOMAIN}/vi/hvslot-pricing-and-plans.html" (label: "Bảng Giá & Gói")
   - Change href="${DOMAIN}/knowledge/hvslot-app-owners-guide.html" to href="${DOMAIN}/vi/knowledge/hvslot-app-owners-guide.html" (label: "Hướng Dẫn Sử Dụng")
   - Change href="${DOMAIN}/inquiries.html" to href="${DOMAIN}/vi/inquiries.html" (label: "Gửi Yêu Cầu")
   - Keep href="https://app.hvslot.com/" intact (translate "Owner Login" -> "Đăng Nhập Quản Lý").
   - Change href="https://www.henryvoselects.com/hvslot" to href="https://www.henryvoselects.com/vi/dich-vu-cai-dat-trang-dat-lich-hvslot-hvs0005" (label: "Tổng Quan Dịch Vụ").
   - Change the language switcher button href="${viUrl}" ("🇻🇳 Tiếng Việt") back to href="${enUrl}" with label "🇬🇧 English".
7. Return ONLY raw, valid HTML with no markdown code fences or commentary.

HTML TO TRANSLATE:
${htmlContent}`;
}

async function translateHtml(filePath, htmlContent) {
  const normalized = filePath.replace(/\\/g, "/");
  const prompt = buildPrompt(normalized, htmlContent);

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
          throw new Error(`Empty or invalid HTML returned by ${model} for ${normalized}`);
        }
        return output;
      }

      const errText = await res.text();
      console.warn(`[${model}] Attempt ${attempt} failed (${res.status}) for ${normalized}: ${errText}`);

      // Retry on rate limit (429) or temporary overload (503)
      if ((res.status === 429 || res.status === 503) && attempt < 3) {
        const waitMs = attempt * 25000;
        console.log(`Waiting ${waitMs / 1000}s before retry...`);
        await sleep(waitMs);
        continue;
      }

      // If model not found (404), break inner loop to try fallback model
      if (res.status === 404) {
        break;
      }

      throw new Error(`Gemini API error (${res.status}) on ${model} for ${normalized}: ${errText}`);
    }
  }

  throw new Error(`All configured Gemini models failed for ${normalized}`);
}

for (let i = 0; i < targetFiles.length; i++) {
  const file = targetFiles[i];
  if (!fs.existsSync(file)) continue;

  console.log(`[${i + 1}/${targetFiles.length}] Translating ${file} -> vi/${file} ...`);
  const sourceHtml = fs.readFileSync(file, "utf8");
  const translatedHtml = await translateHtml(file, sourceHtml);

  const outPath = path.join("vi", file);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, translatedHtml, "utf8");
  console.log(`Saved ${outPath}`);

  if (file === "index.html") {
    fs.writeFileSync("vi.html", translatedHtml, "utf8");
    console.log("Synced root vi.html");
  }

  // Space out requests to avoid free-tier tokens-per-minute limits
  if (i < targetFiles.length - 1) {
    console.log("Pausing 15s before next file...");
    await sleep(15000);
  }
}

console.log("All Vietnamese pages generated successfully for https://hvslot.com/");
