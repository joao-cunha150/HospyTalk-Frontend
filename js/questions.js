// Página "Perguntas". Regras (impostas também no backend, com 403):
// - A pergunta geral (1 a 10) é obrigatória, sempre a última e não pode ser removida, desativada nem tornada opcional.
//   Só o Admin Total a edita (texto e limites); o Gestor apenas a consulta.
// - Perguntas específicas pertencem a um único setor e aparecem antes da geral. O Admin Total administra as de qualquer
//   setor; o Gestor, só as do próprio setor. O hospital cria quantas quiser, escolhendo o formato de cada uma.
const AD_QFMT = [
  { id: "scale10", label: "Nota de 1 a 10", api: { type: "numeric", scaleMax: 10 }, hint: "O paciente escolhe uma nota de 1 a 10." },
  { id: "scale5", label: "Nota de 1 a 5 (carinhas)", api: { type: "faces" }, hint: "O paciente escolhe uma carinha, de muito insatisfeito a muito satisfeito (nota de 1 a 5)." },
  { id: "scale5n", label: "Nota de 1 a 5 (números)", api: { type: "numeric", scaleMax: 5 }, hint: "O paciente escolhe uma nota numérica de 1 a 5." },
  { id: "yesno", label: "Sim ou não", api: { type: "yesno" }, hint: "O paciente responde Sim ou Não." },
  { id: "choice", label: "Escolha única", api: { type: "choice" }, hint: "O paciente escolhe uma única alternativa. Cadastre de 2 a 12." },
  { id: "multiple", label: "Múltipla escolha", api: { type: "multiple" }, hint: "O paciente pode marcar várias alternativas. Cadastre de 2 a 12." },
  { id: "text", label: "Resposta escrita", api: { type: "text" }, hint: "O paciente escreve a resposta com as próprias palavras." },
];
const adFmtOf = (x) => AD_QFMT.find((f) => f.api.type === x.type && (f.api.scaleMax === undefined || f.api.scaleMax === (x.scaleMax || 5))) || AD_QFMT.find((f) => f.api.type === x.type) || AD_QFMT[0];

async function adQuestions(initialTab) {
  const u = adUser(), adm = u.role === "SUPER_ADMIN";
  let tab = initialTab || (adm ? "general" : "sector"), sectors;
  try { sectors = await api("sectors"); } catch (e) { return adFail(u, "quest", "Perguntas", e); }
  const mine = adm ? sectors : sectors.filter((s) => (u.sectorSlugs || []).includes(s.slug));
  if (!mine.length) return adNotice(u, "quest", "Perguntas", "Você não tem setores atribuídos.");
  let chosen = mine[0];
  const tabs = [["general", adm ? "Pergunta geral" : "Pergunta geral (somente leitura)"], ["sector", adm ? "Perguntas por setor" : "Perguntas do meu setor"]];
  const num = (el) => parseInt(el.value, 10);
  const info = (title, msg) => adDialog(title, `<p>${esc(msg)}</p>`, { ok: null, cancel: "Fechar" });

  // ---------- Lista ----------
  const optsText = (x) => ((x.options || []).length ? `<p class="ad-note" style="margin:0 0 6px">Alternativas: ${x.options.map((o) => esc(o)).join(" · ")}</p>` : "");
  const item = (x, i, n) => `<div class="ad-q"><div><b>${esc(x.title)}</b><p>${esc(x.helpText || "Sem orientação adicional")}</p>${optsText(x)}<span class="ad-badge ${x.active ? "ok" : "warn"}">${x.active ? "Ativa" : "Inativa"}</span><span class="ad-badge info">${esc(adFmtOf(x).label)}</span><span class="ad-badge">${x.required ? "Obrigatória" : "Opcional"}</span><span class="ad-badge">Posição ${i + 1}</span><span class="ad-badge">${x.usage ? x.usage + (x.usage === 1 ? " resposta" : " respostas") : "Sem respostas"}</span></div><div class="ad-qa"><button class="ad-btn sec sm" data-up="${i}" ${i === 0 ? "disabled" : ""} aria-label="Subir pergunta" type="button">▲</button><button class="ad-btn sec sm" data-down="${i}" ${i === n - 1 ? "disabled" : ""} aria-label="Descer pergunta" type="button">▼</button><button class="ad-btn sec sm" data-ed="${i}" type="button">Editar</button><button class="ad-btn sec sm" data-ac="${i}" type="button">${x.active ? "Desativar" : "Ativar"}</button><button class="ad-btn sec sm" data-rm="${i}" type="button">${x.usage ? "Arquivar" : "Excluir"}</button></div></div>`;
  const archivedItem = (x, i) => `<div class="ad-q"><div><b>${esc(x.title)}</b>${optsText(x)}<span class="ad-badge warn">Arquivada</span><span class="ad-badge info">${esc(adFmtOf(x).label)}</span><span class="ad-badge">${x.usage || 0} ${x.usage === 1 ? "resposta preservada" : "respostas preservadas"}</span></div><div class="ad-qa"><button class="ad-btn sec sm" data-rs="${i}" type="button">Restaurar</button></div></div>`;

  // ---------- Prévia (como o paciente vê) ----------
  const control = (q) => {
    if (q.type === "text") return '<textarea disabled rows="3" placeholder="Resposta escrita pelo paciente"></textarea>';
    if (q.type === "faces") return `<div class="pt-faces">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="pt-face" tabindex="-1">${ptFace(n - 1)}<span>${["Muito ruim", "Ruim", "Regular", "Bom", "Muito bom"][n - 1]}</span></button>`).join("")}</div>`;
    if (q.type === "yesno") return '<div class="pt-two"><button type="button" class="pt-opt" tabindex="-1">Sim</button><button type="button" class="pt-opt" tabindex="-1">Não</button></div>';
    if (q.type === "choice" || q.type === "multiple") return `${q.type === "multiple" ? '<p class="pt-note" style="margin:0 0 6px">Você pode marcar mais de uma opção.</p>' : ""}<div class="pt-list">${(q.options || []).map((o) => `<button type="button" class="pt-opt" tabindex="-1">${esc(o)}</button>`).join("") || '<p class="pt-note">As alternativas aparecem aqui.</p>'}</div>`;
    const max = q.scaleMax || 5;
    return `<div class="pt-num">${Array.from({ length: max }, (_, n) => `<button type="button" class="pt-opt" tabindex="-1">${n + 1}</button>`).join("")}</div>`;
  };
  const qBlock = (q, n, total) => `<div class="qprev-q"><p class="pt-step" style="margin:0 0 4px"><span>Pergunta ${n} de ${total}</span><span>${q.required ? "Obrigatória" : "Opcional"}</span></p><h4>${esc(q.title || "Texto da pergunta")}</h4>${q.helpText ? `<p class="pt-lead" style="margin:0 0 8px">${esc(q.helpText)}</p>` : ""}${control(q)}</div>`;
  async function previewSurvey() {
    let qs;
    try { qs = (await api("survey?sector=" + encodeURIComponent(chosen.slug))).questions; } catch (e) { return info("Não foi possível montar a prévia", e.message); }
    adDialog("Prévia da pesquisa · " + esc(chosen.name), `<p class="ad-note">É assim que o paciente vê a pesquisa de ${esc(chosen.name)}, na ordem final. Somente perguntas ativas aparecem; a pergunta geral é sempre a última.</p><div class="pt-prev">${qs.map((q, i) => qBlock(q, i + 1, qs.length)).join("")}</div>`, { ok: null, cancel: "Fechar", wide: true });
  }

  // ---------- Formulário (muda conforme o formato) ----------
  const form = (x, st) => {
    const locked = !!x.usage, fmt = AD_QFMT.find((f) => f.id === st.fmt);
    return `<div class="qform"><div class="qform-main">${adFld("Texto da pergunta", `<input name="title" maxlength="200" value="${esc(x.title || "")}" placeholder="Ex.: Como foi seu atendimento na enfermagem?">`)}${adFld("Orientação para o paciente (opcional)", `<input name="help" maxlength="300" value="${esc(x.helpText || "")}">`)}` +
      adFld("Formato da resposta", `<select name="format" ${locked ? "disabled" : ""}>${AD_QFMT.map((f) => `<option value="${f.id}" ${f.id === st.fmt ? "selected" : ""}>${f.label}</option>`).join("")}</select>`, locked ? "Esta pergunta já foi respondida: o formato não pode mudar. Crie uma nova pergunta se precisar de outro." : "") +
      `<p class="ad-note-box" id="fmtHint">${esc(fmt.hint)}</p>` +
      `<div id="optBox" ${["choice", "multiple"].includes(fmt.api.type) ? "" : "hidden"}><p class="ad-sub">Alternativas</p><div id="optList"></div><button class="ad-btn sec sm" id="optAdd" type="button">+ Adicionar alternativa</button><p class="ad-note" id="optNote"></p></div>` +
      `<label class="ad-chk"><input name="required" type="checkbox" ${x.required ? "checked" : ""}> Resposta obrigatória (desmarcada = opcional)</label><label class="ad-chk"><input name="active" type="checkbox" ${x.active !== false ? "checked" : ""}> Ativa na pesquisa do setor</label></div>` +
      `<aside class="qform-prev" aria-label="Prévia da pergunta"><p class="ad-sub">Prévia para o paciente</p><div class="pt-prev" id="qprev"></div></aside></div>`;
  };
  const read = (d, st) => {
    const v = (n) => d.querySelector(`[name=${n}]`), f = AD_QFMT.find((z) => z.id === v("format").value);
    const r = { title: v("title").value.trim(), helpText: v("help").value.trim(), required: v("required").checked, active: v("active").checked, ...f.api };
    if (!r.title) throw Error("Informe o texto da pergunta.");
    if (["choice", "multiple"].includes(f.api.type)) {
      r.options = st.opts.map((s) => s.trim()).filter(Boolean);
      if (r.options.length < 2) throw Error("Cadastre ao menos duas alternativas.");
      if (r.options.length > 12) throw Error("Use no máximo 12 alternativas.");
      if (new Set(r.options.map((o) => o.toLowerCase())).size !== r.options.length) throw Error("As alternativas não podem se repetir.");
    }
    return r;
  };
  const wire = (d, st, x) => {
    const v = (n) => d.querySelector(`[name=${n}]`), list = d.querySelector("#optList"), locked = x.usage ? (x.options || []).length : 0;
    const cur = () => AD_QFMT.find((f) => f.id === v("format").value);
    const drawPrev = () => { const f = cur(), q = { title: v("title").value, helpText: v("help").value, required: v("required").checked, ...f.api, options: st.opts.filter((o) => o.trim()) }; d.querySelector("#qprev").innerHTML = qBlock(q, 1, 1); };
    const drawOpts = () => {
      list.innerHTML = st.opts.map((o, i) => `<div class="opt-row"><input data-oi="${i}" maxlength="80" value="${esc(o)}" aria-label="Alternativa ${i + 1}" ${i < locked ? "disabled" : ""}>${i < locked ? "" : `<button class="ad-btn sec sm" type="button" data-om="${i}" data-d="-1" aria-label="Subir alternativa" ${i === locked ? "disabled" : ""}>▲</button><button class="ad-btn sec sm" type="button" data-om="${i}" data-d="1" aria-label="Descer alternativa" ${i === st.opts.length - 1 ? "disabled" : ""}>▼</button><button class="ad-btn sec sm" type="button" data-or="${i}" aria-label="Remover alternativa">✕</button>`}</div>`).join("");
      d.querySelector("#optNote").textContent = locked ? "Alternativas que já receberam respostas não podem ser removidas nem renomeadas; você pode acrescentar novas." : "Use ▲ ▼ para organizar a ordem em que aparecem.";
      list.querySelectorAll("[data-oi]").forEach((el) => el.addEventListener("input", () => { st.opts[+el.dataset.oi] = el.value; drawPrev(); }));
      list.querySelectorAll("[data-om]").forEach((b) => (b.onclick = () => { const i = +b.dataset.om, j = i + +b.dataset.d; if (j < locked || j >= st.opts.length) return; [st.opts[i], st.opts[j]] = [st.opts[j], st.opts[i]]; drawOpts(); drawPrev(); }));
      list.querySelectorAll("[data-or]").forEach((b) => (b.onclick = () => { st.opts.splice(+b.dataset.or, 1); drawOpts(); drawPrev(); }));
    };
    v("format").addEventListener("change", () => { const f = cur(); st.fmt = f.id; d.querySelector("#fmtHint").textContent = f.hint; d.querySelector("#optBox").toggleAttribute("hidden", !["choice", "multiple"].includes(f.api.type)); if (["choice", "multiple"].includes(f.api.type) && st.opts.length < 2) { while (st.opts.length < 2) st.opts.push(""); drawOpts(); } drawPrev(); });
    d.querySelector("#optAdd").onclick = () => { if (st.opts.length >= 12) return; st.opts.push(""); drawOpts(); list.querySelector(`[data-oi="${st.opts.length - 1}"]`)?.focus(); drawPrev(); };
    ["title", "help", "required"].forEach((n) => v(n).addEventListener("input", drawPrev));
    v("required").addEventListener("change", drawPrev);
    if (["choice", "multiple"].includes(cur().api.type) && !st.opts.length) st.opts = ["", ""];
    drawOpts(); drawPrev();
  };
  // Abre o formulário (criar ou editar). `save(dados)` envia para a API.
  const open = (title, x, okLabel, save) => {
    const st = { fmt: adFmtOf(x).id, opts: [...(x.options || [])] };
    wire(adDialog(title, form(x, st), { wide: true, ok: okLabel, onOk: async (d) => save(read(d, st)) }), st, x);
  };

  // ---------- Ações da lista ----------
  function manage(items, archived, base, orderKey, reload) {
    const call = (path, m, b) => api(path, { method: m, body: b ? JSON.stringify(b) : undefined });
    const fail = (t, e) => info(t, e.message);
    const move = async (i, dir) => { const ids = items.map((x) => x.id), j = i + dir; [ids[i], ids[j]] = [ids[j], ids[i]]; try { await call("question-order/" + orderKey, "PUT", { ids }); reload(); } catch (e) { fail("Não foi possível reordenar", e); } };
    document.querySelectorAll("[data-up]").forEach((b) => (b.onclick = () => move(+b.dataset.up, -1)));
    document.querySelectorAll("[data-down]").forEach((b) => (b.onclick = () => move(+b.dataset.down, 1)));
    document.querySelectorAll("[data-ac]").forEach((b) => (b.onclick = async () => { const x = items[+b.dataset.ac]; try { await call(`${base}/${x.id}`, "PATCH", { active: !x.active }); reload(); } catch (e) { fail("Não foi possível alterar", e); } }));
    document.querySelectorAll("[data-rs]").forEach((b) => (b.onclick = async () => { const x = archived[+b.dataset.rs]; try { await call(`${base}/${x.id}`, "PATCH", { restore: true }); reload(); } catch (e) { fail("Não foi possível restaurar", e); } }));
    document.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => {
      const x = items[+b.dataset.rm];
      adDialog(x.usage ? "Arquivar pergunta" : "Excluir pergunta", `<p>${x.usage ? "Arquivar" : "Excluir"} “${esc(x.title)}”?</p><p class="ad-note">${x.usage ? `Ela já foi respondida ${x.usage} ${x.usage === 1 ? "vez" : "vezes"}. Será <b>arquivada</b>: sai da pesquisa, mas as respostas e o histórico são preservados e você pode restaurá-la depois.` : "Ela nunca foi respondida e será <b>removida definitivamente</b>."}</p>`, { ok: x.usage ? "Arquivar" : "Excluir", danger: true, onOk: async () => { await call(`${base}/${x.id}`, "DELETE"); setTimeout(reload, 0); } });
    }));
    document.querySelectorAll("[data-ed]").forEach((b) => (b.onclick = () => { const x = items[+b.dataset.ed]; open("Editar pergunta · " + esc(chosen.name), x, "Salvar alterações", async (r) => { await call(`${base}/${x.id}`, "PATCH", r); setTimeout(reload, 0); }); }));
    document.querySelectorAll("#newQ,#newQ2").forEach((nq) => (nq.onclick = () => open("Nova pergunta · " + esc(chosen.name), { required: false, active: true }, "Adicionar pergunta", async (r) => { await call(base, "POST", r); setTimeout(reload, 0); })));
    const pv = document.querySelector("#prevQ");
    if (pv) pv.onclick = previewSurvey;
  }

  async function draw() {
    let body = "", actions = "", after = () => {}, items, archived;
    try {
      if (tab === "general") {
        const q = (await api("questions/general")).question, ro = adm ? "" : "disabled";
        actions = adm ? '<button class="ad-btn" id="saveGeneral" type="button">Salvar alterações</button><div class="ad-err" id="gError" role="alert"></div>' : "";
        body = `<p class="ad-note" style="margin:0 0 12px">A pergunta geral (nota de 1 a 10) é única, <b>obrigatória</b>, vale para todos os setores e é sempre a <b>última</b> da pesquisa; as perguntas de cada setor aparecem antes dela. Ela não pode ser removida, desativada nem tornada opcional e alimenta os indicadores gerais e o NPS. ${adm ? "" : "<br><b>Somente leitura:</b> apenas o Admin Total altera a pergunta geral."}</p><div class="ad-grid"><section class="ad-card"><h3>Configuração</h3>${adFld("Texto da pergunta", `<input id="gTitle" value="${esc(q.title)}" ${ro}>`)}${adFld("Texto de apoio", `<input id="gHelp" value="${esc(q.helpText || "")}" ${ro}>`)}<div class="ad-two">${adFld("Limite crítico", `<input id="gCritical" type="number" min="1" max="10" value="${q.criticalLimit || 4}" ${ro}>`, "Notas até este valor são críticas.")}${adFld("Início das positivas", `<input id="gPositive" type="number" min="1" max="10" value="${q.positiveLimit || 8}" ${ro}>`, "Notas a partir deste valor são positivas.")}</div><p class="ad-note-box">Sempre ativa e obrigatória, com notas de 1 a 10.</p></section><section class="ad-card"><h3>Prévia para o paciente</h3><b id="pvT"></b><p class="ad-note" id="pvH" style="margin:2px 0 0"></p><div class="ad-prev" id="pvS"></div><div class="ad-leg" id="pvL"></div></section></div>`;
        after = () => {
          const preview = () => { const c = num(gCritical), p = num(gPositive); pvT.textContent = gTitle.value; pvH.textContent = gHelp.value; pvS.innerHTML = Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<span style="background:${n <= c ? "#fee4e2" : n >= p ? "#d5f0ec" : "#fff1d6"}">${n}</span>`).join(""); pvL.innerHTML = `<span><i style="background:#fee4e2"></i>Críticas: 1 a ${c || "?"}</span><span><i style="background:#fff1d6"></i>Neutras</span><span><i style="background:#d5f0ec"></i>Positivas: ${p || "?"} a 10</span>`; };
          [gTitle, gHelp, gCritical, gPositive].forEach((el) => el.addEventListener("input", preview)); preview();
          if (adm) saveGeneral.onclick = async () => {
            const c = num(gCritical), p = num(gPositive); gError.className = "ad-err";
            if (!gTitle.value.trim()) return (gError.textContent = "Informe o texto da pergunta.");
            if (!(c >= 1 && p <= 10 && c < p)) return (gError.textContent = "O limite crítico deve ser menor que o início das positivas, entre 1 e 10.");
            saveGeneral.disabled = true;
            try { await api("questions/general", { method: "PATCH", body: JSON.stringify({ ...q, title: gTitle.value, helpText: gHelp.value, criticalLimit: c, positiveLimit: p }) }); gError.className = "ad-err ok"; gError.textContent = "Alterações salvas com sucesso."; } catch (e) { gError.textContent = e.message; }
            saveGeneral.disabled = false;
          };
        };
      } else {
        const sel = adFld("Setor", `<select id="sectorSelect">${mine.map((s) => `<option value="${esc(s.slug)}" ${s.slug === chosen.slug ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>`);
        // Admin Total (qualquer setor) e Gestor (só os próprios setores) administram as perguntas do setor escolhido.
        const all = (await api("questions/" + chosen.slug)).questions;
        items = all.filter((x) => !x.deletedAt).sort((a, b) => a.order - b.order);
        archived = all.filter((x) => x.deletedAt);
        actions = '<button class="ad-btn" id="newQ" type="button">+ Adicionar pergunta</button><button class="ad-btn sec" id="prevQ" type="button">Ver prévia da pesquisa</button>';
        const scope = `<p class="ad-note-box">Setor selecionado: <b>${esc(chosen.name)}</b>. As perguntas abaixo aparecem <b>somente na pesquisa deste setor</b>, antes da pergunta geral (1 a 10), que é obrigatória em todos os setores, aparece sempre por último e não pode ser removida nem desativada.</p>`;
        const active = items.filter((x) => x.active).length;
        const empty = '<div class="ad-empty">Nenhuma pergunta específica neste setor ainda.<br><button class="ad-btn" id="newQ2" type="button" style="margin-top:12px">+ Adicionar pergunta</button></div>';
        body = `<section class="ad-card">${sel}${scope}</section><section class="ad-card"><h3>Perguntas de ${esc(chosen.name)} <small class="ad-note">(${items.length} no total · ${active} ativa${active === 1 ? "" : "s"})</small></h3>${items.length ? items.map((x, i) => item(x, i, items.length)).join("") : empty}</section>${archived.length ? `<details class="ad-card"><summary><b>Arquivadas (${archived.length})</b> <small class="ad-note">Preservam o histórico das respostas; não aparecem na pesquisa.</small></summary>${archived.map((x, i) => archivedItem(x, i)).join("")}</details>` : ""}`;
        after = () => { sectorSelect.onchange = (e) => { chosen = mine.find((s) => s.slug === e.target.value); draw(); }; manage(items, archived, "questions/" + chosen.slug, chosen.slug, draw); };
      }
    } catch (e) { return adFail(u, "quest", "Perguntas", e); }
    app.innerHTML = adShell(u, "quest", "Perguntas", "Personalize as perguntas que os pacientes respondem em cada setor", actions, `<div class="ad-tabs" role="tablist">${tabs.map(([k, l]) => `<button class="ad-tab" role="tab" aria-selected="${tab === k}" data-tab="${k}" type="button">${l}</button>`).join("")}</div>${body}`);
    adWireNav();
    document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
    after();
  }
  draw();
}
