(function () {
  const htmlLang = (document.documentElement.lang || "en").toLowerCase();
  const langBtn = document.querySelector(".pill-lang");

  // Save explicit language choice when user clicks the header switcher
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      const targetLang = htmlLang.startsWith("vi") ? "en" : "vi";
      try { localStorage.setItem("hvslot_lang", targetLang); } catch (e) {}
    });
  }

  // On English pages, offer a subtle 1-click Vietnamese bar for Vietnamese browsers
  if (!htmlLang.startsWith("vi") && langBtn) {
    let savedLang = null;
    try { savedLang = localStorage.getItem("hvslot_lang"); } catch (e) {}
    const browserLang = (navigator.language || "").toLowerCase();

    if (savedLang !== "en" && browserLang.startsWith("vi")) {
      const bar = document.createElement("div");
      bar.style.cssText =
        "background:#2E1F14;color:#FFFFFF;font-size:0.84rem;padding:9px 16px;" +
        "display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;" +
        "border-bottom:1px solid #C89D44;";
      bar.innerHTML =
        '<span>Bạn đang xem phiên bản Tiếng Anh.</span>' +
        '<a href="' + langBtn.href + '" style="background:#F4C430;color:#2E1F14;font-weight:800;' +
        'padding:4px 12px;border-radius:999px;text-decoration:none;">🇻🇳 Xem trang Tiếng Việt &rarr;</a>' +
        '<button type="button" aria-label="Đóng" style="background:none;border:none;color:#D8CFC4;' +
        'font-size:1rem;cursor:pointer;padding:0 4px;">&times;</button>';

      bar.querySelector("a").addEventListener("click", function () {
        try { localStorage.setItem("hvslot_lang", "vi"); } catch (e) {}
      });
      bar.querySelector("button").addEventListener("click", function () {
        try { localStorage.setItem("hvslot_lang", "en"); } catch (e) {}
        bar.remove();
      });

      document.body.insertBefore(bar, document.body.firstChild);
    }
  }
})();