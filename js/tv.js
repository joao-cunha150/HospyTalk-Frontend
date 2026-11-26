// Painel público (TV): somente dados agregados (nunca nomes, telefones, mensagens ou respostas individuais).
// Atualiza sozinho a cada 5 minutos; se a busca falhar, mantém os últimos dados e tenta de novo. ?tema=escuro ou botão alternam o tema.
async function adTv() {
  clearTimeout(window.__tvT);
  document.title = "Painel público · HospyTalk";
  const qp = new URLSearchParams(location.search);
  let dark = qp.get("tema") === "escuro" || localStorage.hpTv === "escuro";
  async function draw() {
    clearTimeout(window.__tvT);
    let d;
    try { d = await fetch(apiUrl("/api/blackboard")).then((r) => { if (!r.ok) throw Error(); return r.json(); }); }
    catch {
      const note = document.querySelector("#tvnote");
      if (note) note.textContent = "Não foi possível atualizar agora; os últimos dados continuam visíveis. Nova tentativa em 1 minuto.";
      else app.innerHTML = '<div class="tv"><section class="ad-card"><div class="ad-empty">Painel indisponível no momento. Tentando novamente em instantes.</div></section></div>';
      window.__tvT = setTimeout(draw, 60000);
      return;
    }
    const n = d.nps || adNps(d.ratings) && { value: adNps(d.ratings).v }, best = [...d.bySector].sort((a, b) => b.value - a.value).slice(0, 5), crit = d.limits?.critical || 4, pos = d.limits?.positive || 8;
    const kpi = (cls, l, v, s) => `<div class="ad-kpi ${cls}"><div class="l">${l}</div><div class="n">${v}</div><div class="s">${s}</div></div>`;
    const empty = !d.total;
    app.innerHTML = `<div class="tv ${dark ? "dark" : ""}"><div class="tvhead"><div class="tvlogo"><img src="/img/fhdod-logo.png" width="450" height="150" alt="Fundação Hospitalar Dr. Oswaldo Diesel"><b>HOSPYTALK<small>Experiência do paciente</small></b></div><div class="ad-qa"><span class="tvfoot" style="margin:0;align-self:center" aria-live="polite">Atualizado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span><button class="ad-btn sec" id="tvr" type="button">Atualizar agora</button><button class="ad-btn sec" id="tvt" type="button" aria-pressed="${dark}">${dark ? "Tema claro" : "Tema escuro"}</button></div></div><h1>Experiência de quem cuidamos</h1>${empty ? '<section class="ad-card"><div class="ad-empty">Ainda não há avaliações suficientes para exibir os indicadores.</div></section>' : `<div class="tvk k5">${kpi("hi t", "Satisfação geral", Math.round(d.average * 10) + "%", `Média ${d.average} de 10`)}${kpi("hi", "NPS", n ? n.value : "—", n ? "Índice de recomendação" : "Sem respostas")}${kpi("hi", "Avaliações recebidas", d.total, "Obrigado por participar")}${kpi("hi", "Avaliações positivas", d.positive + "%", `Nota ${pos} ou mais`)}${kpi("hi", "Setores avaliados", d.bySector.length, "Na pesquisa")}</div><div class="tvg"><section class="ad-card"><h3>Evolução da satisfação</h3>${adLine(d.trend)}</section><section class="ad-card"><h3>Satisfação por setor</h3>${adHB(best)}</section><section class="ad-card"><h3>Distribuição das notas</h3>${adDist(d.ratings, crit, pos)}</section><section class="ad-card"><h3>Obrigado por compartilhar sua experiência</h3><p style="font-size:1.2rem;line-height:1.6;margin:0">Cada resposta ajuda nossas equipes a cuidar melhor de você e de quem vem depois.</p></section></div>`}<p class="tvfoot" id="tvnote">Este painel mostra somente informações agregadas e seguras. HospyTalk é um projeto acadêmico.</p></div>`;
    tvr.onclick = draw;
    tvt.onclick = () => { dark = !dark; localStorage.hpTv = dark ? "escuro" : "claro"; draw(); };
    window.__tvT = setTimeout(draw, 300000);
  }
  draw();
}
