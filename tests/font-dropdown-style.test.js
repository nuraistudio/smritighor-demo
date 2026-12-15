/* Smritighor — font dropdown names in their own style (owner,
   2026-12-15 23:27): the font list (admin Aa panel + font-role
   rows) writes every font name IN ITS OWN font, ✓ on the chosen
   one; a native select cannot do that on iPhone.
   Run: node tests/font-dropdown-style.test.js */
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, timeout = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { if (fn()) return true; await sleep(50); }
  return fn();
}
check("custom dropdown, no native font select",
  js.includes("createFontDropdown") && !js.includes('class="att-font"') &&
  !html.includes('<select id="fontRole'));
check("menu item name uses its own font stack",
  js.includes("label.style.fontFamily = FONT_ROLE_STACKS[name]"));
check("menu CSS fixed + check column",
  css.includes(".font-dd-menu") && css.includes("position: fixed") &&
  css.includes(".font-dd-check"));
check("all 11 fonts loaded (Google + self-hosted Playfair)",
  ["Great+Vibes", "Italianno", "Allura", "Dancing+Script", "Pacifico",
   "Fredoka", "Baloo+2", "Poppins", "Quicksand", "Hind+Siliguri"]
    .every((f) => html.includes(f)) &&
  css.includes('font-family: "Playfair Display"') &&
  fs.existsSync(path.join(root, "assets/fonts/PlayfairDisplay-Medium.ttf")));

function makeDom(seed) {
  const dom = new JSDOM(html, { url: "https://smritighor.test/", runScripts: "dangerously", pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  Object.entries(seed || {}).forEach(([k, v]) => dom.window.localStorage.setItem(k, v));
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  return dom;
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
function pointer(window, el, type, x, y) {
  el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
}
async function openEditor(dom, id) {
  const w = dom.window;
  w.location.hash = `#editor/${id}`;
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  await until(() => !w.document.querySelector("#editorView").classList.contains("hidden"));
  await sleep(80);
}
const OWNER = { name: "Nur Mohammod", email: "nurmohammod346@gmail.com" };
const TPL = "frame-a4-anniversary-hero-vertical";
const ALL = ["Great Vibes", "Italianno", "Allura", "Dancing Script", "Pacifico",
  "Fredoka", "Baloo 2", "Poppins", "Quicksand", "Playfair Display", "Hind Siliguri"];

(async () => {
  const dom = makeDom({ "smritighor-user": JSON.stringify(OWNER) });
  const d = dom.window.document;
  const w = dom.window;
  await openEditor(dom, TPL);
  const draft = () => (JSON.parse(w.localStorage.getItem("smritighor_state_v2") || "{}").drafts || {})[TPL] || {};

  // --- admin Aa panel list ---
  const nameEl = d.querySelector("#previewStage .four-name");
  pointer(w, nameEl, "pointerdown", 200, 200);
  pointer(w, d, "pointerup", 200, 200);
  const bar = d.querySelector("#adminTextToolbar");
  const aaBtn = bar.querySelector('[data-att="font"]');
  check("Aa is a custom dropdown button", Boolean(aaBtn) && aaBtn.tagName === "BUTTON");
  click(aaBtn);
  let menu = d.querySelector(".font-dd-menu");
  check("font menu opens", Boolean(menu));
  const items = Array.from(menu.querySelectorAll(".font-dd-item"));
  check("all 11 fonts listed in order",
    items.map((i) => i.dataset.fontName).join("|") === ALL.join("|"));
  check("every name written in its own font",
    items.every((i) => {
      const label = i.querySelector(".font-dd-name");
      return label.textContent === i.dataset.fontName &&
        label.style.fontFamily.includes(i.dataset.fontName);
    }));
  check("✓ on the current font only",
    items.filter((i) => i.querySelector(".font-dd-check").textContent === "✓").length === 1 &&
    menu.querySelector(".font-dd-item.is-current .font-dd-check").textContent === "✓");
  click(items.find((i) => i.dataset.fontName === "Pacifico"));
  await sleep(50);
  check("picking Pacifico applies + closes menu",
    draft().textStyles["four-name"].font === "Pacifico" && !d.querySelector(".font-dd-menu"));
  click(aaBtn);
  menu = d.querySelector(".font-dd-menu");
  check("✓ moved to Pacifico",
    menu.querySelector('.font-dd-item[data-font-name="Pacifico"] .font-dd-check').textContent === "✓");
  click(aaBtn);
  check("Aa again closes menu", !d.querySelector(".font-dd-menu"));

  // --- font-role rows use the same styled list ---
  const group = d.querySelector("#fontRoleControlGroup");
  check("font-role group visible (admin)", !group.classList.contains("hidden"));
  const scriptBtn = d.querySelector("#fontRoleScript .font-dd-btn");
  check("role button shows current font in its own style",
    Boolean(scriptBtn) &&
    scriptBtn.querySelector(".font-dd-name").style.fontFamily.includes("Great Vibes"));
  click(scriptBtn);
  menu = d.querySelector(".font-dd-menu");
  const roleItems = Array.from(menu.querySelectorAll(".font-dd-item"));
  check("script role list, each name in its own font",
    roleItems.length === 5 && roleItems.every((i) =>
      i.querySelector(".font-dd-name").style.fontFamily.includes(i.dataset.fontName)));
  click(roleItems.find((i) => i.dataset.fontName === "Allura"));
  await sleep(50);
  const overrides = JSON.parse(w.localStorage.getItem("smritighor_font_overrides") || "{}");
  check("role pick saved as override", overrides[TPL] && overrides[TPL].script === "Allura");
  check("role button now Allura in Allura style",
    d.querySelector("#fontRoleScript .font-dd-name").textContent === "Allura" &&
    d.querySelector("#fontRoleScript .font-dd-name").style.fontFamily.includes("Allura"));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
