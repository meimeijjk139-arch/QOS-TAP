// QOS TAP сервері: index.html-ді береді және Gemini-ге сұрауды өз кілтіңізбен жібереді.
// Кілт тек .env файлында тұрады — браузерге ешқашан жіберілмейді.
const http = require("http");
const fs = require("fs");
const path = require("path");

// ---- .env оқу (қосымша пакетсіз) ----
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const KEY = process.env.GEMINI_API_KEY || "";
const PORT = Number(process.env.PORT) || 3000;
const HAS_KEY = /^[\x21-\x7e]+$/.test(KEY) && !KEY.includes("СІЗДІҢ");
const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

if (!HAS_KEY) {
  console.warn("\n⚠️  .env файлына GEMINI_API_KEY жазылмаған! ИИ жұмыс істемейді, шаблондар ғана қалады.\n");
}

// ---- index.html-ді кілтсіз жұмыс істейтіндей етіп түзету ----
const PATCHES = [
  ["https://generativelanguage.googleapis.com/v1beta/models/", "/api/gemini/"],
  ["if(D.settings.key){try{", "if(true){try{"],
  ["const k=!!D.settings.key;", "const k=true;"],
  ["if(!D.settings.key)throw 0;", "if(0)throw 0;"],
];
function loadPage() {
  const candidates = [
    path.join(__dirname, "public", "index.html"),
    path.join(__dirname, "index.html"),
  ];
  let file = candidates.find(f => fs.existsSync(f));
  if (!file) throw new Error("index.html табылмады (public/ немесе түбірде)");
  let html = fs.readFileSync(file, "utf8");
  for (const [from, to] of PATCHES) {
    if (html.includes(from)) html = html.split(from).join(to);
    else console.warn("⚠️  index.html ішінен табылмады:", from);
  }
  return html;
}

// ---- Gemini-ге сұрауды жіберу ----
async function proxy(req, res, model) {
  if (!HAS_KEY) { res.writeHead(500); return res.end(JSON.stringify({ error: ".env ішінде GEMINI_API_KEY жоқ" })); }
  if (!/^[\w.-]+$/.test(model)) model = DEFAULT_MODEL;
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 200_000) { res.writeHead(413); return res.end("Too large"); }
  }
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": KEY }, body }
    );
    const text = await r.text();
    if (!r.ok) console.warn("Gemini қатесі", r.status, text.slice(0, 300));
    res.writeHead(r.status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(text);
  } catch (e) {
    console.error("Gemini-ге қосылу мүмкін болмады:", e.message);
    res.writeHead(502); res.end(JSON.stringify({ error: e.message }));
  }
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const m = url.pathname.match(/^\/api\/gemini\/([^/:]+):generateContent$/);
  if (m && req.method === "POST") return proxy(req, res, decodeURIComponent(m[1]));
  if (url.pathname === "/" || url.pathname === "/index.html") {
    try {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(loadPage());
    } catch (e) {
      console.error(e);
      if (res.headersSent) return res.end();
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("index.html табылмады. Файлды public/index.html немесе түбірге салыңыз.");
    }
  }
  res.writeHead(404); res.end("Not found");
}).listen(PORT, () => console.log(`✅ QOS TAP іске қосылды: http://localhost:${PORT}`));
