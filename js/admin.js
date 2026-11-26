// Área interna redesenhada: login, estrutura (menu) e dashboard. Usa app/api/esc de app.js e ptIcon de survey.js.
const AD_TYPE = { reclamacao: "Reclamação", elogio: "Elogio", sugestao: "Sugestão", solicitacao: "Solicitação" }, AD_GOAL = 70, AD_ROLE = { SUPER_ADMIN: "Admin Total", ADMIN_SETOR: "Gestor de Setor", OUVIDORIA: "Ouvidoria" };
const adIcons = { dash: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>', sectors: '<path d="M3 21V8l9-5 9 5v13M9 21v-6h6v6"/>', quest: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', tv: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', out: '<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>', dl: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/>', chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', cog: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14.5c2.2.7 3.5 2.6 3.5 5.5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>' };
const adSvg = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${adIcons[n]}</svg>`;
const adLogout = () => { localStorage.clear(); location = "/login"; };

function adLogin() {
  document.title = "Entrar · HospyTalk";
  const aviso = sessionStorage.getItem("hp-aviso"); sessionStorage.removeItem("hp-aviso");
  app.innerHTML = `<div class="ad-login"><section class="ad-lbrand"><img class="fhdod" src="/img/fhdod-logo.png" width="450" height="150" alt="Fundação Hospitalar Dr. Oswaldo Diesel"><div class="hp">HOSPYTALK</div><h1>Sistema de Experiência e Satisfação do Paciente</h1><p>Acompanhe a experiência de pacientes e acompanhantes e transforme cada resposta em melhoria no cuidado.</p><p style="font-size:.85rem;opacity:.85">Projeto acadêmico. Não representa uma adoção oficial pela Fundação Hospitalar Dr. Oswaldo Diesel.</p></section><section class="ad-lform"><form id="lf" novalidate><h2>Acesso à área interna</h2>${aviso ? `<div class="ad-banner" role="status">${esc(aviso)}</div>` : ""}<label>E-mail<input id="email" type="email" autocomplete="username" required></label><label>Senha<span class="ad-pw"><input id="pass" type="password" autocomplete="current-password" required><button type="button" id="tg" aria-pressed="false">Mostrar</button></span></label><div class="ad-err" id="err" role="alert"></div><button class="ad-btn w" id="enter" type="submit">Entrar</button><a href="/blackboard">Ver painel público do hospital</a></form></section></div>`;
  tg.onclick = () => { const s = pass.type === "password"; pass.type = s ? "text" : "password"; tg.textContent = s ? "Ocultar" : "Mostrar"; tg.setAttribute("aria-pressed", s); };
  lf.onsubmit = async (e) => {
    e.preventDefault();
    if (!email.value.trim() || !pass.value) return (err.textContent = "Informe e-mail e senha.");
    enter.disabled = true; enter.textContent = "Entrando…"; err.textContent = "";
    try {
      const x = await api("login", { method: "POST", body: JSON.stringify({ email: email.value.trim(), password: pass.value }) });
      localStorage.token = x.token; localStorage.user = JSON.stringify(x.user); location = "/dashboard";
    } catch (ex) { err.textContent = ex.message; enter.disabled = false; enter.textContent = "Entrar"; }
  };
  email.focus();
}

// Páginas internas (hash). Cada perfil só enxerga o que a API também permite.
const AD_PAGES = {
  dash: { fn: () => adminDashboard(), roles: ["SUPER_ADMIN", "ADMIN_SETOR"] },
  ouvidoria: { fn: () => adOuvidoria() },
  reports: { fn: () => adReports() },
  sectors: { fn: () => adSectors(), roles: ["SUPER_ADMIN"] },
  quest: { fn: () => adQuestions(), roles: ["SUPER_ADMIN", "ADMIN_SETOR"] },
  general: { fn: () => adQuestions("general"), roles: ["SUPER_ADMIN", "ADMIN_SETOR"] },
  config: { fn: () => adSettings(), roles: ["SUPER_ADMIN"] },
  users: { fn: () => adUsers(), roles: ["SUPER_ADMIN"] },
  profile: { fn: () => adProfile() },
};
async function adRender() {
  if (!localStorage.token) return adLogout();
  const u = adUser(), home = u.role === "OUVIDORIA" ? "ouvidoria" : "dash", id = (location.hash || "").slice(1) || home, pg = AD_PAGES[id] || AD_PAGES[home];
  await adLoadCfg();
  if (pg.roles && !pg.roles.includes(u.role)) return adNotice(u, id, "Acesso restrito", "Seu perfil não tem acesso a esta página.");
  pg.fn();
}
const adGo = (id) => (location.hash === "#" + id ? adRender() : (location.hash = id));
window.addEventListener("hashchange", () => location.pathname === "/dashboard" && adRender());

function adShell(u, active, title, sub, actions, content) {
  document.title = title + " · HospyTalk";
  const r = u.role, adm = r === "SUPER_ADMIN", mini = localStorage.hpMini === "1";
  const link = (id, ic, t) => `<button class="ad-link ${active === id ? "on" : ""}" data-go="${id}" ${active === id ? 'aria-current="page"' : ""}>${adSvg(ic)}<span>${t}</span></button>`, sec = (t, items) => `<div class="ad-sec">${t}</div>${items}`;
  // A Ouvidoria só vê o que usa no trabalho (manifestações e relatórios); o backend impõe a mesma regra.
  const nav = r === "OUVIDORIA"
    ? sec("Ouvidoria", link("ouvidoria", "inbox", "Ouvidoria") + link("reports", "chart", "Relatórios"))
    : sec("Visão geral", link("dash", "dash", "Dashboard")) + sec("Pesquisas", link("quest", "quest", "Perguntas") + (adm ? link("sectors", "sectors", "Setores e QR Codes") : "") + link("tv", "tv", "Painel público")) + sec("Acompanhamento", link("ouvidoria", "inbox", "Ouvidoria") + link("reports", "chart", "Relatórios")) + (adm ? sec("Administração", link("users", "users", "Usuários") + link("config", "cog", "Configurações")) : "");
  return `<div class="ad ${mini ? "mini" : ""}" id="adroot"><aside class="ad-nav" id="adnav"><div class="ad-brand"><img class="fhdod" src="/img/fhdod-logo.png" width="450" height="150" alt="Fundação Hospitalar Dr. Oswaldo Diesel"><div class="hp">HOSPYTALK<small>Sistema de Experiência e Satisfação do Paciente</small></div></div><nav aria-label="Menu principal">${nav}</nav><div class="ad-user"><b>${esc(u.name)}</b><span>${AD_ROLE[r] || esc(r)}</span>${link("profile", "user", "Meu perfil")}<button class="ad-link" data-go="out">${adSvg("out")}<span>Sair</span></button><button class="ad-link ad-collapse ad-menu-hide" id="adcollapse" type="button" aria-pressed="${mini}" title="Recolher ou expandir o menu">${adSvg("menu")}<span>${mini ? "Expandir menu" : "Recolher menu"}</span></button><p class="ad-acad">Projeto acadêmico. Sem adoção oficial pela FHDOD.</p></div></aside><main class="ad-main"><div class="ad-printhead"><img src="/img/fhdod-logo.png" width="135" height="45" alt="Fundação Hospitalar Dr. Oswaldo Diesel"> <b>HospyTalk</b> · Sistema de Experiência e Satisfação do Paciente</div><div class="ad-head"><div><button class="ad-btn sec ad-menu" id="admenu" aria-label="Abrir menu">${adSvg("menu")}</button><h1>${title}</h1><p>${sub}</p></div><div>${actions}</div></div>${content}</main></div>`;
}
function adWireNav() {
  document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => (b.dataset.go === "tv" ? (location = "/tv-wall") : b.dataset.go === "out" ? adLogout() : adGo(b.dataset.go))));
  const col = document.querySelector("#adcollapse");
  if (col) col.onclick = () => { const on = document.querySelector("#adroot").classList.toggle("mini"); localStorage.hpMini = on ? "1" : "0"; col.setAttribute("aria-pressed", on); col.querySelector("span").textContent = on ? "Expandir menu" : "Recolher menu"; };
  const m = document.querySelector("#admenu"), nav = document.querySelector("#adnav"), close = () => nav?.classList.remove("open");
  if (m) m.onclick = (e) => { e.stopPropagation(); nav.classList.toggle("open"); };
  document.querySelector(".ad-main")?.addEventListener("click", close);
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
}

const adNps = (r) => { const t = r.reduce((a, x) => a + x.value, 0), sum = (f) => r.filter((x) => f(+x.label)).reduce((a, x) => a + x.value, 0), p = sum((n) => n >= 9), de = sum((n) => n <= 6); return t ? { v: Math.round(((p - de) / t) * 100), p, de } : null; };
const adNpsZone = (v) => (v >= 75 ? "Excelente" : v >= 50 ? "Muito bom" : v >= 0 ? "Razoável" : "Crítico");
const adHB = (rows) => rows.some((r) => r.value) ? rows.map((r) => { const c = r.value < 60 ? "#b42318" : r.value < AD_GOAL ? "#d97706" : "#0f766e"; return `<div class="ad-hb"><span>${esc(r.label)}</span><i><s style="width:${r.value}%;background:${c}"></s></i><b>${r.value}%</b></div>`; }).join("") : '<div class="ad-empty">Sem dados para os filtros selecionados.</div>';
function adDist(r, crit, pos) {
  if (!r.some((x) => x.value)) return '<div class="ad-empty">Sem respostas para os filtros selecionados.</div>';
  const mx = Math.max(...r.map((x) => x.value), 1), W = 400, H = 150, bw = 28, g = (W - bw * 10) / 9;
  return `<svg viewBox="0 0 ${W} ${H + 36}" class="ad-svg" role="img" aria-label="Distribuição das notas de 1 a 10">${r.map((x, i) => { const n = +x.label, h = x.value ? Math.max((x.value / mx) * H, 4) : 1, c = n <= crit ? "#b42318" : n >= pos ? "#0f766e" : "#d4a017", X = i * (bw + g); return `<rect x="${X}" y="${H - h + 16}" width="${bw}" height="${h}" rx="5" fill="${c}"><title>Nota ${n}: ${x.value} (${x.percent}%)</title></rect><text x="${X + bw / 2}" y="${H - h + 11}" text-anchor="middle" font-size="11" fill="#5a6f82">${x.value || ""}</text><text x="${X + bw / 2}" y="${H + 32}" text-anchor="middle" font-size="12" font-weight="600" fill="#12263a">${n}</text>`; }).join("")}</svg><div class="ad-leg"><span><i style="background:#b42318"></i>Críticas (até ${crit})</span><span><i style="background:#d4a017"></i>Neutras</span><span><i style="background:#0f766e"></i>Positivas (${pos}+)</span></div>`;
}
function adLine(t) {
  if (t.length < 2) return `<div class="ad-empty">${t.length ? "Apenas um dia de dados: " + t[0].value + "%" : "Sem dados para os filtros selecionados."}</div>`;
  const W = 400, H = 150, p = 30, x = (i) => p + i * ((W - p - 26) / (t.length - 1)), y = (v) => 8 + ((100 - v) / 100) * H, step = Math.ceil(t.length / 6);
  return `<svg viewBox="0 0 ${W} ${H + 30}" class="ad-svg" role="img" aria-label="Evolução da satisfação ao longo dos dias">${[0, 50, 100].map((v) => `<line x1="${p}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#dce6ee"/><text x="0" y="${y(v) + 4}" font-size="11" fill="#5a6f82">${v}%</text>`).join("")}<polyline fill="none" stroke="#A51F2B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${t.map((a, i) => x(i) + "," + y(a.value)).join(" ")}"/>${t.map((a, i) => `<circle cx="${x(i)}" cy="${y(a.value)}" r="4.5" fill="#fff" stroke="#A51F2B" stroke-width="2.5"><title>${a.label}: ${a.value}%</title></circle>${i % step === 0 ? `<text x="${x(i)}" y="${H + 24}" text-anchor="middle" font-size="11" fill="#5a6f82">${a.label.split("-").reverse().join("/")}</text>` : ""}`).join("")}</svg>`;
}
function adAttention(d, m, crit) {
  const a = [];
  d.bySector.filter((x) => x.value < AD_GOAL).sort((x, y) => x.value - y.value).slice(0, 3).forEach((x) => a.push(["bad", `${esc(x.label)}: satisfação de ${x.value}%`, `Abaixo da meta de ${AD_GOAL}%.`]));
  if (d.critical) a.push(["bad", `${d.critical} ${d.critical > 1 ? "avaliações críticas" : "avaliação crítica"}`, `Notas até ${crit}. Priorize o retorno ao paciente.`]);
  const novas = m.filter((x) => x.status === "novo").length;
  if (novas) a.push(["warn", `${novas} ${novas > 1 ? "manifestações novas" : "manifestação nova"}`, "Aguardando análise da Ouvidoria."]);
  const sh = d.byShift.filter((x) => x.value).sort((x, y) => x.value - y.value)[0];
  if (sh && sh.value < AD_GOAL) a.push(["warn", `Expediente ${esc(sh.name || sh.label)} com menor satisfação (${sh.value}%)`, "Vale revisar escala e fluxo neste expediente."]);
  const t = d.trend;
  if (t.length >= 2 && t.at(-1).value < t.at(-2).value - 10) a.push(["warn", "Queda recente na satisfação", `De ${t.at(-2).value}% para ${t.at(-1).value}% no último dia com respostas.`]);
  return a.length ? a.map(([c, t1, t2]) => `<div class="${c}"><b>${t1}</b><small>${t2}</small></div>`).join("") : '<div class="ok"><b>Nenhum ponto de atenção</b><small>Os indicadores estão dentro do esperado.</small></div>';
}
// Baixa CSV (export), PDF ou Excel (xlsx) com o token no cabeçalho (um <a href> não enviaria a autorização).
async function adExport(q, kind = "export") {
  const url = { export: "/api/export", pdf: "/api/report.pdf", xlsx: "/api/report.xlsx" }[kind], err = document.querySelector("#adexpErr");
  if (err) err.textContent = "";
  try {
    const r = await fetch(apiUrl(url + q), { headers: { Authorization: "Bearer " + localStorage.token } });
    if (r.status === 401) { localStorage.clear(); sessionStorage.setItem("hp-aviso", "Sua sessão terminou. Entre novamente para continuar."); return (location = "/login"); }
    if (!r.ok) throw Error();
    const name = /filename="([^"]+)"/.exec(r.headers.get("Content-Disposition") || "")?.[1] || "hospytalk-" + kind;
    const a = document.createElement("a"); a.href = URL.createObjectURL(await r.blob()); a.download = name; a.click(); URL.revokeObjectURL(a.href);
  } catch { if (err) err.textContent = "Não foi possível exportar agora. Tente novamente em instantes."; }
}

// Evolução do NPS (-100 a 100) com linha de zero; usa os NPS diários reais calculados pelo servidor.
function adNpsLine(t) {
  if (t.length < 2) return `<div class="ad-empty">${t.length ? "Apenas um dia de dados: NPS " + t[0].value : "Ainda não há dados suficientes para mostrar a evolução do NPS."}</div>`;
  const W = 400, H = 150, p = 34, x = (i) => p + i * ((W - p - 8) / (t.length - 1)), y = (v) => 8 + ((100 - v) / 200) * H, step = Math.ceil(t.length / 6);
  return `<svg viewBox="0 0 ${W} ${H + 30}" class="ad-svg" role="img" aria-label="Evolução do NPS ao longo dos dias, de menos 100 a 100">${[-100, 0, 100].map((v) => `<line x1="${p}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? "#8a959c" : "#DDE1E6"}" ${v === 0 ? 'stroke-dasharray="4 3"' : ""}/><text x="0" y="${y(v) + 4}" font-size="11" fill="#5B6870">${v}</text>`).join("")}<polyline fill="none" stroke="#263238" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${t.map((a, i) => x(i) + "," + y(a.value)).join(" ")}"/>${t.map((a, i) => `<circle cx="${x(i)}" cy="${y(a.value)}" r="4.5" fill="#fff" stroke="#263238" stroke-width="2.5"><title>${a.label.split("-").reverse().join("/")}: NPS ${a.value} (${a.count} resp.)</title></circle>${i % step === 0 ? `<text x="${x(i)}" y="${H + 24}" text-anchor="middle" font-size="11" fill="#5B6870">${a.label.split("-").reverse().join("/")}</text>` : ""}`).join("")}</svg>`;
}
// Classificação das manifestações (barras horizontais com número, sem depender só da cor).
function adTypeBars(types) {
  const tot = types.reduce((a, x) => a + x.value, 0);
  if (!tot) return '<div class="ad-empty">Nenhuma manifestação registrada para os filtros selecionados.</div>';
  const col = { reclamacao: "#B42318", elogio: "#1B7A3A", sugestao: "#35566E", solicitacao: "#9A5B00" };
  return types.map((x) => `<div class="ad-hb"><span>${esc(AD_TYPE[x.label] || x.label)}</span><i><s style="width:${Math.round((x.value / tot) * 100)}%;background:${col[x.label] || "#263238"}"></s></i><b>${x.value}</b></div>`).join("");
}
const adRank = (list, cls, empty) => list.length ? `<div class="ad-rank ${cls}">${list.map((x) => `<div><span>${esc(x.label)}</span><b>${x.percent}%</b></div>`).join("")}</div>` : `<div class="ad-empty">${empty}</div>`;
// "Hoje" e os atalhos de período usam o fuso do hospital (e não UTC), para o dia não virar às 21h em Brasília.
const adIso = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: AD_CFG.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d), adAgo = (n) => adIso(new Date(Date.now() - n * 864e5));
const adDelta = (a, b, unit = "") => {
  if (a == null || b == null) return "";
  const d = Math.round((a - b) * 10) / 10;
  return d ? `<span class="ad-delta ${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}${unit} vs. período anterior</span>` : '<span class="ad-delta">Igual ao período anterior</span>';
};
async function adminDashboard() {
  if (!localStorage.token) return adLogout();
  const u = adUser(), f = { sector: "", shift: "", attendance: "", team: "", type: "", from: "", to: "" };
  let sectors, crit = 4, pos = 8, teams = [];
  try { sectors = await api("sectors"); } catch (e) { return adFail(u, "dash", "Dashboard", e); }
  try { const g = (await api("questions/general")).question; crit = g.criticalLimit || 4; pos = g.positiveLimit || 8; } catch {}
  const allowed = u.role === "ADMIN_SETOR" ? sectors.filter((s) => (u.sectorSlugs || []).includes(s.slug)) : sectors, names = Object.fromEntries(sectors.map((s) => [s.slug, s.name]));
  async function draw() {
    const pairs = Object.entries(f).filter(([, v]) => v), q = pairs.length ? "?" + new URLSearchParams(pairs) : "";
    let d, m, rep;
    if (!document.querySelector(".ad-main")) { app.innerHTML = adShell(u, "dash", "Dashboard", "Indicadores de experiência do paciente", "", '<div class="ad-load" role="status">Carregando indicadores…</div>'); adWireNav(); }
    try { [d, m, rep] = await Promise.all([api("dashboard" + q), api("manifestations" + q), api("report" + q)]); }
    catch (e) { if (/autorizado/i.test(e.message)) return adLogout(); app.innerHTML = adShell(u, "dash", "Dashboard", "", "", `<div class="ad-card"><div class="ad-empty">Não foi possível carregar os dados. ${esc(e.message)}</div></div>`); return adWireNav(); }
    if (!teams.length) teams = d.byTeam.map((x) => x.label);
    const cur = rep.current, pv = f.from && f.to && rep.previous && rep.previous.total ? rep.previous : null;
    const sat = Math.round(d.average * 10), n = adNps(d.ratings), opt = (v, l, c) => `<option value="${esc(v)}" ${c === v ? "selected" : ""}>${esc(l)}</option>`;
    const filters = `<div class="ad-filters"><label>Setor<select id="fs">${opt("", u.role === "ADMIN_SETOR" ? "Meus setores" : "Todos os setores", f.sector)}${allowed.map((s) => opt(s.slug, s.name, f.sector)).join("")}</select></label><label>Expediente<select id="fh">${opt("", "Todos", f.shift)}${AD_CFG.shifts.map((s) => opt(s.id, s.label, f.shift)).join("")}</select></label><label>Tipo de atendimento<select id="fa">${opt("", "Todos", f.attendance)}${(AD_CFG.attendance?.options || []).map((s) => opt(s, s, f.attendance)).join("")}</select></label><label>Equipe<select id="ft">${opt("", "Todas", f.team)}${teams.map((s) => opt(s, s, f.team)).join("")}</select></label><label>Tipo de manifestação<select id="fy">${opt("", "Todos", f.type)}${Object.entries(AD_TYPE).map(([a, b]) => opt(a, b, f.type)).join("")}</select></label><label>De<input type="date" id="fd" value="${f.from}"></label><label>Até<input type="date" id="fe" value="${f.to}"></label><div class="ad-presets" role="group" aria-label="Períodos rápidos">${[[7, "7 dias"], [30, "30 dias"], [90, "90 dias"]].map(([k, l]) => `<button type="button" class="ad-btn sec sm" data-p="${k}">${l}</button>`).join("")}</div>${pairs.length ? '<button class="ad-btn sec sm" id="fc" type="button">Limpar filtros</button>' : ""}</div>`;
    const kpi = (cls, l, v, s) => `<div class="ad-kpi ${cls}"><div class="l">${l}</div><div class="n">${v}</div><div class="s">${s}</div></div>`;
    const rows = m.slice(0, 10).map((x) => `<tr><td>${adDate(x.createdAt)}</td><td>${esc(names[x.sectorSlug] || x.sectorSlug)}</td><td>${esc(adShiftName(x.shift))}</td><td><b>${x.rating}</b>/10</td><td>${esc(AD_TYPE[x.manifestationType] || cap(x.manifestationType))}</td><td><span class="ad-badge ${(AD_ST[x.status] || ["", ""])[1]}">${esc((AD_ST[x.status] || [cap(x.status)])[0])}</span></td></tr>`).join("");
    const content = `${filters}<div class="ad-kpis">${kpi("hi", "Total de avaliações", d.total, `${d.manifestations} com manifestação${pv ? adDelta(Math.round(((cur.total - pv.total) / pv.total) * 100), 0, "%") : ""}`)}${kpi("hi t", "Satisfação geral", d.total ? sat + "%" : "—", `${d.total ? `Média ${d.average}/10 · meta ${AD_GOAL}%` : "Sem respostas"}${pv ? adDelta(cur.satisfaction, pv.satisfaction, " pts") : ""}`)}${kpi("hi", "NPS", n ? n.v : "—", `${n ? `${adNpsZone(n.v)} · ${n.p} promotores, ${n.de} detratores` : "Sem respostas"}${pv && cur.nps && pv.nps ? adDelta(cur.nps.value, pv.nps.value, " pts") : ""}`)}</div><div class="ad-kpis sm k4">${kpi("", "Reclamações", cur.manifestations.reclamacao, `${d.critical} avaliações críticas (nota ${crit} ou menos)`)}${kpi("", "Elogios", cur.manifestations.elogio, `${d.positive}% de avaliações positivas (nota ${pos}+)`)}${kpi("", "Sugestões", cur.manifestations.sugestao, "Ideias de melhoria")}${kpi("", "Solicitações", cur.manifestations.solicitacao || 0, "Pedidos ao hospital")}</div><section class="ad-card"><h3>Pontos de atenção</h3><div class="ad-att">${adAttention(d, m, crit)}</div></section><div class="ad-grid"><section class="ad-card"><h3>Distribuição das notas</h3>${adDist(d.ratings, crit, pos)}</section><section class="ad-card"><h3>Evolução da satisfação <small class="ad-note">(por ${d.trendUnit || "dia"})</small></h3>${adLine(d.trend)}</section><section class="ad-card"><h3>Satisfação por setor</h3>${adHB(d.bySector)}</section><section class="ad-card"><h3>Satisfação por expediente</h3>${adHB(d.byShift.map((x) => ({ ...x, label: `${x.name || adShiftName(x.label)} · ${x.count} resp.` })))}<p class="ad-note">Equipes são contexto de setor, data e turno; nunca atribuição individual.</p></section><section class="ad-card"><h3>Evolução do NPS <small class="ad-note">(por ${d.trendUnit || "dia"})</small></h3>${adNpsLine(d.npsTrend)}<p class="ad-note">NPS = % de promotores (9–10) menos % de detratores (1–6).</p></section><section class="ad-card"><h3>Classificação das manifestações</h3>${adTypeBars(d.types)}<p class="ad-note">${d.statuses.filter((s) => ["novo", "em análise", "em andamento"].includes(s.label)).reduce((a, s) => a + s.value, 0)} ainda precisam de atenção da Ouvidoria.</p></section><section class="ad-card"><h3>Setores com melhor avaliação</h3>${adRank(d.bestSectors, "good", "Nenhum setor atingiu a meta de " + AD_GOAL + "% neste filtro.")}</section><section class="ad-card"><h3>Setores que precisam de atenção</h3>${adRank(d.attentionSectors, "attn", "Nenhum setor abaixo da meta de " + AD_GOAL + "%.")}</section></div><section class="ad-card"><h3>Manifestações recentes</h3>${m.length ? `<div class="ad-tbl"><table><thead><tr><th>Data</th><th>Setor</th><th>Expediente</th><th>Nota</th><th>Tipo</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div><p class="ad-note">${m.length > 10 ? `Exibindo 10 de ${m.length}. ` : ""}<button class="ad-btn sec sm" data-go="ouvidoria" type="button">Abrir Ouvidoria</button></p>` : '<div class="ad-empty">Ainda não há manifestações para os filtros selecionados.</div>'}</section>`;
    app.innerHTML = adShell(u, "dash", "Dashboard", "Indicadores de experiência do paciente", `<button class="ad-btn" id="exp" type="button">${adSvg("dl", 18)} Exportar CSV</button><div class="ad-err" id="adexpErr" role="alert"></div>`, content);
    adWireNav();
    exp.onclick = () => adExport(q);
    for (const [id, k] of [["fs", "sector"], ["fh", "shift"], ["fa", "attendance"], ["ft", "team"], ["fy", "type"]]) document.querySelector("#" + id).onchange = (e) => { f[k] = e.target.value; draw(); };
    fd.onchange = (e) => { f.from = e.target.value; draw(); };
    fe.onchange = (e) => { f.to = e.target.value; draw(); };
    document.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { f.from = adAgo(+b.dataset.p - 1); f.to = adIso(new Date()); draw(); }));
    document.querySelector("#fc")?.addEventListener("click", () => { Object.keys(f).forEach((k) => (f[k] = "")); draw(); });
  }
  draw();
}
