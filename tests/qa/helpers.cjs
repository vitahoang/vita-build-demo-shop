const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { startEvidence } = require("./evidence.cjs");

const BASE_URL = process.env.BASE_URL || "https://vita-build-demo-shop.vercel.app";
const OUT = process.env.QA_EVIDENCE_DIR || "/mnt/session/outputs";
const RESULTS = process.env.QA_RESULTS_DIR || "/workspace/qa/results";

// Runs one case. body(page, shot) returns { ok, notes }: ok false means the app differs from the expected result (failed).
// A thrown error means the test itself could not run (blocked). Every case is recorded on video; only a non-passing one keeps it.
async function runCase(id, body) {
  const stem = id.toLowerCase();
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(RESULTS, { recursive: true });
  const videoDir = path.join(RESULTS, "video-" + stem);
  const browser = await chromium.launch({ slowMo: 500 });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 720 }, recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } } });
  const ev = await startEvidence(context, id);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  let status = "blocked";
  let notes = "";
  try {
    const r = await body(page, (name) => page.screenshot({ path: path.join(OUT, name || stem + ".png") }));
    status = r.ok ? "passed" : "failed";
    notes = r.notes;
  } catch (e) {
    status = "blocked";
    notes = "The test could not finish: " + String((e && e.message) || e).split("\n")[0];
    try { await page.screenshot({ path: path.join(OUT, stem + ".png") }); } catch (_) {}
  }
  const files = await ev.finish(status);
  const video = page.video();
  await context.close();
  const evidence = [stem + ".png"].concat(files);
  if (status !== "passed" && video) {
    await video.saveAs(path.join(OUT, stem + ".webm"));
    evidence.push(stem + ".webm");
  }
  await browser.close();
  fs.rmSync(videoDir, { recursive: true, force: true });
  fs.writeFileSync(path.join(RESULTS, stem + ".json"), JSON.stringify({ id, status, notes, evidence }, null, 2));
  return { status, notes };
}

module.exports = { runCase, BASE_URL };
