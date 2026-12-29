const fs = require("fs");
const path = require("path");

// Call right after you create a case's context: const ev = await startEvidence(context, "TC-1");
// When the case is over, before context.close(): const files = await ev.finish("passed" | "failed" | "blocked");
// finish writes <case>-console.log and <case>-network.json, keeps <case>-trace.zip only when the status is not "passed",
// and returns the file names to add to the case's evidence.
async function startEvidence(context, caseId, outDir) {
  const out = outDir || process.env.QA_EVIDENCE_DIR || "/mnt/session/outputs";
  const stem = String(caseId).toLowerCase();
  const messages = [];
  const requests = [];
  const started = new Map();
  await context.tracing.start({ screenshots: true, snapshots: true });
  const watch = (page) => {
    page.on("console", (m) => messages.push({ level: m.type(), text: m.text(), url: page.url() }));
    page.on("pageerror", (e) => messages.push({ level: "error", text: String((e && e.message) || e), url: page.url() }));
  };
  context.pages().forEach(watch);
  context.on("page", watch);
  context.on("request", (r) => started.set(r, Date.now()));
  const done = (r, status, failed) => requests.push({ method: r.method(), url: r.url(), status: status, failed: failed, duration: Date.now() - (started.get(r) || Date.now()) });
  context.on("response", (res) => done(res.request(), res.status(), false));
  context.on("requestfailed", (r) => done(r, null, true));
  return {
    async finish(status) {
      fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, stem + "-console.log"), messages.map((m) => JSON.stringify(m)).join("\n") + (messages.length ? "\n" : ""));
      fs.writeFileSync(path.join(out, stem + "-network.json"), JSON.stringify(requests, null, 2));
      const keep = status !== "passed";
      await context.tracing.stop(keep ? { path: path.join(out, stem + "-trace.zip") } : {});
      return [stem + "-console.log", stem + "-network.json"].concat(keep ? [stem + "-trace.zip"] : []);
    },
  };
}

module.exports = { startEvidence };
