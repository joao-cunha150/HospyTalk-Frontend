// Testes do frontend (Node puro): integridade do index.html, URL da API, servidor local e build para hospedagem estática.
// Não dependem do backend: o que depende dos dois (CORS, modo só API) é testado em backend/tests/api.test.js.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), os = require("node:os"), vm = require("node:vm");
const { spawn, spawnSync } = require("node:child_process"), http = require("node:http");
const ROOT = path.join(__dirname, ".."), read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const get = (port, p) => new Promise((resolve, reject) => { http.get({ hostname: "localhost", port, path: p }, (r) => { let d = ""; r.on("data", (c) => (d += c)); r.on("end", () => resolve({ status: r.statusCode, headers: r.headers, body: d })); }).on("error", reject); });
const jsFiles = () => fs.readdirSync(path.join(ROOT, "js")).filter((f) => f.endsWith(".js")).map((f) => "js/" + f);

test("index.html: todo script, estilo e ícone existe; config.js vem antes do core.js; nada externo", () => {
  const html = read("index.html"), refs = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 15);
  for (const r of refs) if (r !== "/config.js") assert.ok(fs.existsSync(path.join(ROOT, r.slice(1))), "arquivo inexistente: " + r);
  assert.ok(html.indexOf('src="/config.js"') >= 0 && html.indexOf('src="/config.js"') < html.indexOf('src="/js/core.js"'), "config.js precisa carregar antes do core.js");
  assert.ok(!/(?:src|href)="https?:\/\//.test(html), "o frontend não pode carregar recursos externos (CDN, fontes, serviços)");
});
test("config.js do repositório fica vazio (mesma origem) e define window.HOSPYTALK_API_URL", () => {
  const w = {}; vm.runInNewContext(read("config.js"), { window: w }); assert.equal(w.HOSPYTALK_API_URL, "");
});
test("toda chamada de rede do frontend passa por apiUrl() (nenhum fetch com caminho fixo)", () => {
  const files = jsFiles().filter((f) => !f.includes("vendor")), found = [];
  for (const f of files) for (const m of read(f).matchAll(/fetch\(([^)]{0,40})/g)) found.push([f, m[1]]);
  assert.ok(found.length >= 3, "esperava ao menos 3 chamadas fetch");
  for (const [f, arg] of found) assert.ok(arg.startsWith("apiUrl("), `${f}: fetch(${arg}…) deve usar apiUrl()`);
  assert.ok(!/XMLHttpRequest|axios|\.sendBeacon/.test(files.map(read).join("")));
});
test("core.js: apiUrl() usa HOSPYTALK_API_URL, remove a barra final e vazio = mesma origem", () => {
  const src = read("js/core.js"), build = (url) => { const w = { HOSPYTALK_API_URL: url }; const ctx = { window: w, document: { querySelector: () => null }, localStorage: {}, fetch: () => Promise.reject(Error("x")) }; vm.runInNewContext(src + "\nthis.apiUrl = apiUrl; this.API_BASE = API_BASE;", ctx); return ctx; };
  assert.equal(build("").apiUrl("/api/sectors"), "/api/sectors"); assert.equal(build(undefined).apiUrl("/api/sectors"), "/api/sectors");
  assert.equal(build("https://api.exemplo.com").apiUrl("/api/sectors"), "https://api.exemplo.com/api/sectors");
  assert.equal(build("https://api.exemplo.com///").apiUrl("/api/login"), "https://api.exemplo.com/api/login");
});
test("dev-server: arquivos, rotas SPA, /config.js gerado e nada de scripts/package.json", async () => {
  const PORT = 3410, s = spawn(process.execPath, [path.join(ROOT, "scripts", "dev-server.js")], { env: { ...process.env, PORT: String(PORT), API_URL: "http://localhost:3999/" }, stdio: "ignore" });
  try {
    for (let i = 0; i < 40; i++) { try { await get(PORT, "/"); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const cfg = await get(PORT, "/config.js"); assert.equal(cfg.status, 200); assert.match(cfg.body, /HOSPYTALK_API_URL = "http:\/\/localhost:3999"/); // barra final removida
    for (const p of ["/", "/login", "/dashboard", "/pesquisa/recepcao", "/tv-wall", "/blackboard", "/dashboard#ouvidoria"]) { const r = await get(PORT, p); assert.equal(r.status, 200, p); assert.match(r.headers["content-type"], /text\/html/); assert.match(r.body, /id="app"/); }
    for (const [p, ct] of [["/css/theme.css", /css/], ["/js/core.js", /javascript/], ["/js/vendor/qrcode.js", /javascript/], ["/img/fhdod-logo.png", /png/]]) { const r = await get(PORT, p); assert.equal(r.status, 200, p); assert.match(r.headers["content-type"], ct); }
    for (const p of ["/scripts/build.js", "/scripts/dev-server.js", "/package.json", "/tests/frontend.test.js", "/js/nao-existe.js", "/css/nao-existe.css"]) assert.equal((await get(PORT, p)).status, 404, p);
    assert.notEqual((await get(PORT, "/../package.json")).status, 200);
  } finally { s.kill(); }
});
test("build: gera dist com config.js, rotas SPA, cabeçalhos com a CSP da API e sem scripts nem testes", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "hp-front-")), run = (env) => spawnSync(process.execPath, [path.join(ROOT, "scripts", "build.js")], { env: { ...process.env, OUT_DIR: out, ...env }, encoding: "utf8" });
  try {
    const r = run({ API_URL: "https://hospytalk-backend.exemplo.com/" }); assert.equal(r.status, 0, r.stderr);
    for (const f of ["index.html", "config.js", "_redirects", "_headers", "css/theme.css", "js/core.js", "js/vendor/qrcode.js", "img/fhdod-logo.png"]) assert.ok(fs.existsSync(path.join(out, f)), "falta " + f);
    for (const f of ["scripts", "tests", "package.json"]) assert.ok(!fs.existsSync(path.join(out, f)), "não deveria ir para dist: " + f);
    const w = {}; vm.runInNewContext(fs.readFileSync(path.join(out, "config.js"), "utf8"), { window: w }); assert.equal(w.HOSPYTALK_API_URL, "https://hospytalk-backend.exemplo.com");
    assert.match(fs.readFileSync(path.join(out, "_redirects"), "utf8"), /\/\*\s+\/index\.html\s+200/);
    const h = fs.readFileSync(path.join(out, "_headers"), "utf8"); assert.match(h, /connect-src 'self' https:\/\/hospytalk-backend\.exemplo\.com;/); assert.match(h, /default-src 'self'/); assert.match(h, /frame-ancestors 'none'/); assert.match(h, /X-Content-Type-Options: nosniff/);
    assert.ok(!/https?:\/\/(?!hospytalk-backend\.exemplo\.com)/.test(h), "a CSP só pode liberar a API");
    // Sem API_URL: aviso e config vazio (mesma origem). URL inválida: erro e nada é gerado.
    const r2 = run({ API_URL: "" }); assert.equal(r2.status, 0); assert.match(r2.stderr, /API_URL não definida/); vm.runInNewContext(fs.readFileSync(path.join(out, "config.js"), "utf8"), { window: w }); assert.equal(w.HOSPYTALK_API_URL, "");
    for (const bad of ["ftp://x.com", "não é url", "javascript:alert(1)"]) { const r3 = run({ API_URL: bad }); assert.equal(r3.status, 1, bad); assert.match(r3.stderr, /API_URL inválida/); }
    // Segurança do build: nunca apaga a pasta do projeto.
    const r4 = run({ OUT_DIR: ROOT, API_URL: "https://x.com" }); assert.equal(r4.status, 1); assert.ok(fs.existsSync(path.join(ROOT, "index.html")));
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
