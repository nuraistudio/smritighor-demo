/* A4-only catalog + contain-pad artwork + admin "ঠিক আছে" save
   (owner, 2026-12-15 22:31-22:38). Run: node tests/a4-admin-save.test.js */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}
// Every artwork asset is exact A4 ratio (vertical or landscape).
function webpSize(buf) {
  // VP8X / VP8L / VP8 dimension parsing (same as other tests).
  const type = buf.toString("ascii", 12, 16);
  if (type === "VP8X") return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (type === "VP8L") {
    const b = buf.readUInt32LE(21);
    return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)];
  }
  return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
}
for (const f of fs.readdirSync(path.join(root, "assets")).filter((x) => x.endsWith(".webp"))) {
  const [w, h] = webpSize(fs.readFileSync(path.join(root, "assets", f)));
  const r = w / h;
  check(`${f} A4 ratio ${w}x${h}`, Math.abs(r - 0.7071) < 0.01 || Math.abs(r - 1.4142) < 0.01);
}
check("A4-only catalog gate", js.includes('TEMPLATES[i].sizeId !== "A4"'));
check("contain-pad specs present", js.includes("pad: PAD_08") && js.includes("artworkSafeMap(sizeObj.widthIn, sizeObj.heightIn, spec.iw, spec.ih, spec.safe, spec.pad)"));
check("export pad transform", js.includes("artPad.x0") && js.includes("Number(st.width) > 0 && hit.value === t"));
check("ঠিক আছে button label", html.includes("<span>ঠিক আছে</span>") && !html.includes("<span>এখানে এডিট করুন</span>"));
check("save wiring", js.includes('editDesignBtn.addEventListener("click", saveAdminDesign)') && js.includes("persistAdminSaved(templateId, snapshot)"));
check("idle/active classes", css.includes("#editDesignBtn.is-idle") && css.includes("#editDesignBtn.is-active"));
check("one align button + popup options (Facebook panel replaced arrows)", js.includes('data-att="align"') && js.includes("att-align-menu") && js.includes('value: "left"'));
check("box width handles", js.includes('"nw", "ne", "sw", "se", "w", "e"') && css.includes(".handle-e"));
check("width wrap apply", js.includes("el.style.overflowWrap = \"break-word\""));
check("upload whole photo fit", js.includes("defaultPhotoTransform(probe.naturalWidth") && !js.includes("settle({ zoom: 1,"));
check("wish stage A4", css.includes("aspect-ratio: 8.27 / 11.69") && css.includes("aspect-ratio: 11.69 / 8.27"));
console.log(`a4-admin-save: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
