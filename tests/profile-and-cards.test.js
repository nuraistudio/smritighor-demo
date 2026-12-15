/* Smritighor — Part A (card updates) + Part B (profile menu / login) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/profile-and-cards.test.js */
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
function cssBlock(selectorRe) {
  const m = css.match(selectorRe);
  return m ? m[0] : "";
}

console.log("== CSS checks (Part A) ==");
const thumbBlock = cssBlock(/\.template-thumb \{[^}]*\}/);
check("A1 .template-thumb padding 0", /padding:\s*0;/.test(thumbBlock));
check("A1 .template-thumb no min-height 272px", !/min-height/.test(thumbBlock));
check("A1 .template-thumb no light bg", !/#f1f5f9/.test(thumbBlock));
check("A1 mode-arrange thumb rule removed", !css.includes("body.mode-arrange .template-thumb"));
const isThumbBlock = cssBlock(/\.artwork-sheet\.is-thumb \{[^}]*\}/);
check("A1 .is-thumb max-width none", /max-width:\s*none/.test(isThumbBlock));
check("A1 .is-thumb width 100%", /width:\s*100%/.test(isThumbBlock));
const artThumbBlock = cssBlock(/\.artwork-sheet\.is-thumb\.has-artwork \{[^}]*\}/);
check("A1 .is-thumb.has-artwork padding 0", /padding:\s*0;/.test(artThumbBlock));
const landThumbBlock = cssBlock(/\.artwork-sheet\.is-thumb\.is-frame-landscape \{[^}]*\}/);
check("A1 landscape thumb max-width none", /max-width:\s*none/.test(landThumbBlock));

const stageBase = cssBlock(/\.slideshow-stage \{[^}]*\}/);
check("A2 slideshow default A4 landscape", /aspect-ratio:\s*11\.69 \/ 8\.27/.test(stageBase));
const stageVert = cssBlock(/\.artwork-sheet\.is-wish\.orient-vertical \.slideshow-stage \{[^}]*\}/);
check("A2 vertical stage A4", /aspect-ratio:\s*8\.27 \/ 11\.69/.test(stageVert));
const stageLand = cssBlock(/\.artwork-sheet\.is-wish\.orient-landscape \.slideshow-stage \{[^}]*\}/);
check("A2 landscape stage A4", /aspect-ratio:\s*11\.69 \/ 8\.27/.test(stageLand));
const stageThumb = cssBlock(/\.artwork-sheet\.is-wish\.is-thumb \.slideshow-stage \{[^}]*\}/);
check("A2 thumb override has no aspect-ratio", stageThumb !== "" && !/aspect-ratio/.test(stageThumb));
const stageLanding = cssBlock(/\.landing-cat-visual \.artwork-sheet\.is-wish\.is-thumb \.slideshow-stage \{[^}]*\}/);
check("A2 landing override untouched (4/3)", /aspect-ratio:\s*4 \/ 3/.test(stageLanding));

const titleBlock = cssBlock(/\.template-card-title \{[^}]*\}/);
check("A3 title one-line", /white-space:\s*nowrap/.test(titleBlock) && /text-overflow:\s*ellipsis/.test(titleBlock));
const descBlock = cssBlock(/\.template-card-desc \{[^}]*\}/);
check("A3 desc one-line", /white-space:\s*nowrap/.test(descBlock) && /text-overflow:\s*ellipsis/.test(descBlock));
const footerBlock = cssBlock(/\.template-card-footer \{[^}]*\}/);
check("A3 footer margin-top auto", /margin-top:\s*auto/.test(footerBlock));

console.log("== Switch removal (Part B) ==");
check("B1 no viewModeSwitch in html/js/css", !/viewModeSwitch/.test(html + js + css));
check("B1 no ios-toggle CSS", !/ios-toggle/.test(css + html));
check("B1 no loadSavedViewMode", !js.includes("loadSavedViewMode"));

function makeDom(seedUser) {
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
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return dom;
}
const click = (el) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));

console.log("== DOM: logged out ==");
{
  const dom = makeDom(null);
  const d = dom.window.document;
  check("B2 profile button exists", !!d.getElementById("profileBtn"));
  check("B2 profile menu exists", !!d.getElementById("profileMenu"));
  check("B5 logged out -> mode-view", d.body.classList.contains("mode-view") && !d.body.classList.contains("mode-arrange"));
  check("B3 menu shows অতিথি", d.getElementById("profileMenuName").textContent === "অতিথি");
  check("B3 লগইন visible, লগআউট hidden",
    !d.getElementById("menuLogin").classList.contains("hidden") &&
    d.getElementById("menuLogout").classList.contains("hidden"));
  const menu = d.getElementById("profileMenu");
  check("B2 menu starts hidden", menu.classList.contains("hidden"));
  click(d.getElementById("profileBtn"));
  check("B2 menu opens on click", !menu.classList.contains("hidden"));
  check("B2 aria-expanded true", d.getElementById("profileBtn").getAttribute("aria-expanded") === "true");
  click(d.body);
  check("B2 menu closes on outside click", menu.classList.contains("hidden"));

  console.log("== DOM: gallery mosaics (Part A, gallery-first 2026-12-15) ==");
  const mosaic = d.querySelector("#galleryMosaic");
  check("A frame gallery mosaic rendered (34 designs)",
    mosaic.dataset.mode === "frame" && mosaic.dataset.totalTemplates === "34" &&
    mosaic.querySelectorAll(".gallery-mosaic-tile").length > 0);
  check("A no heading/summary/chips above the ছবি mosaic",
    !d.querySelector("#photo-frames .section-head") &&
    !d.querySelector("#frameCategoryTabs") &&
    !d.querySelector("#framePriceNote"));
  click(d.querySelector('[data-nav="wishes-invites"]'));
  // Occasion banner (owner, 2026-12-15 ~16:13): ভিডিও defaults
  // to জন্মদিন (2 designs); banner holds জন্মদিন/বিয়ে/চিঠি/দাওয়াত.
  check("A wish gallery mosaic rendered (জন্মদিন, 2 designs)",
    mosaic.dataset.mode === "wish" && mosaic.dataset.totalTemplates === "2");
  const wishSelectBtn = d.querySelector("#wishMediaTabs .category-select-btn");
  check("A wish category button starts as জন্মদিন",
    d.querySelector("#wishMediaTabs .category-select-label").textContent === "জন্মদিন");
  click(wishSelectBtn);
  const wishOptions = d.querySelectorAll("#wishMediaTabs .category-select-option");
  check("A wish category banner opens with 4 occasion options",
    [...wishOptions].map((b) => b.textContent).join(",") === "জন্মদিন,বিয়ে,চিঠি,দাওয়াত" &&
    !d.querySelector("#wishMediaTabs .category-select-banner").classList.contains("hidden"));
  click([...wishOptions].find((b) => b.textContent === "দাওয়াত"));
  check("A wish category button now দাওয়াত (6 designs)",
    d.querySelector("#wishMediaTabs .category-select-label").textContent === "দাওয়াত" &&
    mosaic.dataset.totalTemplates === "6");
  check("A wish tiles carry the slideshow badge",
    Boolean(mosaic.querySelector(".wish-media-badge")));
  check("A no কাউন্টডাউন in the wish gallery",
    !d.querySelector("#wishes-invites").textContent.includes("কাউন্টডাউন"));
  check("A3 tile aria-label carries the template title",
    [...mosaic.querySelectorAll(".gallery-mosaic-tile")].some((t) => (t.getAttribute("aria-label") || "").length > 0));
  click(d.querySelector('[data-nav="photo-frames"]'));

  console.log("== DOM: আমার ডিজাইন with no selection ==");
  click(d.getElementById("profileBtn"));
  click(d.getElementById("menuMyDesigns"));
  check("B3 toast asks to select inside a template",
    d.getElementById("siteToast").textContent.includes("বাছাই করুন"));
  check("B3 editor not opened", d.getElementById("editorView").classList.contains("hidden"));

  console.log("== DOM: login as guest email ==");
  click(d.getElementById("profileBtn"));
  click(d.getElementById("menuLogin"));
  check("B4 login modal opens", !d.getElementById("loginModal").classList.contains("hidden"));
  d.getElementById("loginName").value = "Test User";
  d.getElementById("loginEmail").value = "guest@example.com";
  d.getElementById("loginForm").dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
  check("B4 guest login -> mode-view", d.body.classList.contains("mode-view"));
  check("B4 user saved to localStorage",
    JSON.parse(dom.window.localStorage.getItem("smritighor-user")).email === "guest@example.com");
  check("B4 toast লগইন হয়েছে", d.getElementById("siteToast").textContent === "লগইন হয়েছে");
  check("B2 button shows initial T", d.getElementById("profileBtnInitial").textContent === "T");
  check("B3 menu name = Test User", d.getElementById("profileMenuName").textContent === "Test User");
  check("B3 admin badge hidden for guest", d.getElementById("profileAdminBadge").classList.contains("hidden"));
  check("B3 লগআউট visible after login", !d.getElementById("menuLogout").classList.contains("hidden"));

  console.log("== DOM: logout ==");
  click(d.getElementById("profileBtn"));
  click(d.getElementById("menuLogout"));
  check("B4 logout -> mode-view", d.body.classList.contains("mode-view"));
  check("B4 logout clears storage", dom.window.localStorage.getItem("smritighor-user") === null);
  check("B4 toast লগআউট হয়েছে", d.getElementById("siteToast").textContent === "লগআউট হয়েছে");
  dom.window.close();
}

console.log("== DOM: owner login -> admin ==");
{
  const dom = makeDom(null);
  const d = dom.window.document;
  click(d.getElementById("profileBtn"));
  click(d.getElementById("menuLogin"));
  d.getElementById("loginEmail").value = "nurmohammod346@gmail.com";
  d.getElementById("loginForm").dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
  check("B4 owner login -> mode-arrange", d.body.classList.contains("mode-arrange"));
  check("B4 owner toast", d.getElementById("siteToast").textContent.includes("অ্যাডমিন মোড"));
  check("B3 admin badge visible for owner", !d.getElementById("profileAdminBadge").classList.contains("hidden"));
  // Open a frame template editor -> admin design-upload card visible
  const firstTile = d.querySelector("#galleryMosaic .gallery-mosaic-tile");
  click(firstTile);
  check("B editor opens", !d.getElementById("editorView").classList.contains("hidden"));
  check("B4 design-upload panel visible in arrange mode",
    !d.getElementById("designUploadGroup").classList.contains("hidden"));
  dom.window.close();
}

console.log("== DOM: owner pre-seeded -> starts in admin ==");
{
  const dom = makeDom({ name: "Nur", email: "nurmohammod346@gmail.com" });
  const d = dom.window.document;
  check("B5 pre-seeded owner -> mode-arrange at load", d.body.classList.contains("mode-arrange"));
  check("B5 menu shows owner email", d.getElementById("profileMenuSub").textContent === "nurmohammod346@gmail.com");
  dom.window.close();
}
{
  const dom = makeDom({ name: "", email: "someone@example.com" });
  const d = dom.window.document;
  check("B5 pre-seeded guest -> mode-view at load", d.body.classList.contains("mode-view"));
  check("B5 guest initial from email", d.getElementById("profileBtnInitial").textContent === "S");
  dom.window.close();
}

console.log(`\nTOTAL: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
