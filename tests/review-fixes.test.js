/* Smritighor — review-PDF fix batch checks (2026-12-03).
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/review-fixes.test.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}
async function until(fn, timeout = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if (fn()) return true;
    await new Promise((r) => setTimeout(r, 25));
  }
  return fn();
}

console.log("== Source: demo wording gone, one section name ==");
check("no ডেমো anywhere in index.html", !html.includes("ডেমো"));
check("no ডেমো anywhere in app.js", !js.includes("ডেমো"));
check("no শুভেচ্ছা ও আমন্ত্রণ in index.html", !html.includes("শুভেচ্ছা ও আমন্ত্রণ"));
check("no শুভেচ্ছা ও আমন্ত্রণ in app.js", !js.includes("শুভেচ্ছা ও আমন্ত্রণ"));
check("no placeholder bKash number left", !html.includes("01XXX") && !js.includes("01XXX"));
check("no demo export footer / watermark fn", !js.includes("drawFrameWatermark") && !js.includes("ডেমো প্রিন্ট প্রিভিউ"));
check("no print QR placeholder", !js.includes("drawCanvasQrBox") && !js.includes("print-qr-box"));
check("no -demo download filenames", !js.includes("-demo.pdf"));

console.log("== Source: config (prices + numbers) ==");
check("BKASH_NUMBER is the owner's real number", js.includes('const BKASH_NUMBER = "01739172291"'));
check("WHATSAPP_NUMBER is the owner's real number", js.includes('const WHATSAPP_NUMBER = "01739172291"'));
check("wa.me number present", js.includes('"8801739172291"'));
check("price table: every frame size 20", /"3R": 20/.test(js) && /"8R": 20/.test(js) && /A4: 20/.test(js));
check("price table: wish 50", /wish: 50/.test(js));

console.log("== Source: head / footer / modal markup ==");
check("og:title present", html.includes('property="og:title"'));
check("og:description present", html.includes('property="og:description"'));
check("og:image uses an existing asset", html.includes('property="og:image"') && html.includes("assets/sample-pdfa4-hero.jpg"));
check("og:type present", html.includes('property="og:type"'));
check("footer privacy link", /<a href="privacy\.html"/.test(html));
check("affiliate footer link hidden", /id="affiliateFooterLink" class="footer-affiliate-link hidden"/.test(html));
check("footer shows real bKash number", html.includes("বিকাশ: <strong>01739172291</strong>"));
check("menu rename to বাছাই করা ডিজাইন", html.includes('id="menuMyDesigns" role="menuitem">বাছাই করা ডিজাইন<'));
check("step boxes removed entirely; no PDF-export claim, JPG wording kept",
  !html.includes("PDF এক্সপোর্ট হবে") && !js.includes("PDF এক্সপোর্ট হবে") &&
  !html.includes('id="printSizeControlGroup"') && js.includes("JPG ছবি ডাউনলোড হবে"));
check("TrxID input present", html.includes('id="bkashTrxInput"'));
check("WhatsApp order button present", html.includes('id="whatsappOrderBtn"'));
check("wish delivery actions present", html.includes('id="wishDeliveryActions"') && html.includes('id="downloadVideoBtn"') && html.includes('id="copySlideshowLinkBtn"'));
check("slideshow player modal present", html.includes('id="slideshowPlayerModal"'));
check("FAQ section present, design-only framing", html.includes('id="faqSection"') && html.includes("ছাপার কাজ আমরা করি না"));
check("header view switch beside profile button (in header-right, not by the brand)",
  html.includes('id="profileViewToggle"') &&
  html.indexOf('class="header-right"') < html.indexOf('id="profileViewToggle"') &&
  html.indexOf('id="profileViewToggle"') < html.indexOf('class="profile-wrap"') &&
  html.indexOf('id="profileViewToggle"') < html.indexOf('id="profileBtn"'));
check("toggle NOT inside profile menu anymore", !html.includes("profileViewToggleRow") && !html.includes("vm-label"));
check("toggle CSS present", css.includes(".ios-switch") && css.includes(".header-view-switch"));
check("preview button font stepped down", /\.live-indicator \{[^}]*font-size:\s*0\.8rem/.test(css));
check("no heading/summary/chips containers (owner 2026-12-15 afternoon)",
  !html.includes('id="frameCategoryTabs"') && !html.includes('id="wishOccasionTabs"') &&
  !html.includes("gallery-section-top") && !html.includes('id="framePriceNote"'));

function makeDom(seedUser, extraSeed) {
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  if (seedUser) {
    window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  }
  if (extraSeed) {
    Object.entries(extraSeed).forEach(([k, v]) => window.localStorage.setItem(k, v));
  }
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
const OWNER = { name: "Nur Mohammod", email: "nurmohammod346@gmail.com" };

(async () => {
  console.log("== DOM guest: prices from the table ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const mosaicIds = () =>
      (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",");
    check("frame mosaic set includes BR Day 8R", mosaicIds().includes("frame-8r-brday-calendar"));
    dom.window.location.hash = "#editor/frame-8r-brday-calendar";
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    check("frame editor price ৳২০", d.querySelector("#checkoutPrice").textContent.trim() === "৳২০");
    check("no section heading/price note above ছবি mosaic",
      !d.querySelector("#photo-frames .section-head") && !d.querySelector("#framePriceNote"));
    click(d.querySelector('[data-nav="wishes-invites"]'));
    check("wish mosaic set includes birthday-classic", mosaicIds().includes("birthday-classic"));
    dom.window.location.hash = "#editor/birthday-classic";
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => d.querySelector("#checkoutPrice").textContent.trim() === "৳৫০");
    check("wish editor price ৳৫০", d.querySelector("#checkoutPrice").textContent.trim() === "৳৫০");
    check("no section heading/price note above ভিডিও mosaic",
      !d.querySelector("#wishes-invites .section-head") && !d.querySelector("#wishPriceNote"));
  }

  console.log("== DOM guest: no chips — ছবি সব full set, ভিডিও occasion sets ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const mosaicIds = () =>
      (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",").filter(Boolean);
    check("no chips row in ছবি section",
      !d.querySelector("#frameCategoryTabs") &&
      !d.querySelector("#photo-frames .filter-tabs"));
    check("full ছবি set shows (124, BR Day + travel alike)",
      mosaicIds().length === 124 &&
      mosaicIds().includes("frame-8r-brday-calendar") &&
      mosaicIds().includes("frame-8r-travel-4"));
    click(d.querySelector('[data-nav="wishes-invites"]'));
    await until(() => d.querySelector("#galleryMosaic").dataset.mode === "wish");
    check("no chips row in ভিডিও section",
      !d.querySelector("#wishOccasionTabs") &&
      !d.querySelector("#wishes-invites .filter-tabs"));
    // Occasion banner (owner, 2026-12-15 ~16:13): ভিডিও opens
    // on জন্মদিন (2); দাওয়াত holds the akika designs (6).
    check("ভিডিও opens on জন্মদিন set (2, birthday designs)",
      mosaicIds().length === 2 && mosaicIds().includes("birthday-classic"));
    click(d.querySelector("#wishMediaTabs .category-select-btn"));
    click([...d.querySelectorAll("#wishMediaTabs .category-select-option")]
      .find((b) => b.textContent === "দাওয়াত"));
    check("দাওয়াত set shows akika designs (6)",
      mosaicIds().length === 6 && mosaicIds().includes("akika-classic"));
  }

  console.log("== DOM guest: BR Day editor preview keeps artwork (item 11 regression) ==");
  {
    // The size options were removed (2026-12-15) but the portrait/
    // landscape direction icons were restored the same night (owner
    // never asked to remove them); the artwork-forced-vertical guard
    // in buildFrameArtworkElement covers landscape gallery state.
    const dom = makeDom(null);
    const d = dom.window.document;
    check("frame direction icons restored (2 bare buttons)",
      d.querySelectorAll("#frameOrientationPicker .bare-orientation-btn").length === 2);
    check("artwork orientation guard still in source",
      js.includes('if (template.artwork) orientation = template.artworkOrientation || "vertical"'));
    dom.window.location.hash = "#editor/frame-8r-brday-calendar";
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    const sheet = await until(() =>
      [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")].find((s) => s.closest("#editorView"))
    );
    const editorSheet = [...d.querySelectorAll(".artwork-sheet.is-brday-calendar")].find((s) => s.closest("#editorView"));
    check("editor sheet renders", Boolean(sheet && editorSheet));
    if (editorSheet) {
      check("sheet keeps artwork in landscape state", editorSheet.classList.contains("has-artwork"));
      check("sheet is NOT the landscape generic layout", !editorSheet.classList.contains("is-frame-landscape"));
      check("overlay artwork (with bottom band) present", Boolean(editorSheet.querySelector("img.artwork-bg")));
      check("5 photo slots present", editorSheet.querySelectorAll(".art-slot").length === 5);
    }
  }

  console.log("== DOM guest: checkout + payment gate + TrxID + WhatsApp order ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    dom.window.location.hash = "#editor/frame-8r-brday-calendar";
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    check("checkout label is ফাইল মূল্য", d.querySelector("#checkoutLabel").textContent === "ফাইল মূল্য");
    check("checkout price ৳২০", d.querySelector("#checkoutPrice").textContent.trim() === "৳২০");
    click(d.querySelector("#downloadPdfBtn"));
    await until(() => !d.querySelector("#pdfModal").classList.contains("hidden"));
    check("payment step visible for guest", !d.querySelector("#paymentStep").classList.contains("hidden"));
    check("download locked before payment", d.querySelector("#confirmPdfDownloadBtn").disabled === true);
    check("modal total ৳২০", d.querySelector("#modalTotalPrice").textContent.trim() === "৳২০");
    check("wish delivery actions hidden for a frame", d.querySelector("#wishDeliveryActions").classList.contains("hidden"));
    const trx = d.querySelector("#bkashTrxInput");
    trx.value = "abc";
    click(d.querySelector("#confirmPaymentBtn"));
    check("invalid TrxID shows error", !d.querySelector("#bkashTrxError").classList.contains("hidden"));
    check("invalid TrxID keeps download locked", d.querySelector("#confirmPdfDownloadBtn").disabled === true);
    trx.value = "9HX7K2LM1P";
    click(d.querySelector("#confirmPaymentBtn"));
    check("valid TrxID confirms payment", !d.querySelector("#paymentConfirmedMsg").classList.contains("hidden"));
    check("valid TrxID unlocks download", d.querySelector("#confirmPdfDownloadBtn").disabled === false);
    const wa = d.querySelector("#whatsappOrderBtn");
    check("WhatsApp order link targets owner number", wa.getAttribute("href").startsWith("https://wa.me/8801739172291"));
    check("WhatsApp order message carries TrxID + total",
      decodeURIComponent(wa.getAttribute("href")).includes("9HX7K2LM1P") &&
      decodeURIComponent(wa.getAttribute("href")).includes("৳২০"));
  }

  console.log("== DOM guest: wish editor — extras hidden, delivery actions, video fallback, link copy ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    click(d.querySelector('[data-nav="wishes-invites"]'));
    dom.window.location.hash = "#editor/birthday-classic";
    dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
    await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
    check("invite extras stay hidden for wishes", d.querySelector("#inviteExtrasCard").classList.contains("hidden"));
    check("checkout price for wish ৳৫০", d.querySelector("#checkoutPrice").textContent.trim() === "৳৫০");
    click(d.querySelector("#downloadPdfBtn"));
    await until(() => !d.querySelector("#pdfModal").classList.contains("hidden"));
    check("wish delivery actions visible for a wish", !d.querySelector("#wishDeliveryActions").classList.contains("hidden"));
    click(d.querySelector("#downloadVideoBtn"));
    await until(() => d.querySelector("#videoStatus").textContent.length > 0);
    check("video button degrades honestly without MediaRecorder",
      d.querySelector("#videoStatus").textContent.includes("সমর্থিত নয়"));
    click(d.querySelector("#copySlideshowLinkBtn"));
    await until(() => d.querySelector("#videoStatus").textContent.includes("লিংক কপি হয়েছে"));
    check("share link copy reports success", d.querySelector("#videoStatus").textContent.includes("লিংক কপি হয়েছে"));
  }

  console.log("== DOM: shared slideshow link opens the player ==");
  {
    const payload = {
      v: 1, t: "birthday-classic", name: "টেস্ট নাম", date: "শুক্রবার",
      message: "শুভ জন্মদিন!", venue: "", mapUrl: "", eventDateTime: "",
      theme: "pastel", font: "hind", orientation: "vertical", media: [0, 1],
    };
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
    const dom = new JSDOM(html, {
      url: `https://smritighor.test/#show=${encoded}`,
      runScripts: "dangerously",
      pretendToBeVisual: true,
    });
    const { window } = dom;
    window.HTMLElement.prototype.scrollIntoView = function () {};
    const script = window.document.createElement("script");
    script.textContent = js;
    window.document.body.appendChild(script);
    const d = window.document;
    await until(() => !d.querySelector("#slideshowPlayerModal").classList.contains("hidden"));
    check("player opens from #show= link", !d.querySelector("#slideshowPlayerModal").classList.contains("hidden"));
    const sheet = d.querySelector("#slideshowPlayerStage .artwork-sheet.is-wish");
    check("player renders the wish sheet", Boolean(sheet));
    check("player shows the shared name", sheet && sheet.textContent.includes("টেস্ট নাম"));
    click(d.querySelector("#slideshowPlayerClose"));
    check("player closes", d.querySelector("#slideshowPlayerModal").classList.contains("hidden"));
  }

  console.log("== DOM: affiliate route is closed ==");
  {
    const dom = new JSDOM(html, {
      url: "https://smritighor.test/#affiliate",
      runScripts: "dangerously",
      pretendToBeVisual: true,
    });
    const { window } = dom;
    window.HTMLElement.prototype.scrollIntoView = function () {};
    const script = window.document.createElement("script");
    script.textContent = js;
    window.document.body.appendChild(script);
    const d = window.document;
    check("affiliate section stays hidden via #affiliate", d.querySelector("#affiliate").classList.contains("hidden"));
    check("landing stays hidden (gallery-first)", d.querySelector("#landingHomeView").classList.contains("hidden"));
    check("ছবি gallery visible instead", !d.querySelector("#photo-frames").classList.contains("hidden") &&
      d.querySelector("#galleryMosaic").dataset.mode === "frame");
  }

  console.log("== DOM owner: দেখা / সাজানো toggle in profile menu ==");
  {
    const dom = makeDom(OWNER);
    const d = dom.window.document;
    const w = dom.window;
    check("owner starts in arrange mode", d.body.classList.contains("mode-arrange"));
    check("header switch visible for owner", !d.querySelector("#profileViewToggle").classList.contains("hidden"));
    check("switch starts OFF (= সাজানো)", d.querySelector("#profileViewToggle").getAttribute("aria-checked") === "false");
    check("upload entries visible in arrange", !d.querySelector("#menuAddFrame").classList.contains("hidden"));
    click(d.querySelector("#profileViewToggle"));
    check("toggle switches to client view", d.body.classList.contains("mode-view"));
    check("switch ON in দেখা", d.querySelector("#profileViewToggle").getAttribute("aria-checked") === "true");
    check("upload entries hidden in দেখা", d.querySelector("#menuAddFrame").classList.contains("hidden") && d.querySelector("#menuAddWish").classList.contains("hidden"));
    check("choice persisted", w.localStorage.getItem("smritighor-view-mode") === "view");
    click(d.querySelector("#profileViewToggle"));
    check("toggle back to arrange restores tools", d.body.classList.contains("mode-arrange") && !d.querySelector("#menuAddFrame").classList.contains("hidden"));
    check("switch OFF again in সাজানো", d.querySelector("#profileViewToggle").getAttribute("aria-checked") === "false");
    check("arrange persisted", w.localStorage.getItem("smritighor-view-mode") === "arrange");
    // no heading/price note above the mosaic in either mode
    const noteArrange = d.querySelector("#framePriceNote");
    click(d.querySelector("#profileViewToggle"));
    check("no price note in either mode", noteArrange === null &&
      d.querySelector("#framePriceNote") === null);
  }

  console.log("== DOM owner: stored দেখা choice survives reload; logout clears it ==");
  {
    const dom = makeDom(OWNER, { "smritighor-view-mode": "view" });
    const d = dom.window.document;
    const w = dom.window;
    check("reload keeps দেখা for owner", d.body.classList.contains("mode-view"));
    check("header switch still visible + ON", !d.querySelector("#profileViewToggle").classList.contains("hidden") && d.querySelector("#profileViewToggle").getAttribute("aria-checked") === "true");
    check("upload entries hidden after reload in দেখা", d.querySelector("#menuAddFrame").classList.contains("hidden"));
    click(d.querySelector("#menuLogout"));
    check("logout clears the stored view choice", w.localStorage.getItem("smritighor-view-mode") === null);
    check("logout returns to public view", d.body.classList.contains("mode-view"));
    check("header switch hidden after logout", d.querySelector("#profileViewToggle").classList.contains("hidden"));
  }

  console.log("== DOM guest / non-owner: toggle never shows ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    check("guest: header switch hidden", d.querySelector("#profileViewToggle").classList.contains("hidden"));
    const dom2 = makeDom({ name: "Guest User", email: "someone@example.com" });
    const d2 = dom2.window.document;
    check("non-owner login: header switch hidden", d2.querySelector("#profileViewToggle").classList.contains("hidden"));
    check("non-owner login: upload entries hidden", d2.querySelector("#menuAddFrame").classList.contains("hidden"));
  }

  console.log(`\nTOTAL: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("SUITE ERROR", e);
  process.exit(1);
});
