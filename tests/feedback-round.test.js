/* Smritighor — feedback round (owner voice calls, 2026-12-03) checks.
   Run: NODE_PATH=/tmp/smriti-test/node_modules node tests/feedback-round.test.js
   Covers: (1) the two preview buttons "ছবি দেখুন" / "এখানে এডিট করুন"
   — apart on two sides, small, NOT bold, brand-blue text, eye icon
   colour unchanged; (2) back-to-templates as a plain text link (no
   button chrome); (3) the editor has NO step boxes at all (text/info
   form, বাংলা ফন্ট, প্রিন্ট সাইজ, ফ্রেম রঙ/থিম all removed, both
   modes) — editing is direct on the design; (4) smaller field fonts
   in the small Bangla font (text popup fields); (5) edit popup — the
   tap-to-edit header line opposite the ✕, no edit button inside, text
   tap opens its own popup and returns, zoom buttons work; (6) "ছবি
   দেখুন" pure view popup — design only, no text/instruction, fixed
   glossy ✕ outside the stage, wheel zoom + drag pan; (7) date wheel
   picker INSIDE the text popup — দিন/মাস/বছর wheels feed draft.date
   (BR Day calendar follows), the year grid jumps far back (1997) in
   one tap; (8) photo-edit double-tap upload + slot-ratio edit box;
   (9) layout round 2 (owner, 2026-12-03 ~03:36–03:37, final form):
   the category•size + name line moves DOWN beside the "ফাইলের মূল্য"
   checkout box; the two buttons move DOWN into the removed টিপস
   strip below the preview, on a BLACK bar — text/icons WHITE so
   they read on black (owner asked black+black; visibility wins);
   the equal white preview surround is REMOVED after all (his latest
   word) — designs fill the preview edge to edge; the button font
   stays the previous round's (বাছাই করুন font switch cancelled);
   (10) occasion-banner round (owner, 2026-12-15 ~16:13): the
   bottom-bar banner names are occasions he picked — ছবি: সব,
   জন্মদিন, বিয়ে, বিবাহবার্ষিকী, পরিবার (no বেবি); ভিডিও: জন্মদিন,
   বিয়ে, চিঠি, দাওয়াত — replacing রিয়েল ছবি/AI ছবি and ছবি/ভিডিও
   স্লাইডশো; the banner filters the mosaic by occasion, an
   occasion with no design yet (বিবাহবার্ষিকী) shows its শীঘ্রই
   আসছে line, old persisted selects fall back to the defaults;
   cards show each design's
   native size ratio and open at that size; (11) header round
   (owner, 2026-12-15 ~02:13): ছবির ফ্রেম / শুভেচ্ছা are two
   separate buttons centred in the header (no joined pill), brand
   tagline removed (icon + স্মৃতিঘর only), gallery/grid icon in
   both bottom bars (ছবি opens the infinite gallery wall, ভিডিও
   opens the dark mosaic collage — both after his reference
   effects), category chips
   centred in one row with sideways
   scroll on mobile (no wrap, no visible scrollbar). */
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
  while (Date.now() - start < timeout) {
    if (fn()) return true;
    await sleep(50);
  }
  return fn();
}
const cssBlock = (re) => {
  const m = css.match(re);
  return m ? m[0] : "";
};

console.log("== Static: two buttons + back link + field fonts ==");
{
  const li = cssBlock(/\.live-indicator \{[^}]*\}/);
  check("buttons not bold", /font-weight: 400;/.test(li));
  check("buttons text white on the black bar", /color: #ffffff;/.test(li) && !/color: var\(--primary\);/.test(li));
  check("button bar background is black", /\.preview-header \{[^}]*background: #000000;/.test(css));
  check("buttons small (0.8rem)", /font-size: 0\.8rem;/.test(li));
  check("buttons keep previous font (no বাছাই করুন switch)", /font: inherit;/.test(li));
  check("eye icon white on the black bar", /\.eye-icon \{[^}]*color: #ffffff;/.test(css));
  check("edit button has a white pencil icon",
    html.includes('class="edit-icon"') && /id="editDesignBtn"[\s\S]{0,500}<svg/.test(html) &&
    /\.edit-icon \{[^}]*color: #ffffff;/.test(css));
  check("buttons moved below the preview stage",
    html.indexOf('id="previewStage"') < html.indexOf('id="viewDesignBtn"') &&
    html.indexOf('id="previewStage"') < html.indexOf('id="editDesignBtn"'));
  check("editor tips line removed", !html.includes('id="frameDragHint"') && !js.includes("frameDragHint"));
  check("meta line moved down beside the checkout box",
    html.indexOf('class="editor-meta"') > html.indexOf('class="editor-controls-card"') &&
    html.indexOf('class="editor-meta"') < html.indexOf('class="checkout-box"'));
  check("meta line no longer under the back link",
    html.indexOf('class="editor-meta"') > html.indexOf('class="editor-layout"'));
  check("view button markup", html.includes('id="viewDesignBtn"') && html.includes("<span>ছবি দেখুন</span>"));
  check("edit button markup", html.includes('id="editDesignBtn"') && html.includes("<span>ঠিক আছে</span>"));
  check("old single button gone", !html.includes('id="designViewToggle"') && !html.includes("ছবি দেখতে এখানে ক্লিক করুন"));
  check("header spreads the buttons apart", /\.preview-header \{[^}]*justify-content: space-between;/.test(css));
  const back = cssBlock(/\.btn-back \{[^}]*\}/);
  check("back link has no border", /border: none;/.test(back));
  check("back link has no filled background", /background: transparent;/.test(back));
  check("back link has no shadow", /box-shadow: none;/.test(back));
  check("back link keeps padding (tap target)", /padding: 7px 13px;/.test(back));
  check("field label smaller", /\.field label \{[^}]*font-size: 0\.8rem;/.test(css));
  const fi = cssBlock(/\.field input,\s*\.field textarea \{[^}]*\}/);
  check("field inputs smaller", /font-size: 0\.88rem;/.test(fi));
  check("field inputs use small Bangla font", /font-family: "Noto Sans Bengali"/.test(fi));
}

console.log("== Static: no editor steps; popups + wheels markup ==");
check("no step markup left in HTML",
  !html.includes('id="textControlHeading"') && !html.includes('id="inputName"') &&
  !html.includes('id="inputDate"') && !html.includes('id="inputMessage"') &&
  !html.includes('id="fontControlGroup"') && !html.includes('id="printSizeControlGroup"') &&
  !html.includes('id="themeSwatches"') && !html.includes('id="previewSizeTag"') &&
  !html.includes('id="presetMessageChips"') && !html.includes('id="detailFieldsContainer"'));
check("no step wiring left in JS",
  !js.includes("inputName") && !js.includes("themeSwatches") && !js.includes("presetMessageChips"));
check("edit popup header line in HTML (plain <p>, not a heading)", html.includes('<p id="designViewTitle">যেকোনো ছবিতে বা লেখায় ট্যাপ করলে সেই ছবি ও লেখা এডিট বা বদলানো যাবে</p>'));
check("instruction line in a normal small font", /#designViewTitle \{[^}]*font-size: 0\.85rem;[^}]*font-weight: 400;/.test(css));
check("NO zoom controls in edit popup (owner removed +/−/%)",
  !html.includes('id="designViewZoom"') && !html.includes('id="designViewZoomLabel"') &&
  !js.includes("designViewZoomIn") && !js.includes("designViewZoomLabel"));
check("pinch zoom still wired in the edit popup", js.includes("setDesignViewZoom(designViewZoomFactor * (dist / dvPinchDist))"));
check("text edit popup in HTML", html.includes('id="textEditModal"') && html.includes('id="textEditInput"') && html.includes('id="textEditDoneBtn"'));
check("popup text layers receive taps", /\.design-view-stage \.pdfa4-name,\s*\.design-view-stage \.brday-name,\s*\.design-view-stage \.brday-message,\s*\.design-view-stage \.leaf-text \{\s*pointer-events: auto;/.test(css));
check("NO missing-field chips in edit popup (owner removed যোগ করুন)",
  !html.includes('id="designViewMissing"') && !js.includes("renderDesignViewMissing") && !js.includes("dv-missing-chip"));
check("black palette kept in JS (designs untouched)", /black: \{ bg: "#101010"/.test(js));
check("wheels markup in HTML", html.includes('id="wheelDay"') && html.includes('id="wheelMonth"') && html.includes('id="wheelYear"') && html.includes('id="yearJumpBtn"') && html.includes('id="yearGrid"'));
check("wheels live inside the text popup",
  html.indexOf('id="textEditModal"') < html.indexOf('id="wheelDay"') &&
  html.indexOf('id="wheelDay"') < html.indexOf('id="textEditDoneBtn"'));
check("wheel geometry in CSS", /\.wheel-item \{[^}]*height: 34px;/.test(css) && /\.wheel \{[^}]*padding: 68px 0;/.test(css));
check("wheel JS constants", js.includes("const DATE_WHEEL_ITEM_H = 34;") && js.includes("const DATE_WHEEL_YEAR_MIN = 1950;") && js.includes("const DATE_WHEEL_YEAR_MAX = 2030;"));
check("wheel + text-popup functions wired", js.includes("function initDateWheelPicker(") && js.includes("function syncDateWheelPicker(") && js.includes("function composeWheelDate(") && js.includes("function openTextEditPopup("));
check("photo-edit box takes the slot ratio", js.includes("photoEditBox.style.aspectRatio") && js.includes("measureSlotBox(slotIndex)"));

console.log("== Static: pure view popup ==");
check("pure view markup", html.includes('id="pureViewModal"') && html.includes('id="pureViewStage"') && html.includes('id="closePureViewBtn"'));
check("pure view JS wired", js.includes("function openPureView(") && js.includes("function renderPureViewClone(") && js.includes("function setPureViewZoom("));
check("pure view ✕ fixed on the modal (absolute, outside stage)", /\.pure-view-close \{[^}]*position: absolute;/.test(css));
check("pure view light shade backdrop", /\.pure-view-backdrop \{[^}]*background: rgba\(226, 232, 240/.test(css));
check("pure view stage gesture-isolated", /\.pure-view-stage \{[^}]*touch-action: none;/.test(css));

console.log("== Static: editor heading, preview surround removed, square frame ==");
check("editor title smaller", /\.editor-title \{[^}]*font-size: 1\.12rem;/.test(css));
{
  const ps = cssBlock(/\.preview-stage \{[^}]*\}/);
  check("preview surround removed (no padding)", /padding: 0;/.test(ps));
  check("preview surround removed (no white bg)", !/background: #ffffff;/.test(ps));
  check("preview sheet fills the stage edge to edge", /\.preview-stage \.artwork-sheet \{[^}]*max-width: none;/.test(css));
  check("no desktop surround padding either", !/\.preview-stage \{\s*padding: 24px;/.test(css));
}
check("preview + popup sheets square-cornered",
  /\.preview-stage \.artwork-sheet,\s*\.design-view-stage \.artwork-sheet \{\s*border-radius: 0;/.test(css));
check("editor preview card: top corners square, bottom keeps rounding",
  /\.preview-card \{[^}]*border-radius: 0 0 var\(--radius-md\) var\(--radius-md\);/.test(css));
check("pure view design square-cornered and borderless (no red line)",
  /\.pure-view-stage \.artwork-sheet \{[^}]*border: none;[^}]*border-radius: 0;/.test(css));
check("pure view fit keeps a left/right gap (stage padding subtracted)",
  js.includes("stagePadX") && js.includes("getComputedStyle(pureViewStage)"));
check("double-tap upload wired in photo editor",
  js.includes('photoEditBox.addEventListener("dblclick"') && js.includes("triggerPhotoUpload"));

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
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
function tap(window, el) {
  const opts = { bubbles: true, clientX: 40, clientY: 40 };
  el.dispatchEvent(new window.MouseEvent("pointerdown", opts));
  el.dispatchEvent(new window.MouseEvent("pointerup", opts));
}
function ptr(window, el, type, x, y, pointerId) {
  const ev = new window.MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
  if (pointerId !== undefined) {
    Object.defineProperty(ev, "pointerId", { value: pointerId });
  }
  el.dispatchEvent(ev);
}
const editorSheetOutside = (d, cls) =>
  [...d.querySelectorAll(`.artwork-sheet.${cls}`)].find((s) => s.closest("#editorView"));
async function openCard(dom, sizeCode, id) {
  // Gallery-first (2026-12-15 afternoon): no grid cards — open
  // the template through its #editor/<id> deep link instead.
  const w = dom.window;
  w.location.hash = `#editor/${id}`;
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  await until(() => !w.document.querySelector("#editorView").classList.contains("hidden"));
}
const ITEM_H = 34;
function setWheel(w, idx) {
  w.scrollTop = idx * ITEM_H;
  w.dispatchEvent(new w.ownerDocument.defaultView.Event("scroll", { bubbles: true }));
}
const persistedDraft = (dom, id) => {
  const st = JSON.parse(dom.window.localStorage.getItem("smritighor_state_v2") || "{}");
  return st.drafts && st.drafts[id];
};
// A date inside the edit popup is reachable ONLY through its own
// element or its details cell — the missing-field chips were removed
// at the owner's word (2026-12-03).
function findDateEntry(d) {
  return (
    d.querySelector('#designViewStage [data-detail-key="date"] .details-icon-value') ||
    d.querySelector('#designViewStage [data-detail-key="date"]') ||
    d.querySelector('#designViewStage .artwork-date')
  );
}
async function openDatePopup(dom) {
  const d = dom.window.document;
  const entry = findDateEntry(d);
  if (!entry) return false;
  click(entry);
  return until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
}

(async () => {
  console.log("== DOM public mode: no steps in the editor ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    check("no form fields in the editor (public)",
      !d.querySelector("#inputName") && !d.querySelector("#inputDate") && !d.querySelector("#inputMessage"));
    check("no font/print/theme steps (public)",
      !d.querySelector("#fontControlGroup") && !d.querySelector("#printSizeControlGroup") && !d.querySelector("#themeSwatches"));
    check("no size tag next to the buttons", !d.querySelector("#previewSizeTag"));

    // The PDF A4 design itself carries NO date text (its only live
    // text is the name) — so under the owner's tap-the-text-only rule
    // (2026-12-03) its popup offers no date entry at all. The date
    // used to be reachable through the removed "তারিখ যোগ করুন" chip
    // (flagged in NOTES).
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("pdfa4 popup offers no date entry (design has no date text)", !findDateEntry(d));
    click(d.querySelector("#closeDesignViewBtn"));
  }

  console.log("== DOM public mode: wheels live in the text popup (collage date) ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-collage-4");
    await until(() => editorSheetOutside(d, "has-print-size"));
    // Open the EDIT popup and reach the date through the design.
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    const dateOk = await openDatePopup(dom);
    check("date entry exists in the edit popup", dateOk);
    if (dateOk) {
      check("wheels visible for a date", !d.querySelector("#textEditWheels").classList.contains("hidden"));
      check("typed input hidden for a date", d.querySelector("#textEditInput").classList.contains("hidden"));
      const wheelDay = d.querySelector("#wheelDay");
      const wheelMonth = d.querySelector("#wheelMonth");
      const wheelYear = d.querySelector("#wheelYear");
      check("wheels built (31/12/81 items)",
        wheelDay.children.length === 31 && wheelMonth.children.length === 12 && wheelYear.children.length === 81);
      setWheel(wheelDay, 14 - 1);
      setWheel(wheelMonth, 1); // ফেব্রুয়ারি
      setWheel(wheelYear, 2027 - 1950);
      const readout = await until(() => d.querySelector("#textEditDatePreview").textContent === "১৪ ফেব্রুয়ারি ২০২৭", 3000);
      check("wheels compose the date readout", readout);
      click(d.querySelector("#textEditDoneBtn"));
      const saved = await until(() =>
        d.querySelector("#textEditModal").classList.contains("hidden") &&
        !d.querySelector("#designViewModal").classList.contains("hidden") &&
        persistedDraft(dom, "frame-a4-collage-4") &&
        persistedDraft(dom, "frame-a4-collage-4").date === "১৪ ফেব্রুয়ারি ২০২৭", 3000);
      check("সম্পন্ন saves the wheel date and returns to the edit popup", saved);

      // Year grid: one tap jumps far back.
      const again = await openDatePopup(dom);
      check("date popup reopens", again);
      if (again) {
        click(d.querySelector("#yearJumpBtn"));
        check("year grid opens", !d.querySelector("#yearGrid").classList.contains("hidden"));
        check("year grid covers 1950–2030", d.querySelectorAll("#yearGridList .year-grid-btn").length === 81);
        click(d.querySelector('.year-grid-btn[data-year="1997"]'));
        check("year grid closes on pick", d.querySelector("#yearGrid").classList.contains("hidden"));
        const jumped = await until(() => d.querySelector("#textEditDatePreview").textContent === "১৪ ফেব্রুয়ারি ১৯৯৭", 3000);
        check("year grid pick composes 1997", jumped);
        click(d.querySelector("#textEditDoneBtn"));
        const saved2 = await until(() =>
          persistedDraft(dom, "frame-a4-collage-4") &&
          persistedDraft(dom, "frame-a4-collage-4").date === "১৪ ফেব্রুয়ারি ১৯৯৭", 3000);
        check("1997 saved into draft.date", saved2);
      }
    }
    click(d.querySelector("#closeDesignViewBtn"));
  }

  console.log("== DOM public mode: edit popup has no controls under the design; text editing ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("edit popup header is the instruction line",
      d.querySelector("#designViewTitle").textContent === "যেকোনো ছবিতে বা লেখায় ট্যাপ করলে সেই ছবি ও লেখা এডিট বা বদলানো যাবে");
    check("pure view stays closed", d.querySelector("#pureViewModal").classList.contains("hidden"));
    check("nothing under the design: no zoom controls, no chips row",
      !d.querySelector("#designViewZoom") && !d.querySelector("#designViewZoomLabel") &&
      !d.querySelector("#designViewMissing") &&
      !d.querySelector("#designViewModal .dv-missing-chip"));
    check("the design itself is in the popup", Boolean(d.querySelector("#designViewStage .design-view-scale")));

    const nameEl = d.querySelector("#designViewStage .pdfa4-name");
    check("popup clone has the name text", Boolean(nameEl));
    if (nameEl) {
      // Seed a known name first so the prefill check is deterministic.
      click(nameEl);
      await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("wheels hidden for a name", d.querySelector("#textEditWheels").classList.contains("hidden"));
      d.querySelector("#textEditArea").value = "আগের নাম";
      click(d.querySelector("#textEditDoneBtn"));
      await until(() => d.querySelector("#textEditModal").classList.contains("hidden"));
      const nameEl2 = d.querySelector("#designViewStage .pdfa4-name");
      click(nameEl2);
      const tOpen = await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("text tap opens its own popup", tOpen);
      check("text popup prefilled with current name", d.querySelector("#textEditArea").value === "আগের নাম");
      d.querySelector("#textEditArea").value = "টেস্ট নাম";
      click(d.querySelector("#textEditDoneBtn"));
      const tDone = await until(() =>
        d.querySelector("#textEditModal").classList.contains("hidden") &&
        !d.querySelector("#designViewModal").classList.contains("hidden"));
      check("saving returns to the edit popup", tDone);
      check("draft name updated", persistedDraft(dom, "frame-a4-pdf-fullpage").name === "টেস্ট নাম");
      check("popup clone shows the new name",
        d.querySelector("#designViewStage .pdfa4-name").textContent.includes("টেস্ট নাম"));
    }
    click(d.querySelector("#closeDesignViewBtn"));
  }

  console.log("== DOM public mode: pure view popup ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    const viewBtn = d.querySelector("#viewDesignBtn");
    const editBtn = d.querySelector("#editDesignBtn");
    check("two separate buttons, view first / edit second",
      viewBtn && editBtn && viewBtn !== editBtn &&
      viewBtn.compareDocumentPosition(editBtn) & w.Node.DOCUMENT_POSITION_FOLLOWING);
    click(viewBtn);
    const pvOpen = await until(() => !d.querySelector("#pureViewModal").classList.contains("hidden"));
    check("ছবি দেখুন opens the pure view", pvOpen);
    check("edit popup stays closed", d.querySelector("#designViewModal").classList.contains("hidden"));
    check("pure view shows the design", Boolean(d.querySelector("#pureViewStage .pure-view-scale")));
    check("pure view has NO instruction text",
      !d.querySelector("#pureViewModal").textContent.includes("যেকোনো ছবিতে") &&
      !d.querySelector("#pureViewModal h3"));
    const closeBtn = d.querySelector("#closePureViewBtn");
    check("✕ is a direct child of the modal (fixed, not in the stage)",
      closeBtn.parentElement === d.querySelector("#pureViewModal") &&
      !d.querySelector("#pureViewStage").contains(closeBtn));
    check("body scroll locked behind pure view", d.body.style.position === "fixed");
    // Wheel zoom grows the design generously.
    const stage = d.querySelector("#pureViewStage");
    const wrapA = d.querySelector("#pureViewStage .pure-view-scale");
    const wA = parseInt(wrapA.style.width, 10);
    const wheelEv = new w.Event("wheel", { bubbles: true, cancelable: true });
    wheelEv.deltaY = -240;
    stage.dispatchEvent(wheelEv);
    const wrapB = d.querySelector("#pureViewStage .pure-view-scale");
    check("wheel zoom grows the design", parseInt(wrapB.style.width, 10) > wA);
    // Drag pans through the stage's own scrolling.
    ptr(w, stage, "pointerdown", 200, 100);
    ptr(w, stage, "pointermove", 150, 100);
    check("drag pans the zoomed design", stage.scrollLeft === 50);
    ptr(w, stage, "pointerup", 150, 100);
    click(closeBtn);
    check("✕ closes the pure view", d.querySelector("#pureViewModal").classList.contains("hidden"));
    check("body scroll unlocked after close", d.body.style.position === "");
  }

  console.log("== DOM public mode: BR Day — name tap edits the name; calendar shows the date ==");
  {
    // NOTE (owner, 2026-12-03): the BR Day design renders its name and
    // message as separate texts (.brday-name / .brday-message), but the
    // DATE exists only as the calendar (heart on the birth day) — there
    // is no date text to tap. Its only entry in this popup was the
    // "তারিখ যোগ করুন" chip, removed at the owner's word along with all
    // the chips, so the BR Day date is no longer editable inside the
    // popup (flagged in NOTES for his decision). The wheels themselves
    // are covered by the collage + wish date sections.
    const dom = makeDom(null);
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-brday-calendar");
    await until(() => editorSheetOutside(d, "is-brday-calendar"));
    d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
    await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("no chips row in the BR Day popup either", !d.querySelector("#designViewMissing"));
    const nameLine = d.querySelector("#designViewStage .brday-name");
    check("popup clone has the name text", Boolean(nameLine));
    if (nameLine) {
      click(nameLine);
      const tOpen = await until(() => !d.querySelector("#textEditModal").classList.contains("hidden"));
      check("nameline tap opens the name popup", tOpen);
      check("name popup prefilled with the current name", d.querySelector("#textEditArea").value === "Rubel Ahmed");
      d.querySelector("#textEditArea").value = "টেস্ট রুবেল";
      click(d.querySelector("#textEditDoneBtn"));
      const tDone = await until(() =>
        d.querySelector("#textEditModal").classList.contains("hidden") &&
        !d.querySelector("#designViewModal").classList.contains("hidden"));
      check("saving returns to the edit popup", tDone);
      check("draft name updated", persistedDraft(dom, "frame-a4-brday-calendar").name === "টেস্ট রুবেল");
    }
    click(d.querySelector("#closeDesignViewBtn"));
    const calOk = await until(() => {
      const t = editorSheetOutside(d, "is-brday-calendar");
      const marked = t && t.querySelector(".brday-cal-day.is-marked");
      // The owner's artwork design prints the day in Latin numerals;
      // the seeded date is ১৭ অক্টোবর ২০২৫.
      return marked && marked.textContent.includes("17") && marked.querySelector(".brday-cal-heart");
    }, 3000);
    check("calendar still marks the birth day (17, heart-marked)", Boolean(calOk));
  }

  console.log("== DOM public mode: photo editor double-tap opens upload ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    const sheet = await until(() => editorSheetOutside(d, "is-pdf-fullpage")) ? editorSheetOutside(d, "is-pdf-fullpage") : null;
    check("editor sheet renders", Boolean(sheet));
    if (sheet) {
      tap(w, sheet.querySelectorAll(".photo-slot-box")[0]);
      const opened = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("photo editor opens", opened);
      let uploadClicks = 0;
      d.querySelector("#photoEditFileInput").addEventListener("click", () => { uploadClicks += 1; });
      const box = d.querySelector("#photoEditBox");
      tap(w, box);
      await sleep(80);
      check("single tap does not open upload", uploadClicks === 0);
      tap(w, box);
      const up = await until(() => uploadClicks >= 1, 2000);
      check("double-tap opens change/upload", up);
      click(d.querySelector("#photoDoneBtn"));
    }
  }

  console.log("== DOM public mode: photo-edit box follows the slot ratio ==");
  {
    const dom = makeDom(null);
    const d = dom.window.document;
    const w = dom.window;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    const sheet = await until(() => editorSheetOutside(d, "is-pdf-fullpage")) ? editorSheetOutside(d, "is-pdf-fullpage") : null;
    check("editor sheet renders (ratio)", Boolean(sheet));
    if (sheet) {
      // jsdom has no layout: stub the live slots' measured sizes —
      // hero = full-page portrait, window slot = the design's 82x96.
      const stubSize = (el, sw, sh) => {
        Object.defineProperty(el, "clientWidth", { configurable: true, get: () => sw });
        Object.defineProperty(el, "clientHeight", { configurable: true, get: () => sh });
      };
      const ratioOf = () =>
        (d.querySelector("#photoEditBox").style.aspectRatio || "").replace(/\s/g, "");
      let boxes = sheet.querySelectorAll(".photo-slot-box");
      stubSize(boxes[1], 82, 96);
      tap(w, boxes[1]);
      const opened1 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("window slot editor opens", opened1);
      check("edit box ratio = window slot ratio (82/96)", ratioOf() === "82/96");
      click(d.querySelector("#photoDoneBtn"));
      await until(() => d.querySelector("#photoEditModal").classList.contains("hidden"));
      boxes = editorSheetOutside(d, "is-pdf-fullpage").querySelectorAll(".photo-slot-box");
      stubSize(boxes[0], 100, 141);
      tap(w, boxes[0]);
      const opened0 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("hero slot editor opens", opened0);
      check("edit box ratio = hero slot ratio (100/141)", ratioOf() === "100/141");
      click(d.querySelector("#photoDoneBtn"));
    }
  }

  console.log("== DOM admin mode: steps gone there too; admin tools stay ==");
  {
    const dom = makeDom({ name: "Nur", email: "nurmohammod346@gmail.com" });
    const d = dom.window.document;
    await openCard(dom, "A4", "frame-a4-pdf-fullpage");
    await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
    check("no step boxes in সাজানো mode either",
      !d.querySelector("#fontControlGroup") && !d.querySelector("#printSizeControlGroup") &&
      !d.querySelector("#themeSwatches") && !d.querySelector("#inputName"));
    check("design upload group visible (admin)", !d.querySelector("#designUploadGroup").classList.contains("hidden"));
  }

  console.log("== Static: live-verification fix round (2026-12-03) ==");
check("pure view zoom buttons markup", html.includes('id="pureViewZoomIn"') && html.includes('id="pureViewZoomOut"'));
check("pure view zoom buttons glossy like the ✕", /\.pure-view-zoom-btn \{[^}]*border-radius: 50%;/.test(css) && /\.pure-view-zoom \{[^}]*position: absolute;/.test(css));
check("pure view dblclick zoom wired", js.includes('pureViewStage.addEventListener("dblclick"'));
check("design popup card really 920px wide", /#designViewModal \.design-view-card \{\s*max-width: 920px;/.test(css));
check("popups measure the clone in place", js.includes("clone.offsetHeight") && js.includes("const trueH"));
check("design-view wrap centres with margin auto", /\.design-view-scale \{[^}]*margin: auto;/.test(css));
check("wish slides wired in the edit popup", js.includes('clone.querySelectorAll(".slideshow-item")') && js.includes('clone.querySelectorAll(".slide-dot")'));
check("photo editor accepts wishes", js.includes('tpl.category !== "frame" && tpl.category !== "wish"') && js.includes("function photoEditorIsWish("));
check("wheel date comes from committed state", js.includes("function syncWheelStateFromScroll(") && js.includes("wheelsChangedFromInitial()"));

async function openWishEditor(dom, id) {
  const d = dom.window.document;
  click(d.querySelector('[data-nav="wishes-invites"]'));
  dom.window.location.hash = `#editor/${id}`;
  dom.window.dispatchEvent(new dom.window.HashChangeEvent("hashchange"));
  return until(() => editorSheetOutside(d, "is-wish"));
}

console.log("== DOM public mode: wish slide photos are tap-to-edit ==");
{
  const dom = makeDom(null);
  const d = dom.window.document;
  const BN = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const bn = (n) => String(n).split("").map((c) => BN[Number(c)] ?? c).join("");
  const opened = await openWishEditor(dom, "birthday-classic");
  check("wish editor opens", Boolean(opened));
  d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
  await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
  const slides = [...d.querySelectorAll("#designViewStage .slideshow-item")];
  check("edit popup clone holds all 3 slides", slides.length === 3);
  const activeIdx = slides.findIndex((s) => s.classList.contains("active"));
  check("one slide is active in the popup", activeIdx >= 0);
  if (activeIdx >= 0) {
    click(slides[activeIdx].querySelector("img") || slides[activeIdx]);
    const peOpen = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
    check("tapping the slide photo opens the photo editor", peOpen);
    check("photo editor targets that slide",
      d.querySelector("#photoEditTitle").textContent.includes(`ছবি ${bn(activeIdx + 1)}`));
    check("photo editor shows the slide photo",
      (d.querySelector("#photoEditImg").getAttribute("src") || "").length > 0);
    click(d.querySelector("#photoDoneBtn"));
    const back = await until(() =>
      d.querySelector("#photoEditModal").classList.contains("hidden") &&
      !d.querySelector("#designViewModal").classList.contains("hidden"));
    check("সম্পন্ন returns to the edit popup", back);
    // Reach slide 2/3 through the dots, then tap that slide too.
    const otherIdx = (activeIdx + 1) % slides.length;
    const dots = d.querySelectorAll("#designViewStage .slide-dot");
    check("clone dots present", dots.length === slides.length);
    if (dots.length === slides.length) {
      click(dots[otherIdx]);
      const slides2 = [...d.querySelectorAll("#designViewStage .slideshow-item")];
      check("dot switches the visible slide", slides2[otherIdx].classList.contains("active"));
      click(slides2[otherIdx].querySelector("img") || slides2[otherIdx]);
      const pe2 = await until(() => !d.querySelector("#photoEditModal").classList.contains("hidden"));
      check("tapping slide 2/3 opens its photo editor", pe2);
      check("photo editor targets the tapped slide", d.querySelector("#photoEditTitle").textContent.includes(`ছবি ${bn(otherIdx + 1)}`));
      click(d.querySelector("#photoDoneBtn"));
      await until(() => d.querySelector("#photoEditModal").classList.contains("hidden"));
    }
  }
  click(d.querySelector("#closeDesignViewBtn"));
}

console.log("== DOM public mode: date wheels prefill; untouched save keeps the date ==");
{
  const dom = makeDom(null);
  const d = dom.window.document;
  await openWishEditor(dom, "birthday-classic");
  d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
  await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
  const dateOk = await openDatePopup(dom);
  check("wish date entry exists in the edit popup", dateOk);
  if (dateOk) {
    check("wheels visible for the wish date", !d.querySelector("#textEditWheels").classList.contains("hidden"));
    const readout0 = await until(() => d.querySelector("#textEditDatePreview").textContent === "১৮ ডিসেম্বর ২০২৬", 3000);
    check("wheels prefill from the design's current date", readout0);
    // Simulate the live-browser failure behind the defect: scroll
    // offsets set on the still-hidden popup are lost, leaving every
    // wheel at the top. The committed state must survive that.
    await sleep(150);
    ["#wheelDay", "#wheelMonth", "#wheelYear"].forEach((sel) => { d.querySelector(sel).scrollTop = 0; });
    click(d.querySelector("#textEditDoneBtn"));
    const kept = await until(() =>
      d.querySelector("#textEditModal").classList.contains("hidden") &&
      persistedDraft(dom, "birthday-classic") &&
      persistedDraft(dom, "birthday-classic").date === "১৮ ডিসেম্বর ২০২৬ • সন্ধ্যা ৭টা", 3000);
    check("সম্পন্ন without touching the wheels leaves the date unchanged", kept);
    // A real wheel change still saves the composed date.
    const again = await openDatePopup(dom);
    check("date popup reopens (prefill test)", again);
    if (again) {
      setWheel(d.querySelector("#wheelDay"), 20 - 1);
      const readout1 = await until(() => d.querySelector("#textEditDatePreview").textContent === "২০ ডিসেম্বর ২০২৬", 3000);
      check("wheel change composes the new date", readout1);
      click(d.querySelector("#textEditDoneBtn"));
      const savedNew = await until(() =>
        persistedDraft(dom, "birthday-classic") &&
        persistedDraft(dom, "birthday-classic").date === "২০ ডিসেম্বর ২০২৬", 3000);
      check("changed wheels save the composed date", savedNew);
    }
  }
  click(d.querySelector("#closeDesignViewBtn"));
}

console.log("== DOM public mode: pure view +/− buttons and double-click zoom ==");
{
  const dom = makeDom(null);
  const d = dom.window.document;
  const w = dom.window;
  await openCard(dom, "A4", "frame-a4-pdf-fullpage");
  await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
  click(d.querySelector("#viewDesignBtn"));
  await until(() => !d.querySelector("#pureViewModal").classList.contains("hidden"));
  const wrapW = () => parseInt(d.querySelector("#pureViewStage .pure-view-scale").style.width, 10);
  const base = wrapW();
  check("pure view starts at fit size", base > 0);
  click(d.querySelector("#pureViewZoomIn"));
  check("+ button zooms in", wrapW() > base);
  click(d.querySelector("#pureViewZoomOut"));
  check("− button zooms back out", wrapW() === base);
  const stage = d.querySelector("#pureViewStage");
  stage.dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true }));
  check("double-click zooms in", wrapW() > base);
  stage.dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true }));
  check("double-click again returns to fit", wrapW() === base);
  click(d.querySelector("#closePureViewBtn"));
}

console.log("== DOM public mode: edit popup pinch zoom still works (controls gone) ==");
{
  // The +/−/% controls were removed at the owner's word (2026-12-03);
  // pinch zoom inside the popup is independent of them and stays.
  const dom = makeDom(null);
  const d = dom.window.document;
  const w = dom.window;
  await openCard(dom, "A4", "frame-a4-pdf-fullpage");
  await until(() => editorSheetOutside(d, "is-pdf-fullpage"));
  d.querySelector("#previewStage").dispatchEvent(new dom.window.MouseEvent("dblclick",{bubbles:true}));
  await until(() => !d.querySelector("#designViewModal").classList.contains("hidden"));
  const stage = d.querySelector("#designViewStage");
  const wrapW = () => parseInt(d.querySelector("#designViewStage .design-view-scale").style.width, 10);
  const w0 = wrapW();
  check("edit popup design fits on open", w0 > 0);
  const pev = (type, id, x, y) => {
    const ev = new w.MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
    Object.defineProperty(ev, "pointerId", { value: id });
    stage.dispatchEvent(ev);
  };
  pev("pointerdown", 1, 100, 100);
  pev("pointerdown", 2, 200, 100);
  pev("pointermove", 2, 320, 100); // spread the two pointers apart
  check("pinch-out grows the design", wrapW() > w0);
  pev("pointerup", 1, 100, 100);
  pev("pointerup", 2, 320, 100);
  click(d.querySelector("#closeDesignViewBtn"));
}

console.log("== Static: occasion banner bar replaces the size bar (2026-12-15) ==");
{
  check("frame bar holds occasion tabs + direction icons, no size picker",
    html.includes('id="framePhotoTabs"') &&
    html.includes('id="frameOrientationPicker"') &&
    !html.includes('id="frameSizePicker"'));
  check("wish bar keeps its direction icons too",
    html.includes('id="wishOrientationPicker"'));
  // Gallery-first (owner, 2026-12-15 ~15:27): ছবি/ভিডিও buttons
  // open the galleries themselves; no ✕, no gallery icon, and
  // the two bottom buttons become one category-select button
  // whose up-down banner holds the options.
  check("one category-select button + banner styling in both bars",
    css.includes(".category-select-btn") &&
    css.includes(".category-select-banner") &&
    css.includes(".category-select-option") &&
    js.includes("renderCategorySelect"));
  check("gallery empty-state style present", css.includes(".gallery-mosaic-empty"));
  check("no gallery icon, no ✕, no density function left",
    !css.includes(".bare-gallery-btn") && !js.includes("createGalleryGridSvg") &&
    !css.includes(".gallery-mosaic-close") && !js.includes("gallery-mosaic-close") &&
    !js.includes("galleryDensity") && !css.includes("gallery-dense") &&
    !js.includes("toggleGalleryDensity"));
  check("mosaic mounts + gallery hashes in markup",
    html.includes('id="frameMosaicMount"') && html.includes('id="wishMosaicMount"') &&
    html.includes('href="#gallery-frame"') && html.includes('href="#gallery-wish"') &&
    !html.includes('id="frameGalleryGrid"') && !html.includes('id="wishTemplatesGrid"'));
  // Owner (2026-12-15 afternoon): the ছবি gallery is EXACTLY the
  // ভিডিও mosaic — same template, same everything; the old white
  // Borderless wall is gone, dead code and CSS removed.
  check("no white gallery wall left, one mosaic for both sections",
    !js.includes("openFrameGalleryWall") && !js.includes("galleryWall") &&
    !css.includes(".gallery-wall") &&
    js.includes("frameMosaicMount") && js.includes("wishMosaicMount") &&
    js.includes("frameGalleryMatches") && js.includes("wishGalleryMatches"));
  check("mosaic collage present, black canvas, square corners (no rounding)",
    js.includes("openGalleryMosaic") && js.includes("wishGalleryMatches") &&
    js.includes("GALLERY_MOSAIC_TAP_PX") &&
    css.includes(".gallery-mosaic") &&
    /\.gallery-mosaic \{[^}]*background: #000000/.test(css) &&
    /\.gallery-mosaic-thumb \{[^}]*border-radius: 0/.test(css) &&
    /\.gallery-mosaic-thumb \.slideshow-stage \{[^}]*border-radius: 0/.test(css) &&
    !/\.gallery-mosaic[^}]*border-radius: [1-9]/.test(css));
  // Owner (2026-12-15 afternoon): the dimmed look is removed
  // completely — normal brightness, no hover change, no gradient.
  check("mosaic tiles NOT dimmed, no hover brighten, no edge gradient",
    !/\.gallery-mosaic-thumb \{[^}]*filter:/.test(css) &&
    !css.includes(".gallery-mosaic-tile:hover") &&
    !css.includes(".gallery-mosaic::after") &&
    !css.includes("brightness(0.65)"));
  // Owner screenshot (2026-12-15 ~15:56): ভিডিও tiles did NOT
  // fill like ছবি tiles — the wish sheet's own thumb caps
  // (max-width 196px/280px, padding 10px) outranked the mosaic
  // full-bleed rule, leaving a big black void right of every
  // wish artwork. Inside the mosaic the wish sheet must fill
  // the whole tile in both orientations, image cover-cropped.
  check("wish mosaic artwork fills the whole tile like ছবি (no side void)",
    /\.gallery-mosaic-thumb \.artwork-sheet\.is-wish\.is-thumb\.orient-vertical,\s*\.gallery-mosaic-thumb \.artwork-sheet\.is-wish\.is-thumb\.orient-landscape \{[^}]*width: 100%;[^}]*height: 100%;[^}]*max-width: none;[^}]*padding: 0;/.test(css) &&
    /\.gallery-mosaic-thumb \.slideshow-stage \{[^}]*width: 100%;[^}]*height: 100%;[^}]*aspect-ratio: auto;/.test(css) &&
    /\.slideshow-item img,[^}]*object-fit: cover;/.test(css));
  // Owner (2026-12-15 evening): "থাম্বনেইলে ফ্রেমটা ঠিকঠাক মতো
  // হয় না, অনেক সময় ফ্রেমটা স্কয়ার দেখায়" — code-drawn frame
  // sheets are flex columns in the editor, but the mosaic
  // full-bleed rule set display:block, so the collage stopped
  // flexing and the photo windows fell back to square 1/1 with
  // a blank band under them (worst on the 4-photo birthday
  // frames at the end of the list). Inside the mosaic these
  // sheets keep the editor's flex column; landscape grid-4 is
  // one row of 4, landscape grid-12 is 6×2 (not squashed
  // slivers), and no divider/name text sits under the design.
  check("frame mosaic windows fill the tile, never square-locked",
    /\.gallery-mosaic-thumb \.artwork-sheet\.is-thumb:not\(\.has-artwork\):not\(\.is-wish\) \{[^}]*display: flex;[^}]*flex-direction: column;/.test(css) &&
    /\.gallery-mosaic-thumb \.is-frame-landscape \.collage-grid-4 \{[^}]*grid-template-rows: minmax\(0, 1fr\);/.test(css) &&
    /\.gallery-mosaic-thumb \.is-frame-landscape \.collage-grid-12 \{[^}]*grid-template-columns: repeat\(6, 1fr\);[^}]*grid-template-rows: repeat\(2, minmax\(0, 1fr\)\);/.test(css) &&
    /\.gallery-mosaic-thumb \.artwork-divider,/.test(css) &&
    /\.photo-slot-box img \{[^}]*object-fit: cover;/.test(css));
  // Live bug (2026-12-15 afternoon): mosaic drag did nothing —
  // .slideshow-item.active re-enables pointer-events inside the
  // thumb and its img starts a native drag that cancels the
  // pointer drag; the is-thumb slideshow-stage also rounds its
  // corners (8px) over the mosaic's square rule. Both are forced
  // off inside the tile, and the stage guards dragstart.
  check("mosaic tile contents forced square + pointer-transparent, drag guarded",
    /\.gallery-mosaic-thumb \* \{[^}]*border-radius: 0 !important/.test(css) &&
    /\.gallery-mosaic-thumb \* \{[^}]*pointer-events: none !important/.test(css) &&
    /\.gallery-mosaic-thumb \* \{[^}]*-webkit-user-drag: none/.test(css) &&
    js.includes('stage.addEventListener("dragstart"') &&
    js.includes("img.draggable = false"));
  // Owner (2026-12-15 afternoon): mixed card shapes — some
  // landscape, some vertical — plus pinch/Ctrl+wheel zoom.
  check("mosaic mixed landscape+vertical pattern, zoom wired",
    js.includes("GALLERY_MOSAIC_PATTERN = [0.7071, 1.4142, 0.7071, 1.4142, 0.7071, 1.4142]") &&
    js.includes("GALLERY_MOSAIC_MIN_SCALE = 0.5") &&
    js.includes("GALLERY_MOSAIC_MAX_SCALE = 2.5") &&
    js.includes("zoomGalleryMosaicAt") && js.includes("e.ctrlKey"));
  // Back rule (owner, 2026-12-15 afternoon): wherever you go
  // from, back returns exactly there — history entries pushed
  // for page/mosaic/editor, popstate renders the return.
  check("back navigation wired (pushState + popstate + origin)",
    js.includes("editorReturn") && js.includes("handlePopState") &&
    js.includes('addEventListener("popstate"') &&
    js.includes("pushHistoryState") && js.includes("performEditorReturn"));
  check("no auto-drift machinery left in either effect",
    !js.includes("col.speed") && !js.includes("col.dir") &&
    !js.includes("pendingDrag") && !/offset[XY] [-+]= dt/.test(js));
  check("header section buttons are separate, centred (no joined pill)",
    css.includes("grid-template-columns: 1fr auto 1fr") &&
    /\.header-nav \{[^}]*justify-self: center/.test(css) &&
    !/\.header-nav \{[^}]*background:/.test(css) &&
    /\.nav-link \{[^}]*border: 1px solid var\(--border\)/.test(css) &&
    /\.nav-link\.active \{[^}]*background: var\(--primary\)/.test(css));
  check("brand tagline removed, only স্মৃতিঘর remains",
    !html.includes("brand-sub") && !css.includes(".brand-sub") &&
    html.includes('<span class="brand-name">স্মৃতিঘর</span>'));
  // Owner (2026-12-15 ~15:48): section heading, summary line and
  // category chips row are all gone in both sections — the
  // mosaic sits directly under the header.
  check("no section heading/summary/chips markup or CSS left",
    !html.includes("gallery-section-top") &&
    !html.includes('id="frameCategoryTabs"') &&
    !html.includes('id="wishOccasionTabs"') &&
    !css.includes(".section-head") && !css.includes(".filter-tabs") &&
    !css.includes(".category-tabs") &&
    !js.includes("buildFilterChips") &&
    !js.includes("frameCategoryFilter") &&
    !js.includes("wishOccasionFilter"));
  check("occasion lists in app.js, old selects gone",
    js.includes("FRAME_OCCASIONS") && js.includes("WISH_OCCASIONS") &&
    js.includes('"সব"') && js.includes('"জন্মদিন"') && js.includes('"বিয়ে"') &&
    js.includes('"বিবাহবার্ষিকী"') && js.includes('"পরিবার"') &&
    js.includes('"চিঠি"') && js.includes('"দাওয়াত"') &&
    js.includes("বিবাহবার্ষিকীর ডিজাইন শীঘ্রই আসছে।") &&
    !js.includes("activeFramePhotoType:") && !js.includes("activeWishMediaType:") &&
    !js.includes('label: "রিয়েল ছবি"') && !js.includes('label: "AI ছবি"') &&
    !js.includes('label: "ভিডিও স্লাইডশো"'));
  check("size state gone, direction state restored in app.js",
    !js.includes("activeFrameSize") && js.includes("activeFrameOrientation"));
  check("section summary no longer promises size choice",
    !html.includes("প্রিন্ট সাইজ বেছে নিয়ে"));
}

console.log("== DOM public mode: gallery-first — ছবি opens the ছবি gallery (2026-12-15) ==");
{
  const dom = makeDom(null);
  const d = dom.window.document;
  const w = dom.window;
  const mosaicIds = () =>
    (d.querySelector("#galleryMosaic").dataset.templateIds || "").split(",").filter(Boolean);
  // Site opens on the ছবি gallery itself: no landing, no grid.
  check("site opens on the ছবি gallery (hash + section + mosaic)",
    w.location.hash === "#gallery-frame" &&
    !d.querySelector("#photo-frames").classList.contains("hidden") &&
    d.querySelector("#landingHomeView").classList.contains("hidden") &&
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden") &&
    d.querySelector("#galleryMosaic").parentElement.id === "frameMosaicMount");
  check("ছবি header button active, ভিডিও not",
    d.querySelector('[data-nav="photo-frames"]').classList.contains("active") &&
    !d.querySelector('[data-nav="wishes-invites"]').classList.contains("active"));
  check("no ✕ on the gallery, no gallery icon in either bar",
    !d.querySelector(".gallery-mosaic-close") &&
    !d.querySelector(".bare-gallery-btn"));
  // One category button instead of two (owner): label is the
  // current choice; tap opens the up-down banner above it.
  const catBtn = () => d.querySelector("#framePhotoTabs .category-select-btn");
  const catBanner = () => d.querySelector("#framePhotoTabs .category-select-banner");
  const catOptions = () => [...d.querySelectorAll("#framePhotoTabs .category-select-option")];
  check("one category button labelled সব (default), banner closed",
    d.querySelectorAll("#framePhotoTabs .category-select-btn").length === 1 &&
    catBtn().querySelector(".category-select-label").textContent === "সব" &&
    catBtn().getAttribute("aria-expanded") === "false" &&
    catBanner().classList.contains("hidden"));
  click(catBtn());
  check("banner opens with সব/জন্মদিন/বিয়ে/বিবাহবার্ষিকী/পরিবার in order",
    !catBanner().classList.contains("hidden") &&
    catBtn().getAttribute("aria-expanded") === "true" &&
    catOptions().map((o) => o.textContent).join(",") ===
      "সব,জন্মদিন,বিয়ে,বিবাহবার্ষিকী,পরিবার" &&
    catOptions()[0].classList.contains("active"));
  click(d.body);
  check("outside click closes the banner", catBanner().classList.contains("hidden"));
  click(catBtn());
  d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  check("Esc closes the banner", catBanner().classList.contains("hidden"));
  check("bar holds 1 category button + 2 direction icons, nothing else",
    d.querySelectorAll("#framePhotoTabs .category-select-btn").length === 1 &&
    d.querySelectorAll("#frameOrientationPicker .bare-orientation-btn").length === 2 &&
    d.querySelectorAll("#frameOrientationPicker button").length === 2);
  const orientBtns = [...d.querySelectorAll("#frameOrientationPicker .bare-orientation-btn")];
  check("two bare direction icons (portrait / landscape)", orientBtns.length === 2);
  check("portrait icon active by default, bare svg only",
    orientBtns[0].classList.contains("active") &&
    orientBtns[0].getAttribute("aria-selected") === "true" &&
    !orientBtns[1].classList.contains("active") &&
    orientBtns.every((b) => b.querySelector("svg.orientation-svg-icon") && b.textContent.trim() === ""));
  check("wish bar direction icons untouched",
    d.querySelectorAll("#wishOrientationPicker .bare-orientation-btn").length === 2);
  check("সব gallery mosaic holds every frame design (35)",
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "35" &&
    mosaicIds().length === 35);
  check("no empty state under সব",
    d.querySelector("#frameMosaicMount .gallery-mosaic-empty").classList.contains("hidden"));
  // Native size ratios in the editor (no size selection).
  await openCard(dom, "A4", "frame-a4-family");
  const sheet3r = editorSheetOutside(d, "has-print-size");
  check("A4 design aspect is native 8.2677 / 11.6929",
    sheet3r && (sheet3r.style.getPropertyValue("--frame-aspect") || "").includes("8.2677 / 11.6929"));
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(120);
  check("back from editor returns to the ছবি gallery",
    d.querySelector("#editorView").classList.contains("hidden") &&
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden"));
  await openCard(dom, "A4", "frame-a4-pdf-fullpage");
  const sheetA4 = editorSheetOutside(d, "is-pdf-fullpage");
  check("A4 design aspect is native A4",
    sheetA4 && (sheetA4.style.getPropertyValue("--frame-aspect") || "").includes("8.2677 / 11.6929"));
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(120);

  // Pick বিবাহবার্ষিকী from the banner: label updates, banner
  // closes, the 7 anniversary-red designs show (first বিবাহবার্ষিকী
  // design, 2026-12-15 evening).
  click(catBtn());
  click(catOptions()[3]);
  check("বিবাহবার্ষিকী picked: button label updates, banner closes",
    catBtn().querySelector(".category-select-label").textContent === "বিবাহবার্ষিকী" &&
    catBanner().classList.contains("hidden"));
  check("বিবাহবার্ষিকী picked: 6 anniversary A4 designs only",
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "6" &&
    mosaicIds().length === 6 &&
    mosaicIds().every((id) => id.includes("anniversary")) &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden"));
  const empty = d.querySelector("#frameMosaicMount .gallery-mosaic-empty");
  check("বিবাহবার্ষিকী empty state line hidden now that designs exist",
    Boolean(empty) && empty.classList.contains("hidden"));
  const saved = JSON.parse(d.defaultView.localStorage.getItem("smritighor_state_v2") || "{}");
  check("occasion choice persisted", saved.activeFrameOccasion === "anniversary");

  // Occasion picks filter the tile set (counts from the
  // A4-only catalog: জন্মদিন 8, বিয়ে 5, পরিবার 5; baby/couple/travel
  // designs sit under সব only).
  click(catBtn());
  click(catOptions()[1]);
  check("জন্মদিন picked: 9 birthday A4 designs only",
    catBtn().querySelector(".category-select-label").textContent === "জন্মদিন" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "9" &&
    mosaicIds().length === 9 &&
    mosaicIds().includes("frame-a4-brday-calendar") &&
    !mosaicIds().some((id) => id.includes("birth-info")) &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden") &&
    d.querySelector("#frameMosaicMount .gallery-mosaic-empty").classList.contains("hidden"));
  click(catBtn());
  click(catOptions()[2]);
  check("বিয়ে picked: 5 wedding A4 designs only",
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "5" &&
    mosaicIds().length === 5 &&
    mosaicIds().includes("frame-a4-wedding-reception"));
  click(catBtn());
  click(catOptions()[4]);
  check("পরিবার picked: 5 family A4 designs only",
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "5" &&
    mosaicIds().length === 5 &&
    mosaicIds().includes("frame-a4-family"));
  click(catBtn());
  click(catOptions()[0]);
  check("back to সব restores the full gallery mosaic",
    catBtn().querySelector(".category-select-label").textContent === "সব" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "35" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden") &&
    d.querySelector("#frameMosaicMount .gallery-mosaic-empty").classList.contains("hidden"));

  // Direction icons stay in the bar (owner never asked to
  // remove them); the choice persists and the mosaic stays up.
  // (Tile shapes are the mixed pattern either way.)
  const orientBtns2 = [...d.querySelectorAll("#frameOrientationPicker .bare-orientation-btn")];
  click(orientBtns2[1]); // landscape
  const orientBtns3 = [...d.querySelectorAll("#frameOrientationPicker .bare-orientation-btn")];
  check("landscape icon active after tap",
    orientBtns3[1].classList.contains("active") && !orientBtns3[0].classList.contains("active"));
  const savedOrient = JSON.parse(d.defaultView.localStorage.getItem("smritighor_state_v2") || "{}");
  check("direction choice persisted", savedOrient.activeFrameOrientation === "landscape");
  check("mosaic stays up after direction tap",
    !d.querySelector("#galleryMosaic").classList.contains("hidden") &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "35");
  click(orientBtns3[0]); // back to portrait
  const orientBtns4 = [...d.querySelectorAll("#frameOrientationPicker .bare-orientation-btn")];
  check("portrait icon active again",
    orientBtns4[0].classList.contains("active") && !orientBtns4[1].classList.contains("active"));

  // The ছবি gallery IS the mosaic (owner, 2026-12-15 ~15:27):
  // same black mosaic as ভিডিও, ছবি templates inside, no ✕, no
  // gallery icon. Back from a template returns to this mosaic.
  const frameMosaic = d.querySelector("#galleryMosaic");
  check("ছবি gallery is the mosaic itself (frame mode, in its mount)",
    Boolean(frameMosaic) && !frameMosaic.classList.contains("hidden") &&
    frameMosaic.dataset.mode === "frame" &&
    frameMosaic.parentElement.id === "frameMosaicMount" &&
    !d.querySelector("#frameGalleryWall"));
  const frameMosaicTiles = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")];
  const cardIds = new Set(mosaicIds());
  check("frame mosaic holds the current frame templates (virtualised pool)",
    frameMosaic.dataset.totalTemplates === "35" &&
    frameMosaicTiles.length > 0 &&
    frameMosaicTiles.every((tile) => cardIds.has(tile.dataset.templateId) &&
      tile.querySelector(".gallery-mosaic-thumb .artwork-sheet")));
  check("frame mosaic has no ✕ close button (it is the page)",
    !frameMosaic.querySelector(".gallery-mosaic-close"));
  // Mixed shapes, equal gaps, template proportions — identical
  // rules to the ভিডিও mosaic below.
  const frameGap = Number(frameMosaic.dataset.gap);
  const frameTileW = Number(frameMosaic.dataset.tileW);
  check("frame mosaic gap ~10px, tile width ~16.7% of screen",
    frameGap >= 8 && frameGap <= 10 &&
    frameTileW / 1024 >= 0.16 && frameTileW / 1024 <= 0.175);
  check("frame mosaic mixes landscape and vertical tiles, orientation matches shape",
    frameMosaicTiles.some((tile) => parseFloat(tile.style.width) > parseFloat(tile.style.height)) &&
    frameMosaicTiles.some((tile) => parseFloat(tile.style.height) > parseFloat(tile.style.width)) &&
    frameMosaicTiles.every((tile) =>
      (parseFloat(tile.style.width) > parseFloat(tile.style.height)) ===
        (tile.dataset.orientation === "landscape")));
  const parseXY = (tile) => {
    const m = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(tile || "");
    return m ? [parseFloat(m[1]), parseFloat(m[2])] : null;
  };
  // Owner (2026-12-15 afternoon): zoom must not grow the black
  // gap — cards scale, the ফাঁকা stays the same size at every
  // zoom level, in both galleries. Measure vertical gaps inside
  // columns and horizontal gaps between columns.
  const mosaicGapsAll = (expectedGap) => {
    const tiles = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")];
    const cols = new Map();
    tiles.forEach((tile) => {
      const p = parseXY(tile.style.transform);
      if (!p) return;
      const key = Math.round(p[0]);
      if (!cols.has(key)) cols.set(key, []);
      cols.get(key).push({ x: p[0], y: p[1], w: parseFloat(tile.style.width), h: parseFloat(tile.style.height) });
    });
    let pairs = 0, ok = true;
    const colXs = [...cols.values()].map((c) => c[0]).sort((a, b) => a.x - b.x);
    for (let i = 1; i < colXs.length; i++) {
      pairs++;
      if (Math.abs(colXs[i].x - (colXs[i - 1].x + colXs[i - 1].w) - expectedGap) > 1.5) ok = false;
    }
    cols.forEach((colTiles) => {
      colTiles.sort((a, b) => a.y - b.y);
      for (let i = 1; i < colTiles.length; i++) {
        pairs++;
        if (Math.abs(colTiles[i].y - (colTiles[i - 1].y + colTiles[i - 1].h) - expectedGap) > 1.5) ok = false;
      }
    });
    return pairs > 0 && ok;
  };
  const frameCols = new Map();
  frameMosaicTiles.forEach((tile) => {
    const p = parseXY(tile.style.transform);
    const key = Math.round(p[0]);
    if (!frameCols.has(key)) frameCols.set(key, []);
    frameCols.get(key).push({ y: p[1], h: parseFloat(tile.style.height) });
  });
  let frameGapPairs = 0;
  let frameGapsEqual = true;
  frameCols.forEach((colTiles) => {
    colTiles.sort((a, b) => a.y - b.y);
    for (let i = 1; i < colTiles.length; i++) {
      const gapPx = colTiles[i].y - (colTiles[i - 1].y + colTiles[i - 1].h);
      frameGapPairs++;
      if (Math.abs(gapPx - frameGap) > 1.5) frameGapsEqual = false;
    }
  });
  check("frame mosaic gaps all equal between mixed tiles",
    frameGapPairs > 0 && frameGapsEqual);
  // NO auto-drift: idle mosaic stays still.
  const idleFrameTile = frameMosaicTiles[0];
  const idleFrameTransform = idleFrameTile.style.transform;
  await sleep(400);
  check("frame mosaic does not move when idle (no auto-drift)",
    idleFrameTile.style.transform === idleFrameTransform &&
    !frameMosaic.classList.contains("hidden"));
  // Drag moves both axes and opens nothing.
  const frameDragTile = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")]
    .find((tile) => { const p = parseXY(tile.style.transform); return p && p[0] > 200 && p[0] < 650 && p[1] > 120 && p[1] < 450; });
  const frameBeforeXY = parseXY(frameDragTile.style.transform);
  ptr(w, frameDragTile, "pointerdown", 400, 300);
  ptr(w, frameDragTile, "pointermove", 435, 328);
  ptr(w, frameDragTile, "pointermove", 470, 355);
  ptr(w, frameDragTile, "pointerup", 470, 355);
  await sleep(120);
  const frameAfterXY = parseXY(frameDragTile.style.transform);
  check("dragging the frame mosaic moves both axes, opens nothing",
    frameAfterXY && frameAfterXY[0] - frameBeforeXY[0] > 40 &&
    frameAfterXY[1] - frameBeforeXY[1] > 30 &&
    !frameMosaic.classList.contains("hidden") &&
    d.querySelector("#editorView").classList.contains("hidden"));
  // Zoom: pinch scales the whole mosaic, clamped 0.5x-2.5x, a
  // pinch never ends as a tap; Ctrl+wheel zooms too.
  const frameStage = frameMosaic.querySelector(".gallery-mosaic-stage");
  check("frame mosaic starts unzoomed", Number(frameMosaic.dataset.scale) === 1);
  ptr(w, frameStage, "pointerdown", 400, 300, 1);
  ptr(w, frameStage, "pointerdown", 500, 300, 2);
  ptr(w, frameStage, "pointermove", 600, 300, 2);
  check("pinch out zooms the frame mosaic in",
    Number(frameMosaic.dataset.scale) > 1.8 && Number(frameMosaic.dataset.scale) <= 2.5);
  ptr(w, frameStage, "pointermove", 300, 300, 1);
  check("frame pinch zoom clamps at 2.5x", Number(frameMosaic.dataset.scale) === 2.5);
  await sleep(80);
  check("frame gap same size at 2.5x zoom (ফাঁকা বাড়ে না)",
    mosaicGapsAll(frameGap));
  ptr(w, frameStage, "pointermove", 590, 300, 1);
  check("frame pinch in zooms back out, clamps at 0.5x",
    Number(frameMosaic.dataset.scale) === 0.5);
  await sleep(80);
  check("frame gap same size at 0.5x zoom", mosaicGapsAll(frameGap));
  ptr(w, frameStage, "pointerup", 590, 300, 1);
  ptr(w, frameStage, "pointerup", 600, 300, 2);
  check("frame pinch opens nothing, mosaic stays open",
    !frameMosaic.classList.contains("hidden") &&
    d.querySelector("#editorView").classList.contains("hidden"));
  frameStage.dispatchEvent(new w.WheelEvent("wheel", {
    bubbles: true, cancelable: true, ctrlKey: true,
    deltaY: -100, clientX: 512, clientY: 384,
  }));
  check("frame ctrl+wheel zooms in", Number(frameMosaic.dataset.scale) > 0.5);
  const frameScaleBeforeTap = Number(frameMosaic.dataset.scale);
  // Tap a tile: that template's editor opens, mosaic closes.
  const firstFrameTile = d.querySelector("#galleryMosaic .gallery-mosaic-tile");
  const frameTileId = firstFrameTile.dataset.templateId;
  ptr(w, firstFrameTile, "pointerdown", 300, 300, 3);
  ptr(w, firstFrameTile, "pointermove", 303, 302, 3);
  ptr(w, firstFrameTile, "pointerup", 303, 302, 3);
  check("tapping a frame mosaic tile opens that template editor",
    frameMosaic.classList.contains("hidden") &&
    !d.querySelector("#editorView").classList.contains("hidden") &&
    Boolean(frameTileId));
  // Back rule (owner, 2026-12-15 afternoon): the editor's own
  // back button returns to THIS mosaic, zoom kept — not to the
  // grid, not to another page.
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(120);
  check("back from editor returns to the same frame mosaic, zoom kept",
    !frameMosaic.classList.contains("hidden") &&
    frameMosaic.dataset.mode === "frame" &&
    Number(frameMosaic.dataset.scale) === frameScaleBeforeTap &&
    d.querySelector("#editorView").classList.contains("hidden"));
  // ছবি↔ভিডিও switches are history entries: browser back from
  // the ভিডিও gallery returns to the ছবি gallery.
  click(d.querySelector('[data-nav="wishes-invites"]'));
  await sleep(120);
  check("ভিডিও button opens the ভিডিও gallery",
    w.location.hash === "#gallery-wish" &&
    frameMosaic.dataset.mode === "wish" &&
    frameMosaic.parentElement.id === "wishMosaicMount" &&
    !d.querySelector("#wishes-invites").classList.contains("hidden") &&
    d.querySelector('[data-nav="wishes-invites"]').classList.contains("active"));
  w.history.back();
  await sleep(160);
  check("browser back returns to the ছবি gallery",
    w.location.hash === "#gallery-frame" &&
    frameMosaic.dataset.mode === "frame" &&
    frameMosaic.parentElement.id === "frameMosaicMount" &&
    !frameMosaic.classList.contains("hidden") &&
    d.querySelector("#editorView").classList.contains("hidden"));
  click(d.querySelector('[data-nav="wishes-invites"]'));
  await sleep(120);
  const savedAfterTap = JSON.parse(d.defaultView.localStorage.getItem("smritighor_state_v2") || "{}");
  check("no gallery density persisted", !("galleryDensity" in savedAfterTap));

  // ভিডিও gallery (owner, 2026-12-15 ~15:27): the ভিডিও button
  // already brought us here — the dark mosaic with his wish
  // templates is the section view; a tile tap opens that template.
  const wishCardIds = () => new Set(mosaicIds());
  const mosaic = d.querySelector("#galleryMosaic");
  const mosaicTiles = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")];
  check("ভিডিও gallery is the mosaic collage (wish mode, in its mount)",
    Boolean(mosaic) && !mosaic.classList.contains("hidden") &&
    mosaic.dataset.mode === "wish" &&
    mosaic.parentElement.id === "wishMosaicMount");
  check("wish bar: one category button (জন্মদিন default) + 2 direction icons, no gallery icon",
    d.querySelectorAll("#wishMediaTabs .category-select-btn").length === 1 &&
    d.querySelector("#wishMediaTabs .category-select-label").textContent === "জন্মদিন" &&
    d.querySelectorAll("#wishOrientationPicker button").length === 2 &&
    !d.querySelector("#wishOrientationPicker .bare-gallery-btn"));
  check("mosaic holds the জন্মদিন wish templates (virtualised pool)",
    mosaic.dataset.totalTemplates === String(wishCardIds().size) &&
    wishCardIds().size === 2 &&
    wishCardIds().has("birthday-classic") && wishCardIds().has("birthday-modern") &&
    mosaicTiles.length > 0 &&
    mosaicTiles.every((t) => wishCardIds().has(t.dataset.templateId) &&
      t.querySelector(".gallery-mosaic-thumb .artwork-sheet.is-wish")));
  // Wish artwork fills its tile (owner screenshot, 2026-12-15
  // ~15:56): every tile, both orientations, carries the wish
  // sheet + slideshow stage + active slide image that the
  // full-bleed mosaic CSS stretches over the whole tile —
  // no black void beside the artwork, ছবি gallery alike.
  const wishTilesFill = () => {
    const tiles = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")];
    return tiles.length > 0 &&
      tiles.some((t) => t.dataset.orientation === "vertical") &&
      tiles.some((t) => t.dataset.orientation === "landscape") &&
      tiles.every((t) => {
        const sheet = t.querySelector(
          `.gallery-mosaic-thumb .artwork-sheet.is-wish.is-thumb.orient-${t.dataset.orientation}`);
        return Boolean(sheet) &&
          Boolean(sheet.querySelector(".slideshow-stage .slideshow-item.active img"));
      });
  };
  check("wish tiles fill whole tile, both orientations, badge kept",
    wishTilesFill() && Boolean(mosaic.querySelector(".wish-media-badge")));
  check("mosaic has no ✕ close button (it is the page)",
    !mosaic.querySelector(".gallery-mosaic-close"));
  const mosaicGap = Number(mosaic.dataset.gap);
  const mosaicTileW = Number(mosaic.dataset.tileW);
  check("mosaic gap ~10px, tile width ~16.7% of screen",
    mosaicGap >= 8 && mosaicGap <= 10 &&
    mosaicTileW / 1024 >= 0.16 && mosaicTileW / 1024 <= 0.175);
  // Mixed shapes (owner, 2026-12-15 afternoon): landscape AND
  // vertical tiles in one mosaic, sizes varying, each tile's
  // recorded orientation matching its shape, gaps all equal.
  const mosaicHeights = new Set(mosaicTiles.map((t) => t.style.height));
  check("mosaic mixes landscape and vertical tiles, exact A4 aspects",
    mosaicHeights.size === 2 &&
    mosaicTiles.some((t) => parseFloat(t.style.width) > parseFloat(t.style.height)) &&
    mosaicTiles.some((t) => parseFloat(t.style.height) > parseFloat(t.style.width)) &&
    mosaicTiles.every((t) =>
      (parseFloat(t.style.width) > parseFloat(t.style.height)) ===
        (t.dataset.orientation === "landscape")));
  const mosaicCols = new Map();
  mosaicTiles.forEach((t) => {
    const p = parseXY(t.style.transform);
    const key = Math.round(p[0]);
    if (!mosaicCols.has(key)) mosaicCols.set(key, []);
    mosaicCols.get(key).push({ y: p[1], h: parseFloat(t.style.height) });
  });
  let mosaicGapPairs = 0;
  let mosaicGapsEqual = true;
  mosaicCols.forEach((colTiles) => {
    colTiles.sort((a, b) => a.y - b.y);
    for (let i = 1; i < colTiles.length; i++) {
      const gapPx = colTiles[i].y - (colTiles[i - 1].y + colTiles[i - 1].h);
      mosaicGapPairs++;
      if (Math.abs(gapPx - mosaicGap) > 1.5) mosaicGapsEqual = false;
    }
  });
  check("mosaic gaps all equal between mixed tiles",
    mosaicGapPairs > 0 && mosaicGapsEqual);
  // No heading/summary/chips above the ভিডিও mosaic (owner,
  // 2026-12-15 ~15:48).
  check("wish section has no heading, summary or chips row",
    !d.querySelector("#wishes-invites .section-head") &&
    !d.querySelector("#wishOccasionTabs") &&
    !d.querySelector("#wishes-invites .filter-tabs") &&
    mosaic.dataset.totalTemplates === "2" &&
    !mosaic.classList.contains("hidden"));
  // NO auto-drift (template behaviour) — idle mosaic stays
  // still; dragging moves BOTH axes and opens nothing.
  const idleMosaicTile = d.querySelector("#galleryMosaic .gallery-mosaic-tile");
  const idleMosaicTransform = idleMosaicTile.style.transform;
  await sleep(400);
  check("mosaic does not move when idle (no auto-drift)",
    idleMosaicTile.style.transform === idleMosaicTransform &&
    !mosaic.classList.contains("hidden"));
  const dragMosaicTile = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")]
    .find((t) => { const p = parseXY(t.style.transform); return p && p[0] > 200 && p[0] < 650 && p[1] > 120 && p[1] < 450; });
  const mosaicBeforeXY = parseXY(dragMosaicTile.style.transform);
  // Regression (live, 2026-12-15 afternoon): a native image drag
  // cancelled the pointer drag, so the mosaic never moved. The
  // slide img must not be draggable and dragstart is prevented.
  const mosaicImg = dragMosaicTile.querySelector("img");
  const dragStartEv = new w.Event("dragstart", { bubbles: true, cancelable: true });
  dragMosaicTile.dispatchEvent(dragStartEv);
  check("mosaic slide image cannot start a native drag",
    Boolean(mosaicImg) && mosaicImg.draggable === false &&
    dragStartEv.defaultPrevented);
  ptr(w, dragMosaicTile, "pointerdown", 400, 300);
  ptr(w, dragMosaicTile, "pointermove", 435, 328);
  ptr(w, dragMosaicTile, "pointermove", 470, 355);
  ptr(w, dragMosaicTile, "pointerup", 470, 355);
  await sleep(120);
  const mosaicAfterXY = parseXY(dragMosaicTile.style.transform);
  check("dragging the mosaic moves both axes, opens nothing",
    mosaicAfterXY && mosaicAfterXY[0] - mosaicBeforeXY[0] > 40 &&
    mosaicAfterXY[1] - mosaicBeforeXY[1] > 30 &&
    !mosaic.classList.contains("hidden") &&
    d.querySelector("#editorView").classList.contains("hidden"));
  // Zoom (owner, 2026-12-15 afternoon): two-finger pinch scales
  // the whole mosaic around the fingers, clamped 0.5×–2.5×, and
  // a pinch never ends as a tap.
  const mosaicStage = mosaic.querySelector(".gallery-mosaic-stage");
  check("mosaic starts unzoomed", Number(mosaic.dataset.scale) === 1);
  ptr(w, mosaicStage, "pointerdown", 400, 300, 1);
  ptr(w, mosaicStage, "pointerdown", 500, 300, 2);
  ptr(w, mosaicStage, "pointermove", 600, 300, 2);
  check("pinch out zooms the mosaic in",
    Number(mosaic.dataset.scale) > 1.8 && Number(mosaic.dataset.scale) <= 2.5);
  ptr(w, mosaicStage, "pointermove", 300, 300, 1);
  check("pinch zoom clamps at 2.5x", Number(mosaic.dataset.scale) === 2.5);
  await sleep(80);
  check("wish gap same size at 2.5x zoom (ফাঁকা বাড়ে না, ছবির মতোই)",
    mosaicGapsAll(mosaicGap));
  ptr(w, mosaicStage, "pointermove", 590, 300, 1);
  check("pinch in zooms back out, clamps at 0.5x",
    Number(mosaic.dataset.scale) === 0.5);
  await sleep(80);
  check("wish gap same size at 0.5x zoom", mosaicGapsAll(mosaicGap));
  ptr(w, mosaicStage, "pointerup", 590, 300, 1);
  ptr(w, mosaicStage, "pointerup", 600, 300, 2);
  check("pinch opens nothing, mosaic stays open",
    !mosaic.classList.contains("hidden"));
  // Ctrl+wheel (trackpad pinch) zooms around the cursor too.
  mosaicStage.dispatchEvent(new w.WheelEvent("wheel", {
    bubbles: true, cancelable: true, ctrlKey: true,
    deltaY: -100, clientX: 512, clientY: 384,
  }));
  check("ctrl+wheel zooms in", Number(mosaic.dataset.scale) > 0.5);
  // Drag pan still works while zoomed, and opens nothing.
  await sleep(60);
  const zoomDragTile = [...d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile")]
    .find((t) => { const p = parseXY(t.style.transform); return p && p[0] > 100 && p[0] < 800 && p[1] > 50 && p[1] < 600; });
  const zoomBeforeXY = parseXY(zoomDragTile.style.transform);
  ptr(w, zoomDragTile, "pointerdown", 400, 300, 3);
  ptr(w, zoomDragTile, "pointermove", 460, 345, 3);
  ptr(w, zoomDragTile, "pointerup", 460, 345, 3);
  await sleep(120);
  const zoomAfterXY = parseXY(zoomDragTile.style.transform);
  check("drag pan still moves the zoomed mosaic, opens nothing",
    zoomAfterXY && zoomAfterXY[0] - zoomBeforeXY[0] > 30 &&
    zoomAfterXY[1] - zoomBeforeXY[1] > 20 &&
    !mosaic.classList.contains("hidden"));
  // Wish occasion banner (owner, 2026-12-15 ~16:13):
  // জন্মদিন/বিয়ে/চিঠি/দাওয়াত in order; picks swap the tile set
  // (slideshow badge always) and the button label. Counts:
  // জন্মদিন 2, বিয়ে 2, চিঠি 4 (ঈদ/ধন্যবাদ/অভিনন্দন), দাওয়াত 6
  // (আকিকা/মুখে ভাত/দোকান উদ্বোধন/বিবাহবার্ষিকী) — all 14
  // designs sit under one occasion, none lost.
  const wishCatBtn = () => d.querySelector("#wishMediaTabs .category-select-btn");
  const wishCatLabel = () =>
    d.querySelector("#wishMediaTabs .category-select-label").textContent;
  click(wishCatBtn());
  const wishCatOptions = [...d.querySelectorAll("#wishMediaTabs .category-select-option")];
  check("wish banner opens with জন্মদিন/বিয়ে/চিঠি/দাওয়াত in order",
    wishCatOptions.map((o) => o.textContent).join(",") === "জন্মদিন,বিয়ে,চিঠি,দাওয়াত" &&
    wishCatOptions[0].classList.contains("active"));
  click(wishCatOptions[3]);
  check("দাওয়াত picked: label + 6 invitation designs, badge kept",
    wishCatLabel() === "দাওয়াত" &&
    Boolean(mosaic.querySelector(".wish-media-badge")) &&
    mosaic.dataset.totalTemplates === "6" &&
    ["akika-classic", "akika-modern", "mukhe-bhaat-classic",
     "shop-opening-classic", "anniversary-classic", "anniversary-modern"]
      .every((id) => mosaicIds().includes(id)));
  check("wish tiles fill whole tile, both orientations (দাওয়াত, badge kept)",
    wishTilesFill() && Boolean(mosaic.querySelector(".wish-media-badge")));
  const savedWish = JSON.parse(d.defaultView.localStorage.getItem("smritighor_state_v2") || "{}");
  check("wish occasion choice persisted", savedWish.activeWishOccasion === "invite");
  click(wishCatBtn());
  click([...d.querySelectorAll("#wishMediaTabs .category-select-option")][2]);
  check("চিঠি picked: 4 greeting-letter designs",
    wishCatLabel() === "চিঠি" &&
    mosaic.dataset.totalTemplates === "4" &&
    ["eid-classic", "eid-royal", "thank-you-classic", "congratulations-classic"]
      .every((id) => mosaicIds().includes(id)));
  click(wishCatBtn());
  click([...d.querySelectorAll("#wishMediaTabs .category-select-option")][1]);
  check("বিয়ে picked: 2 wedding designs",
    wishCatLabel() === "বিয়ে" &&
    mosaic.dataset.totalTemplates === "2" &&
    mosaicIds().includes("wedding-classic") &&
    mosaicIds().includes("wedding-modern"));
  click(wishCatBtn());
  click([...d.querySelectorAll("#wishMediaTabs .category-select-option")][0]);
  check("back to জন্মদিন: label + set restored",
    wishCatLabel() === "জন্মদিন" &&
    mosaic.dataset.totalTemplates === "2");
  // Tap a tile: that template's editor opens, mosaic closes.
  const firstMosaicTile = d.querySelector("#galleryMosaic .gallery-mosaic-tile");
  const mosaicTileId = firstMosaicTile.dataset.templateId;
  // A short pointer tap (tiny jitter, under the 14px threshold)
  // opens the editor — detected on pointerup, not click.
  ptr(w, firstMosaicTile, "pointerdown", 300, 300);
  ptr(w, firstMosaicTile, "pointermove", 303, 302);
  ptr(w, firstMosaicTile, "pointerup", 303, 302);
  check("tapping a mosaic tile opens that template editor",
    mosaic.classList.contains("hidden") &&
    !d.querySelector("#editorView").classList.contains("hidden") &&
    Boolean(mosaicTileId));
  // Back rule: editor back returns to the SAME wish mosaic.
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(120);
  check("back from editor returns to the same wish mosaic",
    !mosaic.classList.contains("hidden") &&
    mosaic.dataset.mode === "wish" &&
    d.querySelector("#editorView").classList.contains("hidden"));
  // Browser back from the editor also returns to the same
  // ভিডিও gallery (tap the tile again, then history.back()).
  const againTile = d.querySelector("#galleryMosaic .gallery-mosaic-tile");
  ptr(w, againTile, "pointerdown", 300, 300);
  ptr(w, againTile, "pointerup", 300, 300);
  check("tile tap reopens the editor",
    !d.querySelector("#editorView").classList.contains("hidden"));
  w.history.back();
  await sleep(160);
  check("browser back from editor returns to the ভিডিও gallery",
    d.querySelector("#editorView").classList.contains("hidden") &&
    !d.querySelector("#wishes-invites").classList.contains("hidden") &&
    !mosaic.classList.contains("hidden") &&
    mosaic.dataset.mode === "wish" &&
    w.location.hash === "#gallery-wish");

  // Header: brand left (icon + স্মৃতিঘর only), the two section
  // buttons centred as separate buttons, profile at the right.
  const headerInner = d.querySelector(".header-inner");
  const headerKids = [...headerInner.children].map((el) => el.className);
  check("header order: brand, centred nav, profile",
    headerKids[0].includes("header-left") &&
    headerKids[1].includes("header-nav") &&
    headerKids[2].includes("header-right"));
  const navLinks = [...d.querySelectorAll(".header-nav .nav-link")];
  check("two separate section buttons with their labels",
    navLinks.length === 2 &&
    navLinks[0].textContent === "ছবি" &&
    navLinks[1].textContent === "ভিডিও");
  check("brand is icon + স্মৃতিঘর only, no tagline",
    !d.querySelector(".brand-sub") &&
    d.querySelector(".brand-name").textContent === "স্মৃতিঘর" &&
    Boolean(d.querySelector(".brand .brand-mark")));
  // Owner view toggle sits beside the profile button (owner,
  // 2026-12-15); the brand block holds only icon + স্মৃতিঘর.
  const viewToggle = d.querySelector("#profileViewToggle");
  check("view toggle beside profile button, brand block holds brand only",
    viewToggle.parentElement.classList.contains("header-right") &&
    viewToggle.nextElementSibling.classList.contains("profile-wrap") &&
    d.querySelector(".header-left").children.length === 1 &&
    d.querySelector(".header-left").firstElementChild.classList.contains("brand"));
  check("no heading/summary/chips in either section",
    !d.querySelector("#photo-frames .section-head") &&
    !d.querySelector("#wishes-invites .section-head") &&
    !d.querySelector("#frameCategoryTabs") &&
    !d.querySelector("#wishOccasionTabs"));

  // Under সব every ছবি design shows in the mosaic.
  click(d.querySelector('[data-nav="photo-frames"]'));
  await sleep(120);
  check("full ছবি set shows without category filter",
    mosaicIds().length === 35 &&
    mosaicIds().includes("frame-a4-brday-calendar") &&
    mosaic.dataset.mode === "frame");
}

console.log("== DOM: old hashes land on the galleries; deep link back (2026-12-15) ==");
{
  // Landed on an old grid hash: normalised to the gallery hash.
  const landed = new JSDOM(html, {
    url: "https://smritighor.test/#wishes-invites",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  landed.window.HTMLElement.prototype.scrollIntoView = function () {};
  const landedScript = landed.window.document.createElement("script");
  landedScript.textContent = js;
  landed.window.document.body.appendChild(landedScript);
  const ld = landed.window.document;
  check("landed #wishes-invites opens the ভিডিও gallery, hash normalised",
    landed.window.location.hash === "#gallery-wish" &&
    ld.querySelector("#galleryMosaic").dataset.mode === "wish" &&
    !ld.querySelector("#wishes-invites").classList.contains("hidden"));
  landed.window.close();

  const dom = makeDom(null);
  const d = dom.window.document;
  const w = dom.window;
  for (const [hash, mode, section] of [
    ["#photo-frames", "frame", "#photo-frames"],
    ["#home", "frame", "#photo-frames"],
    ["#wishes-invites", "wish", "#wishes-invites"],
    ["#gallery-frame", "frame", "#photo-frames"],
  ]) {
    w.location.hash = hash;
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    await sleep(60);
    check(`hash ${hash} goes to the ${mode} gallery`,
      d.querySelector("#galleryMosaic").dataset.mode === mode &&
      !d.querySelector(section).classList.contains("hidden") &&
      d.querySelector("#editorView").classList.contains("hidden"));
  }
  // Hash into a wish template from the ছবি gallery: back
  // returns to where we came from (the ছবি gallery).
  w.location.hash = "#editor/birthday-classic";
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  await until(() => !d.querySelector("#editorView").classList.contains("hidden"));
  check("deep link opens the wish editor",
    !d.querySelector("#editorView").classList.contains("hidden"));
  click(d.querySelector("#backToGalleryBtn"));
  await sleep(160);
  check("hash-editor back returns to the gallery we came from",
    d.querySelector("#editorView").classList.contains("hidden") &&
    d.querySelector("#galleryMosaic").dataset.mode === "frame" &&
    w.location.hash === "#gallery-frame");
  dom.window.close();

  // Landed straight on #editor/<id>: back returns to the
  // template's own (ভিডিও) gallery.
  const deep = new JSDOM(html, {
    url: "https://smritighor.test/#editor/birthday-classic",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  deep.window.HTMLElement.prototype.scrollIntoView = function () {};
  const deepScript = deep.window.document.createElement("script");
  deepScript.textContent = js;
  deep.window.document.body.appendChild(deepScript);
  const dd = deep.window.document;
  check("landed deep link opens the editor",
    !dd.querySelector("#editorView").classList.contains("hidden"));
  click(dd.querySelector("#backToGalleryBtn"));
  await sleep(160);
  check("landed deep-link back returns to the template's own ভিডিও gallery",
    dd.querySelector("#editorView").classList.contains("hidden") &&
    dd.querySelector("#galleryMosaic").dataset.mode === "wish" &&
    deep.window.location.hash === "#gallery-wish");
  deep.window.close();
}

console.log("== DOM: old persisted banner selects fall back safely (2026-12-15) ==");
{
  // A browser that saved the old selects (রিয়েল/AI, ছবি/ভিডিও
  // স্লাইডশো) — and even a bogus occasion — opens on the new
  // defaults (ছবি সব, ভিডিও জন্মদিন) without breaking.
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  dom.window.HTMLElement.prototype.scrollIntoView = function () {};
  dom.window.localStorage.setItem("smritighor_state_v2", JSON.stringify({
    activeFramePhotoType: "ai",
    activeWishMediaType: "video",
    activeFrameOccasion: "bogus",
    activeWishOccasion: "bogus",
  }));
  const script = dom.window.document.createElement("script");
  script.textContent = js;
  dom.window.document.body.appendChild(script);
  const d = dom.window.document;
  check("old persisted selects ignored: ছবি opens on সব, 33 designs",
    d.querySelector("#framePhotoTabs .category-select-label").textContent === "সব" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "35" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden"));
  click(d.querySelector('[data-nav="wishes-invites"]'));
  await sleep(120);
  check("old persisted selects ignored: ভিডিও opens on জন্মদিন, 2 designs",
    d.querySelector("#wishMediaTabs .category-select-label").textContent === "জন্মদিন" &&
    d.querySelector("#galleryMosaic").dataset.totalTemplates === "2" &&
    !d.querySelector("#galleryMosaic").classList.contains("hidden"));
  dom.window.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("ERROR", e);
  process.exit(1);
});
