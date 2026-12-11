import fs from "fs";
import path from "path";

const SITE_ORIGIN = "https://hvslot.com";
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const ROOT_DIR = process.cwd();
const VI_DIR = path.join(ROOT_DIR, "vi");

const PAGE_MAP = {
  "index.html": {
    enUrl: `${SITE_ORIGIN}/`, viUrl: `${SITE_ORIGIN}/vi/`,
  },
  "hvslot-pricing-and-plans.html": {
    enUrl: `${SITE_ORIGIN}/hvslot-pricing-and-plans.html`, viUrl: `${SITE_ORIGIN}/vi/hvslot-pricing-and-plans.html`,
  },
  "inquiries.html": {
    enUrl: `${SITE_ORIGIN}/inquiries.html`, viUrl: `${SITE_ORIGIN}/vi/inquiries.html`,
  },
  "demos.html": {
    enUrl: `${SITE_ORIGIN}/demos.html`, viUrl: `${SITE_ORIGIN}/vi/demos.html`,
  },
  "features.html": {
    enUrl: `${SITE_ORIGIN}/features.html`, viUrl: `${SITE_ORIGIN}/vi/features.html`,
  },
};

function getTargetFiles(args) {
  if (args.includes("--all")) {
    return fs
      .readdirSync(ROOT_DIR)
      .filter((f) => f.endsWith(".html") && f !== "vi.html");
  }
  return args
    .filter((f) => f.endsWith(".html") && !f.startsWith("vi/") && f !== "vi.html")
    .map((f) => path.basename(f));
}

async function translateHtmlToVietnamese(htmlContent, fileName) {
  if (!API_KEY) {
    throw new Error("Missing GEMINI_API_KEY environment variable.");
  }

  const pageMeta = PAGE_MAP[fileName] || {
    enUrl: `${SITE_ORIGIN}/${fileName}`,
    viUrl: `${SITE_ORIGIN}/vi/${fileName}`,
  };

  const prompt = `Translate the visible English text of this HTML page (${fileName}) into natural, accurate, industry-appropriate Vietnamese for local business owners in Vietnam (e.g., zero-deposit booking -> đặt lịch không cần đặt cọc online, 0% booking commission -> 0% hoa hồng trên mỗi lượt đặt, CRM syncing -> đồng bộ dữ liệu khách hàng tự động về CRM).

Strict rules:
1. Return ONLY valid HTML (no markdown code fences like \`\`\`html).
2. Preserve all HTML structure, CSS styles, inline scripts, SVG graphics, data attributes, and form logic.
3. Set <html lang="vi">.
4. Update <link rel="canonical" href="..."> and <meta property="og:url" content="..."> to "${pageMeta.viUrl}".
5. Ensure hreflang tags exist and point cleanly to:
   - hreflang="x-default" -> "${pageMeta.enUrl}"
   - hreflang="en" -> "${pageMeta.enUrl}"
   - hreflang="vi" -> "${pageMeta.viUrl}"
6. Flip navigation and language switcher links between ${SITE_ORIGIN}/... and ${SITE_ORIGIN}/vi/... where appropriate, and flip the language toggle label so Vietnamese visitors can switch back to English (${pageMeta.enUrl}).

HTML to translate:
${htmlContent}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  let output =
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

  // Strip accidental markdown code fences if returned
  output = output.replace(/^```html\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  return output;
}

async function main() {
  const targetFiles = getTargetFiles(process.argv.slice(2));
  if (targetFiles.length === 0) {
    console.log("No English HTML files to translate.");
    return;
  }

  fs.mkdirSync(VI_DIR, { recursive: true });

  for (const fileName of targetFiles) {
    const fullPath = path.join(ROOT_DIR, fileName);
    if (!fs.existsSync(fullPath)) continue;

    console.log(`Translating ${fileName} -> vi/${fileName}...`);
    const sourceHtml = fs.readFileSync(fullPath, "utf8");
    const viHtml = await translateHtmlToVietnamese(sourceHtml, fileName);

    const outViFile = path.join(VI_DIR, fileName);
    fs.writeFileSync(outViFile, viHtml, "utf8");
    console.log(`Wrote vi/${fileName}`);

    if (fileName === "index.html") {
      fs.writeFileSync(path.join(ROOT_DIR, "vi.html"), viHtml, "utf8");
      console.log("Synced vi.html");
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});