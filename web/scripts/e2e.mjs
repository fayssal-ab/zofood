// End-to-end check of the order flow in headless Chrome (CDP, no extra deps).
// Needs the app running. Run: node scripts/e2e.mjs [baseUrl] [screenshotDir]
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv[2] ?? "http://localhost:3123";
const outDir = process.argv[3] ?? tmpdir();
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), "zofood-e2e-"));
const chrome = spawn(process.env.CHROME ?? "google-chrome", [
  "--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--window-size=412,915", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const goto = async (path) => {
  await send("Page.navigate", { url: base + path });
  await sleep(3500);
};
const shot = async (name) => {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(data, "base64"));
};
const click = (text) =>
  evaluate(`(() => {
    const el = [...document.querySelectorAll("button, a")].find((b) => b.textContent.replace(/\\s+/g, " ").includes(${JSON.stringify(text)}));
    if (!el) throw new Error("not found: " + ${JSON.stringify(text)});
    el.click(); return true;
  })()`);
const results = [];
const check = (name, ok, info = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  → " + info : ""}`);
};

try {
  let targets;
  for (let i = 0; i < 30; i++) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      if (targets.length) break;
    } catch {}
    await sleep(300);
  }
  ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.rej(new Error(msg.error.message));
      else p.res(msg.result);
    }
  };
  await send("Page.enable");
  await send("Runtime.enable");
  // Small Android phone.
  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const errors = [];
  ws.addEventListener("message", (m) => {
    const msg = JSON.parse(m.data);
    if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.exception?.description ?? "exception");
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
  });

  // 1. Product sheet via share link, customise, add.
  await goto("/menu/?p=tacos.zofood");
  check("sheet opens from ?p= link", await evaluate(`!!document.querySelector('[role=dialog]')`));
  await click("L53");
  await click("Gratiné");
  await click("Algérienne");
  await click("Biggy");
  await sleep(1500);
  const btn = await evaluate(`[...document.querySelectorAll('[role=dialog] button')].at(-1).textContent`);
  check("size L + gratiné price on add button (53 + 8)", btn.includes("61"), btn);
  await shot("e2e-sheet");
  await click("Ajouter");
  await sleep(800);
  const cart = await evaluate(`JSON.parse(localStorage.getItem("zofood")).state.items`);
  check("item saved in cart", cart.length === 1 && cart[0].size === "L" && cart[0].extras[0] === "gratine" && cart[0].sauces.length === 2, JSON.stringify(cart[0]));

  // 2. Same item again merges quantity.
  await goto("/menu/?p=tacos.zofood");
  await click("L53");
  await click("Gratiné");
  await click("Algérienne");
  await click("Biggy");
  await click("Ajouter");
  await sleep(600);
  const cart2 = await evaluate(`JSON.parse(localStorage.getItem("zofood")).state.items`);
  check("identical item merges (qty 2)", cart2.length === 1 && cart2[0].qty === 2, `qty=${cart2[0]?.qty}`);

  // 3. Cart → validation → WhatsApp message.
  await goto("/panier/");
  await evaluate(`window.__opened = []; window.open = (u) => { if (u) window.__opened.push(u); return { close() {}, location: { set href(x) { window.__opened.push(x); } } }; }; true`);
  await click("Commander sur WhatsApp");
  await sleep(300);
  check("blocked without name/address", (await evaluate(`window.__opened.length`)) === 0);
  await evaluate(`(() => {
    const set = (el, v) => { const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
    set(document.querySelector('input[autocomplete=name]'), "Yassine");
    set(document.querySelector('textarea'), "Agdal, rue 12, imm 4");
    return true;
  })()`);
  await sleep(300);
  await click("Commander sur WhatsApp");
  await sleep(300);
  const url = await evaluate(`window.__opened[0] ?? ""`);
  const msg = decodeURIComponent(url.split("text=")[1] ?? "");
  check("opens wa.me with restaurant number", url.startsWith("https://wa.me/212670970997"), url.slice(0, 40));
  check("message lists item, sauces and total", msg.includes("*2 x Tacos Zofood* · Taille L") && msg.includes("2 x 61 DH = 122 DH") && msg.includes("Gratiné (fromage)") && msg.includes("Algérienne, Biggy") && msg.includes("*TOTAL À PAYER : 122 DH*"), msg.split("\n").slice(0, 6).join(" | "));
  check("message has delivery address", msg.includes("Adresse : Agdal, rue 12"));
  await shot("e2e-cart");

  // 4. Arabic / RTL.
  await goto("/panier/?lang=ar");
  check("RTL applied for Arabic", (await evaluate(`document.documentElement.dir`)) === "rtl");
  await shot("e2e-cart-ar");

  // 5. Booking.
  await goto("/reservation/?lang=fr");
  await evaluate(`window.__opened = []; window.open = (u) => { if (u) window.__opened.push(u); return { close() {}, location: { set href(x) { window.__opened.push(x); } } }; }; true`);
  await click("Réserver sur WhatsApp");
  await sleep(300);
  const b = decodeURIComponent((await evaluate(`window.__opened[0] ?? ""`)).split("text=")[1] ?? "");
  check("booking message (name prefilled from cart)", b.includes("DEMANDE DE RÉSERVATION") && b.includes("Nom : Yassine") && b.includes("Nombre de personnes : 2"), b.split("\n").slice(0, 5).join(" | "));
  await shot("e2e-booking");

  // 6. No horizontal overflow on any page, in LTR and RTL.
  for (const lang of ["fr", "ar"]) {
    for (const path of ["/", "/menu/", "/panier/", "/reservation/", "/infos/", "/confidentialite/"]) {
      await goto(`${path}?lang=${lang}`);
      // Readable content (text, buttons, images) must stay inside the viewport. Only things inside
      // horizontal scrollers (carousels, chips) or decorative layers (aria-hidden) may stick out.
      const o = await evaluate(`(() => { const w = innerWidth; const bad = [...document.querySelectorAll("h1,h2,h3,p,button,a,img,input,label,li")].filter((e) => {
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false;
        if (e.closest("[aria-hidden=true]")) return false;
        let p = e.parentElement; while (p) { const ov = getComputedStyle(p).overflowX; if (ov === "auto" || ov === "scroll") return false; p = p.parentElement; }
        return r.right > w + 1 || r.left < -1; }).slice(0, 3).map((e) => e.tagName + ":" + (e.textContent || e.getAttribute("src") || "").trim().slice(0, 30));
        return { sw: document.documentElement.scrollWidth, w, bad }; })()`);
      check(`no overflow ${lang} ${path}`, o.sw <= o.w && o.bad.length === 0, o.bad.length ? o.bad.join(", ") : "");
    }
  }
  await goto("/?lang=fr");
  await shot("e2e-home-360");
  // Desktop.
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  for (const path of ["/", "/menu/", "/panier/", "/reservation/", "/infos/"]) {
    await goto(`${path}?lang=ar`);
    const sw = await evaluate(`document.documentElement.scrollWidth <= innerWidth`);
    check(`no overflow desktop ar ${path}`, sw);
  }
  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });

  // 7. Offline (production only: the service worker is registered in production builds).
  await goto("/");
  await sleep(2500);
  const hasSW = await evaluate(`navigator.serviceWorker.getRegistration().then((r) => !!r)`);
  if (hasSW) {
    await goto("/menu/?lang=fr");
    await send("Network.enable");
    await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await goto("/menu/");
    const text = await evaluate(`document.body.innerText`);
    check("menu works offline", text.includes("Pasticcio") && text.includes("Margherita"), text.slice(0, 120).replace(/\n/g, " "));
    await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  } else {
    console.log("SKIP  offline check (no service worker in dev)");
  }

  // 8. No runtime errors.
  const real = errors.filter((e) => !/WebGL|GPU|swiftshader|THREE\.|Download the React DevTools/i.test(e));
  check("no JS errors", real.length === 0, real.slice(0, 3).join(" || "));
} catch (e) {
  check("e2e run", false, e.message);
} finally {
  ws?.close();
  chrome.kill();
}
const failed = results.filter((r) => !r).length;
console.log(failed ? `\n${failed} FAILED` : "\nALL PASSED");
process.exit(failed ? 1 : 0);
