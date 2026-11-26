// Build do frontend para hospedagem estática (Render Static Site, Netlify, Cloudflare Pages...). Node puro, sem dependências.
// Uso:  API_URL=https://hospytalk-backend.onrender.com node scripts/build.js      → gera dist/
// Variáveis: API_URL (endereço do backend, sem barra final) e OUT_DIR (pasta de saída; padrão: dist).
// O build copia index.html, css, js e img; gera config.js com a URL da API, _redirects (rotas SPA) e _headers (segurança + CSP).
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = path.resolve(process.env.OUT_DIR || path.join(ROOT, "dist"));
const API_URL = String(process.env.API_URL || "").trim().replace(/\/+$/, "");

let apiOrigin = "";
if (API_URL) {
  try { const u = new URL(API_URL); if (!/^https?:$/.test(u.protocol)) throw Error(); apiOrigin = u.origin; }
  catch { console.error(`API_URL inválida: "${API_URL}". Use um endereço http(s), por exemplo https://hospytalk-backend.onrender.com`); process.exit(1); }
} else console.warn("Aviso: API_URL não definida. O frontend vai procurar a API na mesma origem (só funciona com o backend servindo o frontend).");
// Segurança: nunca apagar a raiz do projeto nem uma pasta que a contenha.
if (OUT === ROOT || ROOT.startsWith(OUT + path.sep)) { console.error("OUT_DIR inválido: não pode ser a pasta do projeto."); process.exit(1); }

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const item of ["index.html", "css", "js", "img"]) fs.cpSync(path.join(ROOT, item), path.join(OUT, item), { recursive: true });
fs.writeFileSync(path.join(OUT, "config.js"), `window.HOSPYTALK_API_URL = ${JSON.stringify(API_URL)};\n`);
// Rotas de tela (/login, /dashboard, /pesquisa/:setor, /tv-wall) devolvem a página principal.
fs.writeFileSync(path.join(OUT, "_redirects"), "/*  /index.html  200\n");
const CSP = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'${apiOrigin ? " " + apiOrigin : ""}; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
fs.writeFileSync(path.join(OUT, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: same-origin\n  Content-Security-Policy: ${CSP}\n`);
console.log(`Build pronto em ${OUT}`);
console.log(`  API: ${API_URL || "(mesma origem)"}`);
console.log(`  Content-Security-Policy: ${CSP}`);
