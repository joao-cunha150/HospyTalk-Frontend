// Configurações (Admin Total): termo de privacidade, termo de uso de imagem e trilha de auditoria.
const AD_ACT = { create_sector: "Criou setor", edit_sector: "Editou setor", deactivate_sector: "Desativou setor", edit_general_question: "Editou a pergunta geral", create_sector_question: "Criou pergunta de setor", edit_sector_question: "Editou pergunta de setor", delete_sector_question: "Removeu pergunta de setor", edit_term: "Editou termo de privacidade", edit_image_term: "Editou termo de imagem", update_manifestation: "Atualizou manifestação", create_user: "Criou usuário", edit_user: "Editou usuário", edit_user_reset_password: "Redefiniu senha de usuário", change_own_password: "Alterou a própria senha" };
async function adSettings() {
  const u = adUser();
  let sectors, sp = "", si = "";
  try { sectors = await api("sectors"); } catch (e) { return adFail(u, "config", "Configurações", e); }
  const scope = (id, cur) => `<label class="ad-f">Aplicar a<select id="${id}"><option value="">Todos os setores (padrão)</option>${sectors.map((s) => `<option value="${esc(s.slug)}" ${s.slug === cur ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>`;
  const meta = (t, inh) => `<p class="ad-note" style="margin:0 0 12px">Versão ${t.version || 1}${t.updatedAt ? " · atualizado em " + new Date(t.updatedAt).toLocaleString("pt-BR") : ""}${inh ? ' · <span class="ad-badge">Usando o termo padrão</span>' : ""}</p>`;
  async function draw() {
    let pr, im, logs, hc, profs;
    try { [pr, im, logs, hc, profs] = await Promise.all([api("admin/terms" + (sp ? "/" + encodeURIComponent(sp) : "")), api("admin/image-terms" + (si ? "/" + encodeURIComponent(si) : "")), api("admin/audit"), api("settings"), api("admin/professionals")]); } catch (e) { return adFail(u, "config", "Configurações", e); }
    const audit = logs.slice(0, 15).map((l) => `<tr><td>${new Date(l.createdAt).toLocaleString("pt-BR")}</td><td>${esc(l.user)}</td><td>${esc(AD_ACT[l.action] || l.action)}</td><td>${esc(l.target)}</td></tr>`).join("");
    app.innerHTML = adShell(u, "config", "Configurações", "Expedientes, termos exibidos ao paciente e registro de alterações", "", `${adHospitalHtml(hc, profs, sectors)}<div class="ad-grid"><section class="ad-card"><h3>Aviso de privacidade</h3>${scope("tp", sp)}${meta(pr.term, pr.inherited)}<label class="ad-f">Texto exibido ao paciente<textarea id="tpText" maxlength="4000">${esc(pr.term.text)}</textarea></label><div class="ad-err" id="tpMsg" role="alert"></div><button class="ad-btn" id="tpSave" type="button">Salvar aviso</button><p class="ad-note">Cada salvamento cria uma nova versão. Respostas antigas continuam ligadas à versão em que foram dadas.</p></section><section class="ad-card"><h3>Termo de uso de imagem</h3>${scope("ti", si)}${meta(im.term, im.inherited)}<label class="ad-f">Texto exibido ao paciente<textarea id="tiText" maxlength="4000">${esc(im.term.text)}</textarea></label><label class="ad-chk"><input id="tiActive" type="checkbox" ${im.term.active ? "checked" : ""}> Mostrar a opção ao paciente</label><div class="ad-err" id="tiMsg" role="alert"></div><button class="ad-btn" id="tiSave" type="button">Salvar termo</button><p class="ad-note">A autorização é opcional e não é necessária para responder à pesquisa.</p></section></div><section class="ad-card"><h3>Auditoria recente</h3>${logs.length ? `<div class="ad-tbl"><table><thead><tr><th>Data</th><th>Usuário</th><th>Ação</th><th>Alvo</th></tr></thead><tbody>${audit}</tbody></table></div>` : '<div class="ad-empty">Nenhuma alteração registrada ainda.</div>'}</section>`);
    adWireNav();
    adHospitalWire(hc, profs, sectors, draw);
    tp.onchange = (e) => { sp = e.target.value; draw(); };
    ti.onchange = (e) => { si = e.target.value; draw(); };
    const save = (btn, msg, path, body) => (btn.onclick = async () => {
      msg.className = "ad-err";
      if (!body().text.trim()) return (msg.textContent = "Informe o texto.");
      btn.disabled = true;
      try { const out = await api(path, { method: "PUT", body: JSON.stringify(body()) }); msg.className = "ad-err ok"; msg.textContent = `Salvo (versão ${out.term.version}).`; }
      catch (e) { msg.textContent = e.message; }
      btn.disabled = false;
    });
    save(tpSave, tpMsg, "admin/terms/" + (sp || "global"), () => ({ text: tpText.value }));
    save(tiSave, tiMsg, "admin/image-terms/" + (si || "global"), () => ({ text: tiText.value, active: tiActive.checked }));
  }
  draw();
}
