// usage: node syn_check.js fragment.html  -> synopsis + trailer in the film panel and Próximamente
const { JSDOM } = require("jsdom"); const fs = require("fs");
const errors = [];
const dom = new JSDOM("<!doctype html><html><head></head><body>" + fs.readFileSync(process.argv[2], "utf8") + "</body></html>", {
  runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) { w.addEventListener("error", e => errors.push(e.message)); w.HTMLElement.prototype.scrollIntoView = () => {}; } });
const w = dom.window, d = w.document;
const click = el => el && el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
const log = (k, v) => console.log(k.padEnd(28), v);
setTimeout(() => {
  click(d.querySelector('#days [data-d="all"]'));
  const seen = new Set();
  for (const el of d.querySelectorAll("[data-film]")) {
    const i = +el.dataset.film; if (seen.has(i) || i > 9) continue; seen.add(i);
    click(el);
    const b = d.getElementById("panelBody"), a = b.querySelector("a.trailer"), s = b.querySelector(".syn p");
    log("film " + i, (a ? a.textContent + " -> " + a.href.slice(0, 75) : "NO TRAILER LINK") + " | syn: " + (s ? s.textContent.slice(0, 50) : "none"));
  }
  click(d.querySelector('[data-lang="en"]'));
  log("upcoming trailer links", d.querySelectorAll(".up a.trailer").length + " rows, synopses " + d.querySelectorAll(".up .syn").length);
  log("ERRORS", errors.length ? errors.join(" | ") : "none");
  process.exit(0);
}, +(process.env.W || 3000));
