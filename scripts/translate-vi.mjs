import fs from "node:fs";
import path from "node:path";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY environment variable.");
  process.exit(1);
}

const DOMAIN = "https://hvslot.com";
const args = process.argv.slice(2);
const rootFiles = args.includes("--all")
  ? fs.readdirSync(".").filter((f) => f.endsWith(".html") && f !== "vi.html")
  : args.filter((f) => f.endsWith(".html") && !f.startsWith("vi/") && f !== "vi.html");

if (!rootFiles.length) {
  console.log("No English HTML files to translate.");
  process.exit(0);
}

async function translateHtml(fileName, htmlContent) {
  const enUrl = fileName === "index.html" ? `${DOMAIN}/` : `${DOMAIN}/${fileName}`;
  const viUrl = fileName === "index.html" ? `${DOMAIN}/vi/` : `${DOMAIN}/vi/${fileName}`;

  const prompt = `Translate this complete HTML page from English to natural, professional Vietnamese for business owners in Vietnam (SaaS & online booking terminology: "Your Own Simple Online Booking Page" -> "Trang Đặt Lịch Trực Tuyến Gọn Nhẹ Của Riêng Bạn", "book online, pay on arrival" -> "đặt lịch trực tuyến, thanh toán khi đến nơi", "0% booking commission" -> "0% hoa hồng trên mỗi lượt đặt", "CRM contact syncing" -> "đồng bộ dữ liệu khách hàng về CRM").

CRITICAL TECHNICAL RULES — FOLLOW EXACTLY:
1. Keep all HTML structure, CSS, SVG, JavaScript logic, WhatsApp (+84 899 945 679), and Email (sales@henryvoselects.com) intact.
2. Set <html lang="vi">.
3. Set <link rel="canonical" href="${viUrl}" />.
4. Keep <link rel="alternate" hreflang="x-default" href="${enUrl}" /> and <link rel="alternate" hreflang="en" href="${enUrl}" /> and <link rel="alternate" hreflang="vi" href="${viUrl}" />.
5. Update <meta property="og:url" content="${viUrl}" />.
6. Update the navigation and footer links to their Vietnamese equivalents on ${DOMAIN}:
   - Change href="${DOMAIN}/" to href="${DOMAIN}/vi/" (label: "Trang Chủ HVSlot")
   - Change href="${DOMAIN}/hvslot-pricing-and-plans.html" to href="${DOMAIN}/vi/hvslot-pricing-and-plans.html" (label: "Bảng Giá & Gói Dịch Vụ")
   - Change href="${DOMAIN}/inquiries.html" to href="${DOMAIN}/vi/inquiries.html" (label: "Gửi Yêu Cầu")
   - Change href="https://www.henryvoselects.com/hvslot" to href="https://www.henryvoselects.com/vi/hvslot" (label: "Tổng Quan Dịch Vụ")
   - Change the language switcher button href="${viUrl}" ("🇻🇳 Tiếng Việt") back to href="${enUrl}" with label "🇬🇧 English".
7. Return ONLY raw valid HTML with no markdown code fences.

HTML TO TRANSLATE:
${htmlContent}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API error (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  let output = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  output = output.replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
  return output;
}

fs.mkdirSync("vi", { recursive: true });

for (const file of rootFiles) {
  console.log(`Translating ${file} -> vi/${file} ...`);
  const sourceHtml = fs.readFileSync(file, "utf8");
  const translatedHtml = await translateHtml(file, sourceHtml);

  fs.writeFileSync(path.join("vi", file), translatedHtml, "utf8");
  if (file === "index.html") {
    fs.writeFileSync("vi.html", translatedHtml, "utf8");
    console.log("Synced root vi.html");
  }
}

console.log("All Vietnamese pages generated for https://hvslot.com/");