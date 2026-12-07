import fs from "fs";
import path from "path";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY secret.");
  process.exit(1);
}

const BASE_URL = "https://hvslot.henryvoselects.com";

// Collect all root English .html files passed via CLI (or scan all root .html files if "--all" is passed)
let inputArgs = process.argv.slice(2);
if (inputArgs.includes("--all")) {
  inputArgs = fs
    .readdirSync(".")
    .filter((f) => f.endsWith(".html") && f !== "vi.html" && !f.startsWith("_"));
}

const files = inputArgs.filter(
  (f) =>
    f.endsWith(".html") &&
    !f.startsWith("vi/") &&
    f !== "vi.html" &&
    !path.basename(f).startsWith("_")
);

if (files.length === 0) {
  console.log("No English HTML files to translate.");
  process.exit(0);
}

function buildSystemPrompt(sourceFile) {
  const englishUrl =
    sourceFile === "index.html"
      ? `${BASE_URL}/`
      : `${BASE_URL}/${sourceFile}`;

  const vietnameseUrl =
    sourceFile === "index.html"
      ? `${BASE_URL}/vi/`
      : `${BASE_URL}/vi/${sourceFile}`;

  return `
You are an expert Vietnamese SaaS, hospitality, and business-operations translator for HenryVoSelects (HVSlot).
Translate the provided English HTML document into formal, clear, academic-grade Vietnamese tailored to Vietnamese business owners and international hospitality managers.

STRICT RULES:
1. Preserve ALL HTML tags, CSS styles, classes, IDs, attributes, and JavaScript logic untouched.
2. Translate ONLY user-facing visible text, <title>, meta description/keywords/og tags, form placeholders, aria-label attributes, and user-facing strings inside inline <script> (such as WhatsApp pre-filled messages and confirmation labels).
3. Keep brand and product names in English: "HVSlot", "HVS0005", "HenryVoSelects", "WhatsApp", "Zalo", "CRM", "SaaS", "Subdomain", "Custom Domain", "Combo 1", "Combo 2", "Combo 3", "Combo 4", and all USD prices ($110, $220, $330, $440, $490, $550, $11, $25).
4. Use accurate Vietnamese business & technical terminology:
   - "Online Booking Page" -> "Trang Đặt Lịch Trực Tuyến"
   - "Book Online, Pay on Arrival" -> "Đặt Lịch Online, Thanh Toán Khi Đến"
   - "Zero-deposit" -> "Không cần đặt cọc online"
   - "0% Booking Commission" -> "0% Hoa Hồng Đặt Lịch"
   - "Automatic CRM contact syncing" -> "Tự động đồng bộ thông tin khách hàng về CRM"
   - "Academic-grade translations" -> "Bản dịch chuẩn thuật ngữ chuyên ngành"
5. Update language metadata:
   - Change <html lang="en"> to <html lang="vi">.
   - Update <link rel="canonical" href="..."> to "${vietnameseUrl}".
   - Update <meta property="og:url" content="..."> to "${vietnameseUrl}".
6. Update Main Menu & Internal Navigation Links for the Vietnamese version on ${BASE_URL}:
   - Change the language switcher link from "🇻🇳 Tiếng Việt" (pointing to /vi/...) into "🇬🇧 English" pointing to "${englishUrl}".
   - Change href="${BASE_URL}/" to href="${BASE_URL}/vi/" (and translate label to "Trang Chủ").
   - Change href="${BASE_URL}/demos.html" to href="${BASE_URL}/vi/demos.html" (and translate label to "Giao Diện Mẫu").
   - Change href="${BASE_URL}/features.html" to href="${BASE_URL}/vi/features.html" (and translate label to "Tính Năng & CRM").
   - Change href="${BASE_URL}/hvslot-pricing-and-plans.html" to href="${BASE_URL}/vi/hvslot-pricing-and-plans.html" (and translate label to "Bảng Giá & Combo").
   - Change href="${BASE_URL}/inquiries.html" to href="${BASE_URL}/vi/inquiries.html" (and translate label to "Gửi Yêu Cầu").
   - Change href="https://www.henryvoselects.com/hvslot" to href="https://www.henryvoselects.com/vi/dich-vu-cai-dat-trang-dat-lich-hvslot-hvs0005" (and translate label to "Giới Thiệu Chi Tiết").
   - Change href="https://hvslot.github.io/henryvoselects/?type=booking" to href="https://hvslot.github.io/henryvoselects/vi/?type=booking".
7. Return ONLY raw, valid HTML with no markdown fences or extra commentary.
`;
}

async function translateHtml(htmlContent, sourceFile) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt(sourceFile) }] },
        contents: [{ parts: [{ text: htmlContent }] }]
      })
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Gemini API error for ${sourceFile}: ${JSON.stringify(data)}`);
  }

  const output = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return output.replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
}

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  console.log(`Translating ${file} -> vi/${file}...`);
  const html = fs.readFileSync(file, "utf8");
  const translated = await translateHtml(html, file);

  const outPath = path.join("vi", file);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, translated, "utf8");
  console.log(`Saved ${outPath}`);

  // Keep legacy root vi.html automatically synced with index.html
  if (file === "index.html") {
    fs.writeFileSync("vi.html", translated, "utf8");
    console.log("Synced legacy root vi.html");
  }
}
