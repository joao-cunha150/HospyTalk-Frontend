// Relatórios: identificação obrigatória (expediente, quem gerou, data/hora), comparação entre expedientes, CSV e impressão/PDF.
async function adReports() {
  const u = adUser(), f = { sector: "", shift: "", attendance: "", type: "", from: adAgo(29), to: adIso(new Date()) };
  let sectors;
  try { sectors = await api("sectors"); } catch (e) { return adFail(u, "reports", "Relatórios", e); }
  const allowed = u.role === "ADMIN_SETOR" ? sectors.filter((s) => (u.sectorSlugs || []).includes(s.slug)) : sectors;
  const fmt = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("pt-BR") : "—");
  const opt = (v, l, c) => `<option value="${esc(v)}" ${c === v ? "selected" : ""}>${esc(l)}</option>`;
  async function draw() {
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
    let r;
    try { r = await api("report?" + qs); } catch (e) { return adFail(u, "reports", "Relatórios", e); }
    const c = r.current, pv = r.previous && r.previous.total ? r.previous : null, nps = c.nps, zone = nps ? adNpsZone(nps.value) : "";
    const kpi = (cls, l, v, s) => `<div class="ad-kpi ${cls}"><div class="l">${l}</div><div class="n">${v}</div><div class="s">${s}</div></div>`;
    const withData = r.bySector.filter((s) => s.total > 0).sort((a, b) => b.satisfaction - a.satisfaction), sum = [];
    if (c.total) {
      sum.push(`Expediente: <b>${esc(r.shiftLabel)}</b>. Foram registradas <b>${c.total}</b> avaliações, com satisfação geral de <b>${c.satisfaction}%</b> (média ${c.average}/10) e NPS <b>${nps.value}</b> (${zone}).`);
      if (pv) { const dlt = c.satisfaction - pv.satisfaction; sum.push(`Em relação ao período anterior (${fmt(r.previousPeriod.from)} a ${fmt(r.previousPeriod.to)}), a satisfação ${dlt === 0 ? "ficou igual" : (dlt > 0 ? "subiu " : "caiu ") + Math.abs(dlt) + (Math.abs(dlt) === 1 ? " ponto" : " pontos")} e o volume de respostas variou ${Math.round(((c.total - pv.total) / pv.total) * 100)}%.`); }
      if (withData.length > 1) sum.push(`Melhor avaliado: <b>${esc(withData[0].name)}</b> (${withData[0].satisfaction}%). Maior atenção: <b>${esc(withData.at(-1).name)}</b> (${withData.at(-1).satisfaction}%).`);
      const sh = r.byShift.filter((s) => s.total > 0).sort((a, b) => b.satisfaction - a.satisfaction);
      if (sh.length > 1) sum.push(`Entre os expedientes, <b>${esc(sh[0].name)}</b> tem a maior satisfação (${sh[0].satisfaction}%) e <b>${esc(sh.at(-1).name)}</b> a menor (${sh.at(-1).satisfaction}%).`);
      if (c.critical) sum.push(`<b>${c.critical}</b> ${c.critical > 1 ? "avaliações críticas (nota até " + r.limits.critical + ") pedem" : "avaliação crítica (nota até " + r.limits.critical + ") pede"} acompanhamento.`);
      const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`, m = c.manifestations;
      sum.push(`Manifestações: ${pl(m.elogio, "elogio", "elogios")}, ${pl(m.sugestao, "sugestão", "sugestões")}, ${pl(m.reclamacao, "reclamação", "reclamações")} e ${pl(m.solicitacao || 0, "solicitação", "solicitações")}.`);
    }
    const badge = (v) => `<span class="ad-badge ${v < 60 ? "bad" : v < AD_GOAL ? "warn" : "ok"}">${v}%</span>`;
    const row = (name, s, off) => (s.total ? `<tr><td><b>${esc(name)}</b></td><td>${s.total}</td><td>${s.average}</td><td>${badge(s.satisfaction)}</td><td>${s.nps.value}</td><td>${s.critical}</td><td>${s.manifestations.reclamacao}</td></tr>` : `<tr><td><b>${esc(name)}</b></td><td colspan="6" style="color:var(--muted)">${off ? "Fora do filtro de expediente" : "Sem respostas no período"}</td></tr>`);
    const head = (n) => `<thead><tr><th>${n}</th><th>Respostas</th><th>Média</th><th>Satisfação</th><th>NPS</th><th>Críticas</th><th>Reclamações</th></tr></thead>`;
    const ident = `<section class="ad-card ad-ident"><h3>Identificação do relatório</h3><dl class="rp-id"><div><dt>Nome do relatório</dt><dd>${esc(r.title)}</dd></div><div><dt>Classificação</dt><dd>${f.type ? esc(AD_TYPE[f.type]) : "Todas"}</dd></div><div><dt>Tipo de atendimento</dt><dd>${esc(r.attendanceLabel)}</dd></div><div><dt>Expediente</dt><dd>${esc(r.shiftLabel)}</dd></div><div><dt>Período</dt><dd>${fmt(f.from)} a ${fmt(f.to)}</dd></div><div><dt>Setor</dt><dd>${f.sector ? esc(allowed.find((s) => s.slug === f.sector)?.name) : u.role === "ADMIN_SETOR" ? "Meus setores" : "Todos os setores"}</dd></div><div><dt>Gerado por</dt><dd>${esc(r.generatedBy.name)} (${esc(r.generatedBy.roleLabel)})</dd></div><div><dt>Data e horário da geração</dt><dd>${esc(r.generatedAtLocal)} (${esc(r.timezone)})</dd></div></dl></section>`;
    const content = `<div class="ad-filters"><label>Setor<select id="rs">${opt("", u.role === "ADMIN_SETOR" ? "Meus setores" : "Todos os setores", f.sector)}${allowed.map((s) => opt(s.slug, s.name, f.sector)).join("")}</select></label><label>Expediente<select id="rh">${opt("", "Todos os expedientes", f.shift)}${r.shifts.map((s) => opt(s.id, s.label, f.shift)).join("")}</select></label><label>Tipo de atendimento<select id="ra">${opt("", "Todos", f.attendance)}${(AD_CFG.attendance?.options || []).map((s) => opt(s, s, f.attendance)).join("")}</select></label><label>Classificação<select id="ry">${opt("", "Todas", f.type)}${Object.entries(AD_TYPE).map(([a, b]) => opt(a, b, f.type)).join("")}</select></label><label>De<input type="date" id="rd" value="${f.from}"></label><label>Até<input type="date" id="re" value="${f.to}"></label><div class="ad-presets">${[[7, "7 dias"], [30, "30 dias"], [90, "90 dias"]].map(([k, l]) => `<button type="button" class="ad-btn sec sm" data-p="${k}">${l}</button>`).join("")}</div></div>${ident}${c.total ? `<div class="ad-kpis">${kpi("hi", "Avaliações", c.total, pv ? adDelta(Math.round(((c.total - pv.total) / pv.total) * 100), 0, "%") : "No período")}${kpi("hi t", "Satisfação geral", c.satisfaction + "%", `Média ${c.average}/10${pv ? adDelta(c.satisfaction, pv.satisfaction, " pts") : ""}`)}${kpi("hi", "NPS", nps.value, `${zone} · ${nps.promoters} promotores, ${nps.detractors} detratores${pv && pv.nps ? adDelta(nps.value, pv.nps.value, " pts") : ""}`)}${kpi("", "Avaliações positivas", c.positive + "%", `Nota ${r.limits.positive} ou mais${pv ? adDelta(c.positive, pv.positive, " pts") : ""}`)}${kpi("", "Avaliações críticas", c.critical, `Nota ${r.limits.critical} ou menos`)}${kpi("", "Manifestações", c.manifestations.elogio + c.manifestations.sugestao + c.manifestations.reclamacao + (c.manifestations.solicitacao || 0), `${c.manifestations.reclamacao} ${c.manifestations.reclamacao === 1 ? "reclamação" : "reclamações"}`)}</div><section class="ad-card"><h3>Resumo do período</h3><ul class="ad-sum">${sum.map((t) => `<li>${t}</li>`).join("")}</ul></section><section class="ad-card"><h3>Comparativo por expediente</h3><div class="ad-tbl"><table>${head("Expediente")}<tbody>${r.byShift.map((s) => row(s.name, s, r.shift && s.label !== r.shift)).join("")}</tbody></table></div></section><section class="ad-card"><h3>Desempenho por setor</h3><div class="ad-tbl"><table>${head("Setor")}<tbody>${[...r.bySector].sort((a, b) => b.satisfaction - a.satisfaction).map((s) => row(s.name, s)).join("")}</tbody></table></div></section>${adQResults(r.questionResults)}<section class="ad-card"><h3>Evolução da satisfação</h3><div class="rp-chart">${adLine(r.trend)}</div></section><p class="ad-note">Satisfação = média das notas ÷ 10. NPS: promotores (9–10), neutros (7–8), detratores (1–6). Meta de satisfação: ${AD_GOAL}%. Dados agregados; equipes são contexto, nunca atribuição individual. Horários no fuso ${esc(r.timezone)}.</p>` : '<section class="ad-card"><div class="ad-empty">Não há avaliações no período e no expediente selecionados.</div></section>'}`;
    app.innerHTML = adShell(u, "reports", "Relatórios", "Resumo do período para reuniões e acompanhamento", `<div class="rp-export"><button class="ad-btn sec" id="rp" type="button">Imprimir</button><button class="ad-btn" id="rpdf" type="button">${adSvg("dl", 18)} PDF</button><button class="ad-btn" id="rxl" type="button">${adSvg("dl", 18)} Excel</button><button class="ad-btn sec" id="rx" type="button">${adSvg("dl", 18)} CSV</button></div><div class="ad-err" id="adexpErr" role="alert"></div>`, content);
    adWireNav();
    rx.onclick = () => adExport("?" + qs);
    rpdf.onclick = () => adExport("?" + qs, "pdf");
    rxl.onclick = () => adExport("?" + qs, "xlsx");
    rp.onclick = () => window.print();
    ry.onchange = (e) => { f.type = e.target.value; draw(); };
    ra.onchange = (e) => { f.attendance = e.target.value; draw(); };
    rs.onchange = (e) => { f.sector = e.target.value; draw(); };
    rh.onchange = (e) => { f.shift = e.target.value; draw(); };
    rd.onchange = (e) => { f.from = e.target.value; draw(); };
    re.onchange = (e) => { f.to = e.target.value; draw(); };
    document.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { f.from = adAgo(+b.dataset.p - 1); f.to = adIso(new Date()); draw(); }));
  }
  draw();
}

// Resultados por pergunta (um cartão por setor): notas com média e distribuição, sim/não e escolhas com distribuição por
// alternativa, e respostas escritas listadas como texto (nunca viram nota). Perguntas de setores diferentes não se misturam.
function adQResults(qr) {
  const secs = (qr && qr.sectors) || [];
  if (!secs.some((s) => s.questions.length)) return '<section class="ad-card"><h3>Resultados por pergunta</h3><div class="ad-empty">Ainda não há respostas às perguntas específicas dos setores para os filtros selecionados.</div></section>';
  const bars = (q) => q.distribution.map((x) => `<div class="ad-hb qr-hb"><span>${esc(x.label)}</span><i><s style="width:${x.percent}%;background:#263238"></s></i><b>${x.count} · ${x.percent}%</b></div>`).join("");
  const one = (q) => {
    let det = "";
    if (q.type === "text") det = q.texts.length ? `<ul class="qr-texts">${q.texts.slice(0, 5).map((t) => `<li><small>${esc(t.date)} · ${esc(t.shift)}</small><br>${esc(t.text)}</li>`).join("")}</ul>${q.texts.length > 5 ? `<details><summary>Ver todas (${q.texts.length})</summary><ul class="qr-texts">${q.texts.slice(5).map((t) => `<li><small>${esc(t.date)} · ${esc(t.shift)}</small><br>${esc(t.text)}</li>`).join("")}</ul></details>` : ""}` : '<p class="ad-note">Sem respostas escritas.</p>';
    else if (!q.answered) det = '<p class="ad-note">Sem respostas.</p>';
    else det = (q.average != null ? `<p class="qr-avg"><b>Média ${String(q.average).replace(".", ",")}</b> de ${q.scaleMax}</p>` : q.type === "multiple" ? '<p class="ad-note" style="margin:0 0 6px">Percentual sobre quem respondeu; cada pessoa pode marcar mais de uma alternativa.</p>' : "") + bars(q);
    return `<div class="qr-q"><div class="qr-head"><b>${esc(q.title)}</b><span><span class="ad-badge info">${esc(q.typeLabel)}</span>${q.status !== "ativa" ? `<span class="ad-badge warn">${esc(q.status.charAt(0).toUpperCase() + q.status.slice(1))}</span>` : ""}<span class="ad-badge">${q.answered} ${q.answered === 1 ? "resposta" : "respostas"}</span></span></div>${det}</div>`;
  };
  return `<section class="ad-card"><h3>Resultados por pergunta</h3><p class="ad-note" style="margin:0 0 8px">Perguntas específicas de cada setor, com os mesmos filtros. A pergunta geral (1 a 10) alimenta a satisfação e o NPS acima.</p>${secs.filter((s) => s.questions.length).map((s) => `<h4 class="qr-sec">${esc(s.name)}</h4><div class="qr-grid">${s.questions.map(one).join("")}</div>`).join("")}</section>`;
}
