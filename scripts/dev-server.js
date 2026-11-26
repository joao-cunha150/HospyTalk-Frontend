// Servidor LOCAL do frontend (Node puro, sem dependências): arquivos estáticos, rotas SPA e /config.js gerado.
// Uso:  node scripts/dev-server.js        (PORT=5173, API_URL=http://localhost:3000 por padrão)
//       API_URL=https://meu-backend.onrender.com PORT=8080 node scripts/dev-server.js
// Em desenvolvimento o backend deve liberar esta origem:  CORS_ORIGINS=http://localhost:5173 npm start
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const PORT = +process.env.PORT || 5173;
const API_URL = String(process.env.API_URL ?? "http://localhost:3000").trim().replace(/\/+$/, "");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json", ".txt": "text/plain; charset=utf-8" };
// Só estas partes do projeto são públicas (nada de scripts, testes ou package.json).
const PUBLIC = ["index.html", "css", "js", "img"];

http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  if (p === "/config.js") { // gerado a partir de API_URL (o config.js do repositório fica vazio)
    res.writeHead(200, { "Content-Type": MIME[".js"], "Cache-Control": "no-store" });
    return res.end(`window.HOSPYTALK_API_URL = ${JSON.stringify(API_URL)};\n`);
  }
  const file = p === "/" ? "index.html" : p.replace(/^\/+/, ""), top = file.split("/")[0], target = path.join(ROOT, file);
  if (file.includes("..") || !target.startsWith(ROOT + path.sep)) { res.writeHead(400); return res.end(); }
  const spa = () => fs.readFile(path.join(ROOT, "index.html"), (e, html) => { res.writeHead(e ? 500 : 200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache" }); res.end(e ? "Erro" : html); });
  if (!PUBLIC.includes(top)) return path.extname(file) ? (res.writeHead(404), res.end("Não encontrado")) : spa(); // /dashboard, /login, /pesquisa/x, /tv-wall...
  fs.readFile(target, (e, c) => {
    if (e) return path.extname(file) ? (res.writeHead(404), res.end("Não encontrado")) : spa();
    res.writeHead(200, { "Content-Type": MIME[path.extname(target)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(c);
  });
}).listen(PORT, () => console.log(`Frontend HospyTalk em http://localhost:${PORT}  (API: ${API_URL || "mesma origem"})`));
