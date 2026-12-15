/* Smritighor — profile-menu template uploads (ছবির ফ্রেম যোগ / শুভেচ্ছা যোগ).
   Run: NODE_PATH=/tmp/smriti-test2/node_modules node tests/template-upload.test.js
   Covers: admin-only menu items, upload modal, IndexedDB storage with NO
   size limit (a 27.4 MB .ai file must be accepted whole), pending list
   with Bangla size text, and delete. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const { IDBFactory } = require("fake-indexeddb");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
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

console.log("== Static checks ==");
check("menu item ছবির ফ্রেম যোগ exists", /id="menuAddFrame"[^>]*>ছবির ফ্রেম যোগ</.test(html));
check("menu item শুভেচ্ছা যোগ exists", /id="menuAddWish"[^>]*>শুভেচ্ছা যোগ</.test(html));
check("modal exists", html.includes('id="templateUploadModal"'));
check("design input accepts .pdf,.ai,.psd",
  /id="templateDesignInput"[^>]*accept="\.pdf,\.ai,\.psd"/.test(html));
check("font input accepts font formats + multiple",
  /id="templateFontInput"[^>]*accept="\.ttf,\.otf,\.woff,\.woff2"[^>]*multiple/.test(html));
check("exact hint line present",
  html.includes("আপলোড এই ব্রাউজারে সেভ থাকে। আপলোডের পর Mini ওই ডিজাইন অনুযায়ী টেমপ্লেট রেডি করে দেবে — চাইলে ফাইলটা চ্যাটেও পাঠাতে পারেন।"));
check("no MB size cap in template-upload code",
  !/fileSize\s*(>|>=)\s*\d/.test(js) && !/size\s*>\s*\d+\s*\*\s*1024/.test(js));

function makeDom(seedUser) {
  const factory = new IDBFactory();
  const dom = new JSDOM(html, {
    url: "https://smritighor.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.indexedDB = factory;
  if (seedUser) {
    window.localStorage.setItem("smritighor-user", JSON.stringify(seedUser));
  }
  const script = window.document.createElement("script");
  script.textContent = js;
  window.document.body.appendChild(script);
  return { dom, factory };
}
const click = (el) =>
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
function setFiles(window, input, files) {
  Object.defineProperty(input, "files", { configurable: true, value: files });
}

(async () => {
  console.log("== DOM: logged out ==");
  {
    const { dom } = makeDom(null);
    const d = dom.window.document;
    check("logged out: ছবির ফ্রেম যোগ hidden", d.getElementById("menuAddFrame").classList.contains("hidden"));
    check("logged out: শুভেচ্ছা যোগ hidden", d.getElementById("menuAddWish").classList.contains("hidden"));
    dom.window.close();
  }

  console.log("== DOM: non-owner login ==");
  {
    const { dom } = makeDom({ email: "guest@example.com", name: "Guest" });
    const d = dom.window.document;
    check("guest: ছবির ফ্রেম যোগ hidden", d.getElementById("menuAddFrame").classList.contains("hidden"));
    check("guest: শুভেচ্ছা যোগ hidden", d.getElementById("menuAddWish").classList.contains("hidden"));
    dom.window.close();
  }

  console.log("== DOM: owner — upload flow ==");
  {
    const { dom, factory } = makeDom({ email: "nurmohammod346@gmail.com", name: "Nur" });
    const { window } = dom;
    const d = window.document;
    check("owner: ছবির ফ্রেম যোগ visible", !d.getElementById("menuAddFrame").classList.contains("hidden"));
    check("owner: শুভেচ্ছা যোগ visible", !d.getElementById("menuAddWish").classList.contains("hidden"));

    // Open the frame upload view
    click(d.getElementById("profileBtn"));
    click(d.getElementById("menuAddFrame"));
    check("frame view opens", !d.getElementById("templateUploadModal").classList.contains("hidden"));
    check("frame title", d.getElementById("templateUploadTitle").textContent === "নতুন ছবির ফ্রেম ডিজাইন");
    check("design input accept attr in DOM",
      d.getElementById("templateDesignInput").getAttribute("accept") === ".pdf,.ai,.psd");

    // Save with no file -> warning, nothing stored
    click(d.getElementById("templateUploadSaveBtn"));
    await sleep(100);
    check("no-file save warns", d.getElementById("templateUploadStatus").textContent.includes("বেছে নিন"));

    // Save a small PDF + one font. NOTE: Node-realm File is used on purpose —
    // fake-indexeddb (Node realm) cannot structured-clone jsdom-realm Files
    // (it stores them as empty objects). In a real browser File and
    // IndexedDB share one realm and round-trip natively, exactly as the
    // existing editor panel's pdfBlob storage already relies on.
    const pdf = new File(["%PDF-1.4 fake"], "frame-design.pdf", { type: "application/pdf" });
    const font = new File(["fontdata"], "MyFont.ttf", { type: "font/ttf" });
    setFiles(window, d.getElementById("templateDesignInput"), [pdf]);
    setFiles(window, d.getElementById("templateFontInput"), [font]);
    click(d.getElementById("templateUploadSaveBtn"));
    const listed1 = await until(() => d.querySelectorAll("#templateUploadList li").length === 1);
    check("pending list shows 1 upload", listed1);
    const li1 = d.querySelector("#templateUploadList li");
    check("list shows file name", li1 && li1.textContent.includes("frame-design.pdf"));
    check("list shows kind ছবির ফ্রেম", li1 && li1.textContent.includes("ছবির ফ্রেম"));
    check("list shows size", li1 && /B|KB|MB/.test(li1.textContent));
    check("status confirms save", d.getElementById("templateUploadStatus").textContent.includes("সেভ হয়েছে"));

    // Switch to wish view and save a 27.4 MB .ai file (over the 25 MB concern)
    click(d.getElementById("closeTemplateUploadBtn"));
    check("modal closes", d.getElementById("templateUploadModal").classList.contains("hidden"));
    click(d.getElementById("menuAddWish"));
    check("wish title", d.getElementById("templateUploadTitle").textContent === "নতুন শুভেচ্ছা ডিজাইন");
    const BIG = Math.floor(27.4 * 1024 * 1024);
    const ai = new File([new Uint8Array(BIG)], "big-invite.ai", { type: "application/octet-stream" });
    setFiles(window, d.getElementById("templateDesignInput"), [ai]);
    setFiles(window, d.getElementById("templateFontInput"), []);
    click(d.getElementById("templateUploadSaveBtn"));
    const listed2 = await until(() => d.querySelectorAll("#templateUploadList li").length === 2);
    check("27.4 MB .ai accepted — list shows 2 uploads", listed2);
    const first = d.querySelector("#templateUploadList li");
    check("big file listed first with ২৭.৪ MB",
      first && first.textContent.includes("big-invite.ai") && first.textContent.includes("২৭.৪ MB"));
    check("big file tagged শুভেচ্ছা", first && first.textContent.includes("শুভেচ্ছা"));

    // Verify the IndexedDB records directly (whole blob stored, both stores intact)
    const db = await new Promise((resolve, reject) => {
      const req = factory.open("smritighor-design-uploads", 2);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    check("DB has uploads + templateUploads stores",
      db.objectStoreNames.contains("uploads") && db.objectStoreNames.contains("templateUploads"));
    const records = await new Promise((resolve, reject) => {
      const req = db.transaction("templateUploads", "readonly").objectStore("templateUploads").getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    check("2 records stored", records.length === 2);
    const bigRec = records.find((r) => r.fileName === "big-invite.ai");
    check("big record kind=wish", bigRec && bigRec.kind === "wish");
    check("big record size exact", bigRec && bigRec.fileSize === BIG);
    check("big blob stored whole", bigRec && bigRec.designBlob && bigRec.designBlob.size === BIG);
    check("big record has upload time", bigRec && typeof bigRec.uploadedAt === "number");
    const pdfRec = records.find((r) => r.fileName === "frame-design.pdf");
    check("pdf record kind=frame + font kept",
      pdfRec && pdfRec.kind === "frame" && pdfRec.fontFiles.length === 1 && pdfRec.fontFiles[0].name === "MyFont.ttf");
    db.close();

    // Delete the big upload from the list
    const delBtn = first.querySelector(".template-upload-delete");
    check("delete button present", !!delBtn);
    click(delBtn);
    const afterDelete = await until(() => d.querySelectorAll("#templateUploadList li").length === 1);
    check("delete removes item from list", afterDelete);
    check("remaining item is the pdf",
      d.querySelector("#templateUploadList li").textContent.includes("frame-design.pdf"));

    // Regression spot-checks: galleries + editor upload panel still in DOM
    check("frame gallery mosaic still rendered",
      d.querySelector("#galleryMosaic").dataset.totalTemplates === "128" &&
      d.querySelectorAll("#galleryMosaic .gallery-mosaic-tile").length > 0);
    check("editor design-upload panel still present", !!d.getElementById("designUploadGroup"));
    check("login modal still present", !!d.getElementById("loginModal"));
    dom.window.close();
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error("TEST ERROR", e);
  process.exit(1);
});
