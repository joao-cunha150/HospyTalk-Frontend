// Gestão no visual novo: setores, perguntas do setor e pergunta geral. Mesmas rotas de API de antes.
const AD_QT = { faces: "Carinhas (1 a 5)", numeric: "Escala numérica", choice: "Múltipla escolha", yesno: "Sim ou não", text: "Texto livre" };
const adSlug = (n) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const adFld = (l, inner, hint = "") => `<label class="ad-f">${l}${inner}${hint ? `<small>${hint}</small>` : ""}</label>`;
async function adCopy(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } }
function adNotice(u, active, title, msg) { app.innerHTML = adShell(u, active, title, "", "", `<div class="ad-card"><div class="ad-empty">${msg}</div></div>`); adWireNav(); document.querySelector("[data-retry]")?.addEventListener("click", adRender); }
const adFail = (u, active, title, e) => (/autorizado/i.test(e.message) ? adLogout() : adNotice(u, active, title, `Não foi possível carregar os dados (${esc(e.message)}).<br><button class="ad-btn sec sm" data-retry type="button" style="margin-top:12px">Tentar novamente</button>`));
function adDialog(title, body, { ok = "Salvar", cancel = "Cancelar", danger = false, wide = false, onOk } = {}) {
  const d = document.createElement("dialog");
  d.className = "ad-dlg" + (wide ? " wide" : "");
  d.setAttribute("aria-label", title);
  d.innerHTML = `<form><h3>${title}</h3><div>${body}</div><div class="ad-err" role="alert"></div><div class="ad-dact"><button class="ad-btn sec" type="button" data-x>${cancel}</button>${ok ? `<button class="ad-btn ${danger ? "danger" : ""}" type="submit" data-ok>${ok}</button>` : ""}</div></form>`;
  document.body.append(d); d.showModal();
  const close = () => { d.close(); d.remove(); };
  d.querySelector("[data-x]").onclick = close;
  d.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  d.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const b = d.querySelector("[data-ok]"), er = d.querySelector(".ad-err");
    er.textContent = ""; if (b) b.disabled = true;
    try { await onOk?.(d); close(); } catch (x) { er.textContent = x.message; if (b) b.disabled = false; }
  };
  d.querySelector("input:not([type=checkbox]),select,textarea")?.focus();
  return d;
}

async function adSectors() {
  const u = adUser();
  if (!localStorage.token) return adLogout();
  if (u.role !== "SUPER_ADMIN") return adNotice(u, "sectors", "Setores", "Apenas o Admin Total gerencia setores.");
  let list, users = [];
  try { list = await api("admin/sectors"); } catch (e) { return adFail(u, "sectors", "Setores", e); }
  try { users = await api("admin/users"); } catch { /* a lista de gestores é complementar */ }
  const managers = (slug) => users.filter((x) => x.role === "ADMIN_SETOR" && x.active !== false && (x.sectorSlugs || []).includes(slug)).map((x) => x.name);
  const rows = list.map((s) => { const on = s.active !== false, k = ptAttr(s.slug), gs = managers(s.slug); return `<tr><td><b>${esc(s.name)}</b><br><small style="color:var(--muted)">${esc(s.description || "Sem descrição")}</small><br><small style="color:var(--muted)">Identificação: <code>${esc(s.slug)}</code></small></td><td><span class="ad-badge ${on ? "ok" : "warn"}">${on ? "Ativo" : "Inativo"}</span></td><td>${gs.length ? gs.map(esc).join(", ") : '<small style="color:var(--muted)">Sem gestor associado</small>'}</td><td><button class="ad-btn sec sm" data-copy="${k}">Copiar URL</button></td><td><button class="ad-btn sec sm" data-qr="${k}" data-name="${ptAttr(s.name)}">Ver QR Code</button></td><td><div class="ad-qa"><a class="ad-btn sec sm" href="/pesquisa/${encodeURIComponent(s.slug)}" target="_blank" rel="noopener">Abrir pesquisa</a><button class="ad-btn sec sm" data-edit="${k}" data-name="${ptAttr(s.name)}" data-desc="${ptAttr(s.description || "")}">Editar</button><button class="ad-btn sec sm" data-tg="${k}" data-on="${on}">${on ? "Desativar" : "Ativar"}</button></div></td></tr>`; }).join("");
  app.innerHTML = adShell(u, "sectors", "Setores", "Cada setor tem seu link público e QR Code para a pesquisa", '<button class="ad-btn" id="newS" type="button">+ Novo setor</button>', `<section class="ad-card"><h3>Setores cadastrados (${list.length})</h3>${list.length ? `<div class="ad-tbl"><table><thead><tr><th>Setor</th><th>Status</th><th>Gestores</th><th>URL pública</th><th>QR Code</th><th>Ações</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="ad-empty">Nenhum setor cadastrado. Use “Novo setor”.</div>'}<p class="ad-note">Setores inativos deixam de receber respostas, mas o histórico é preservado.</p></section>`);
  adWireNav();
  const link = (s) => location.origin + "/pesquisa/" + s;
  document.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = async () => { await adCopy(link(b.dataset.copy)); b.textContent = "Copiado!"; setTimeout(() => (b.textContent = "Copiar URL"), 1500); }));
  document.querySelectorAll("[data-qr]").forEach((b) => (b.onclick = () => {
    const url = link(b.dataset.qr), q = qrcode(0, "M"); q.addData(url); q.make();
    const svg = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    const d = adDialog("QR Code da pesquisa", `<div class="ad-qr" role="img" aria-label="QR Code para ${ptAttr(url)}">${svg}</div><p class="ad-note" style="word-break:break-all;text-align:center">${esc(url)}</p><div class="ad-dact" style="justify-content:center"><button class="ad-btn" type="button" id="qrpr">Imprimir</button><button class="ad-btn sec" type="button" id="qrdl">Baixar SVG</button><button class="ad-btn sec" type="button" id="qrk">Copiar link do modo quiosque</button></div>`, { ok: null, cancel: "Fechar" });
    // Folha para impressão: logo, nome do setor, QR Code e o endereço (a URL é estável: /pesquisa/<identificação>).
    d.querySelector("#qrpr").onclick = () => {
      const sheet = document.createElement("section");
      sheet.className = "qr-print";
      sheet.innerHTML = `<img src="/img/fhdod-logo.png" width="300" height="100" alt="Fundação Hospitalar Dr. Oswaldo Diesel"><h1>${esc(b.dataset.name)}</h1><p>Aponte a câmera do celular para o QR Code e conte como foi seu atendimento.</p><div class="qr-big" role="img" aria-label="QR Code da pesquisa de ${ptAttr(b.dataset.name)}">${svg}</div><p class="qr-url">${esc(url)}</p><p class="qr-brand">HOSPYTALK · Sistema de Experiência e Satisfação do Paciente · Projeto acadêmico</p>`;
      document.body.append(sheet); document.body.classList.add("printing-qr");
      const done = () => { sheet.remove(); document.body.classList.remove("printing-qr"); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print();
    };
    d.querySelector("#qrk").onclick = async (e) => { await adCopy(url + "?modo=quiosque"); e.target.textContent = "Link copiado!"; };
    d.querySelector("#qrdl").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); a.download = "qrcode-" + b.dataset.qr + ".svg"; a.click(); URL.revokeObjectURL(a.href); };
  }));
  document.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => adDialog("Editar setor", adFld("Nome do setor", `<input name="name" value="${ptAttr(b.dataset.name)}" maxlength="80">`) + adFld("Descrição", `<input name="description" value="${ptAttr(b.dataset.desc)}" maxlength="200">`) + '<p class="ad-note">A identificação do link não muda, para que os QR Codes já impressos continuem valendo.</p>', {
    onOk: async (d) => { const name = d.querySelector("[name=name]").value.trim(); if (!name) throw Error("Informe o nome do setor."); await api("admin/sectors/" + b.dataset.edit, { method: "PATCH", body: JSON.stringify({ name, description: d.querySelector("[name=description]").value.trim() }) }); setTimeout(adSectors, 0); },
  })));
  document.querySelectorAll("[data-tg]").forEach((b) => (b.onclick = async () => { b.disabled = true; try { await api("admin/sectors/" + b.dataset.tg, { method: "PATCH", body: JSON.stringify({ active: b.dataset.on !== "true" }) }); adSectors(); } catch (e) { b.disabled = false; alert(e.message); } }));
  document.querySelector("#newS").onclick = () => adDialog("Novo setor", adFld("Nome do setor", '<input name="name" required>') + adFld("Endereço do link (opcional)", '<input name="slug">', "Se vazio, é gerado a partir do nome.") + adFld("Descrição (opcional)", '<input name="description">'), {
    ok: "Criar setor",
    onOk: async (d) => { const v = (n) => d.querySelector(`[name=${n}]`).value.trim(); if (!v("name")) throw Error("Informe o nome do setor."); await api("admin/sectors", { method: "POST", body: JSON.stringify({ name: v("name"), slug: v("slug") || adSlug(v("name")), description: v("description") }) }); setTimeout(adSectors, 0); },
  });
}
