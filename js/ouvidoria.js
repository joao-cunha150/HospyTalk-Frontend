// Ouvidoria: lista, filtros e tratamento das manifestações (análise, resposta ao paciente e encerramento).
// Status em ordem de tratamento. Os três primeiros ainda precisam de atenção da Ouvidoria.
const AD_ST = { novo: ["Nova", "bad"], "em análise": ["Em análise", "warn"], "em andamento": ["Em andamento", "warn"], respondida: ["Respondida", "info"], "concluída": ["Concluída", "ok"] };
const AD_PENDING = ["novo", "em análise", "em andamento"];
const AD_NOTE_KIND = { resposta: "Resposta ao paciente", "providência": "Providência", status: "Mudança de status", "observação": "Observação interna" };
async function adOuvidoria() {
  const u = adUser(), canEdit = ["SUPER_ADMIN", "OUVIDORIA"].includes(u.role), f = { sector: "", shift: "", type: "", from: "", to: "", status: "", q: "" };
  let sectors, list = [];
  try { sectors = await api("sectors"); } catch (e) { return adFail(u, "ouvidoria", "Ouvidoria", e); }
  const allowed = u.role === "ADMIN_SETOR" ? sectors.filter((s) => (u.sectorSlugs || []).includes(s.slug)) : sectors, names = Object.fromEntries(sectors.map((s) => [s.slug, s.name]));
  const opt = (v, l, c) => `<option value="${esc(v)}" ${c === v ? "selected" : ""}>${esc(l)}</option>`;
  // Pendentes primeiro (as mais antigas no topo), depois as já tratadas (mais recentes primeiro).
  const shown = () => list.filter((x) => (!f.status || x.status === f.status) && (!f.q || (x.message || "").toLowerCase().includes(f.q.toLowerCase()))).sort((a, b) => (AD_PENDING.includes(b.status) - AD_PENDING.includes(a.status)) || (AD_PENDING.includes(a.status) ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)));
  const table = () => {
    const s = shown(), rows = s.slice(0, 50).map((x) => `<tr class="${AD_PENDING.includes(x.status) ? "ad-pending" : ""}"><td>${adDate(x.createdAt)}</td><td>${x.updatedAt ? adDate(x.updatedAt) : "—"}</td><td>${esc(names[x.sectorSlug] || x.sectorSlug)}</td><td>${esc(adShiftName(x.shift))}</td><td>${esc(AD_TYPE[x.manifestationType] || x.manifestationType)}</td><td><b>${x.rating}</b>/10</td><td><span class="ad-badge ${(AD_ST[x.status] || ["", ""])[1]}">${esc((AD_ST[x.status] || [x.status])[0])}</span></td><td class="ad-trunc">${esc(x.message || "—")}</td><td><button class="ad-btn sec sm" data-open="${esc(x.id)}" type="button">Abrir</button></td></tr>`).join("");
    return s.length ? `<div class="ad-tbl"><table><thead><tr><th>Recebida</th><th>Atualizada</th><th>Setor</th><th>Expediente</th><th>Tipo</th><th>Nota</th><th>Status</th><th>Mensagem</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${s.length > 50 ? `<p class="ad-note">Exibindo 50 de ${s.length}. Use os filtros para refinar.</p>` : ""}` : '<div class="ad-empty">Nenhuma manifestação encontrada com estes filtros.</div>';
  };
  const wireTable = () => document.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openItem(list.find((x) => String(x.id) === b.dataset.open))));
  function openItem(x) {
    const who = x.anonymous ? "Anônimo" : x.phone ? `<a href="tel:${esc(x.phone.replace(/[^\d+]/g, ""))}">${esc(x.phone)}</a>` : canEdit ? "Não informado" : "Contato restrito à Ouvidoria";
    const kv = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    const notes = (x.notes || []).map((n) => `<li class="k-${esc(n.kind)}"><b>${esc(n.by)}</b> · ${esc(AD_NOTE_KIND[n.kind] || n.kind)} · ${adDateTime(n.createdAt)}<br>${esc(n.text)}</li>`).join("");
    const body = `<dl class="ad-kv">${kv("Recebida em", adDateTime(x.createdAt))}${kv("Última atualização", x.updatedAt ? adDateTime(x.updatedAt) : "Sem atualizações")}${kv("Status atual", esc((AD_ST[x.status] || [x.status])[0]))}${kv("Setor", esc(names[x.sectorSlug] || x.sectorSlug))}${kv("Expediente", esc(adShiftName(x.shift)))}${kv("Tipo", esc(AD_TYPE[x.manifestationType] || x.manifestationType))}${kv("Nota", x.rating + "/10")}${kv("Identificação", who)}${x.professionalName ? kv("Profissional informado", esc(x.professionalName)) : ""}</dl><div class="ad-msg">${esc(x.message || "Sem mensagem escrita.")}</div>` +
      (canEdit ? `${notes ? `<h4 style="margin:0 0 6px">Histórico</h4><ul class="ad-notes">${notes}</ul>` : ""}${adFld("Status", `<select name="status">${Object.entries(AD_ST).map(([k, [l]]) => opt(k, l, x.status)).join("")}</select>`, "Para marcar como Concluída é preciso registrar uma providência ou justificativa.")}${adFld("Providência ou justificativa", '<textarea name="action" maxlength="1000"></textarea>', "O que foi feito (ou por que nada pôde ser feito). Obrigatória para concluir.")}${adFld("Resposta ao paciente (opcional)", '<textarea name="reply" maxlength="1000"></textarea>', "Texto enviado ao paciente. Ao responder, o status passa a Respondida.")}${adFld("Observação interna (opcional)", '<textarea name="note" maxlength="1000"></textarea>', "Visível apenas para Ouvidoria e Admin Total.")}` : '<p class="ad-note">Somente a Ouvidoria altera o status desta manifestação.</p>');
    adDialog("Manifestação", body, {
      wide: true, ok: canEdit ? "Salvar" : null, cancel: canEdit ? "Cancelar" : "Fechar",
      onOk: async (d) => {
        const status = d.querySelector("[name=status]").value, note = d.querySelector("[name=note]").value.trim(), reply = d.querySelector("[name=reply]").value.trim(), action = d.querySelector("[name=action]").value.trim();
        if (status === x.status && !note && !reply && !action) throw Error("Nada para salvar: altere o status ou escreva uma providência, resposta ou observação.");
        const hadProvision = (x.notes || []).some((n) => ["providência", "resposta"].includes(n.kind));
        if (status === "concluída" && !action && !reply && !hadProvision) throw Error("Para concluir, registre a providência adotada ou a justificativa.");
        await api("manifestations/" + x.id, { method: "PATCH", body: JSON.stringify({ status, note, reply, action }) });
        setTimeout(load, 0);
      },
    });
  }
  function render() {
    const c = (s) => list.filter((x) => x.status === s).length, kpi = (l, v, s) => `<div class="ad-kpi"><div class="l">${l}</div><div class="n">${v}</div><div class="s">${s}</div></div>`;
    const filters = `<div class="ad-filters"><label>Setor<select id="os">${opt("", u.role === "ADMIN_SETOR" ? "Meus setores" : "Todos os setores", f.sector)}${allowed.map((s) => opt(s.slug, s.name, f.sector)).join("")}</select></label><label>Expediente<select id="oh">${opt("", "Todos", f.shift)}${AD_CFG.shifts.map((s) => opt(s.id, s.label, f.shift)).join("")}</select></label><label>Tipo<select id="oy">${opt("", "Todos", f.type)}${Object.entries(AD_TYPE).map(([a, b]) => opt(a, b, f.type)).join("")}</select></label><label>Status<select id="ost">${opt("", "Todos", f.status)}${Object.entries(AD_ST).map(([k, [l]]) => opt(k, l, f.status)).join("")}</select></label><label>De<input type="date" id="od" value="${f.from}"></label><label>Até<input type="date" id="oe" value="${f.to}"></label><label>Buscar na mensagem<input type="search" id="oq" value="${esc(f.q)}" placeholder="Digite para buscar"></label></div>`;
    app.innerHTML = adShell(u, "ouvidoria", "Ouvidoria", canEdit ? "Acompanhe, responda e encerre elogios, sugestões e reclamações" : "Acompanhe as manifestações dos seus setores (somente leitura)", "", `${filters}<div class="ad-kpis k4">${kpi("Precisam de atenção", list.filter((x) => AD_PENDING.includes(x.status)).length, "Novas, em análise ou em andamento")}${kpi("Novas", c("novo"), "Aguardando análise")}${kpi("Respondidas", c("respondida"), "Aguardando conclusão")}${kpi("Concluídas", c("concluída"), "Com providência registrada")}</div><section class="ad-card"><h3>Manifestações</h3><div id="oTbl">${table()}</div></section>`);
    adWireNav(); wireTable();
    for (const [id, k] of [["os", "sector"], ["oh", "shift"], ["oy", "type"], ["od", "from"], ["oe", "to"]]) document.querySelector("#" + id).onchange = (e) => { f[k] = e.target.value; load(); };
    ost.onchange = (e) => { f.status = e.target.value; oTbl.innerHTML = table(); wireTable(); };
    oq.oninput = (e) => { f.q = e.target.value; oTbl.innerHTML = table(); wireTable(); };
  }
  async function load() {
    const qs = new URLSearchParams(["sector", "shift", "type", "from", "to"].filter((k) => f[k]).map((k) => [k, f[k]])).toString();
    try { list = await api("manifestations" + (qs ? "?" + qs : "")); } catch (e) { return adFail(u, "ouvidoria", "Ouvidoria", e); }
    render();
  }
  load();
}
