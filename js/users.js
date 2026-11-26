// Perfil do usuário (todos) e gestão de usuários (Admin Total).
const AD_ROLE_INFO = { SUPER_ADMIN: "Acesso total: setores, perguntas, termos, usuários e todos os indicadores.", OUVIDORIA: "Vê todos os setores e trata as manifestações, incluindo o contato do paciente.", ADMIN_SETOR: "Gerencia as perguntas e acompanha os indicadores dos setores atribuídos." };
const adGen = () => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; return [...crypto.getRandomValues(new Uint32Array(12))].map((n) => a[n % a.length]).join("") + "#7"; };

async function adProfile() {
  const u = adUser();
  let me;
  try { me = await api("me"); } catch (e) { return adFail(u, "profile", "Meu perfil", e); }
  app.innerHTML = adShell(u, "profile", "Meu perfil", "Seus dados de acesso", "", `<div class="ad-grid"><section class="ad-card"><h3>Meus dados</h3><dl class="ad-kv"><div><dt>Nome</dt><dd>${esc(me.name)}</dd></div><div><dt>E-mail</dt><dd>${esc(me.email)}</dd></div><div><dt>Perfil</dt><dd>${esc(AD_ROLE[me.role] || me.role)}</dd></div><div><dt>Setores</dt><dd>${me.sectors.length ? me.sectors.map((s) => esc(s.name)).join(", ") : "Todos os setores"}</dd></div></dl><p class="ad-note">${esc(AD_ROLE_INFO[me.role] || "")}</p></section><section class="ad-card"><h3>Alterar senha</h3>${adFld("Senha atual", '<input id="pc" type="password" autocomplete="current-password">')}${adFld("Nova senha", '<input id="pn" type="password" autocomplete="new-password">', "Mínimo de 8 caracteres.")}${adFld("Confirmar nova senha", '<input id="pr" type="password" autocomplete="new-password">')}<div class="ad-err" id="pm" role="alert"></div><button class="ad-btn" id="ps" type="button">Alterar senha</button></section></div>`);
  adWireNav();
  ps.onclick = async () => {
    pm.className = "ad-err";
    if (!pc.value) return (pm.textContent = "Informe a senha atual.");
    if (pn.value.length < 8) return (pm.textContent = "A nova senha deve ter pelo menos 8 caracteres.");
    if (pn.value !== pr.value) return (pm.textContent = "A confirmação não confere com a nova senha.");
    ps.disabled = true;
    try { await api("me/password", { method: "PATCH", body: JSON.stringify({ current: pc.value, next: pn.value }) }); pm.className = "ad-err ok"; pm.textContent = "Senha alterada com sucesso."; pc.value = pn.value = pr.value = ""; }
    catch (e) { pm.textContent = e.message; }
    ps.disabled = false;
  };
}

async function adUsers() {
  const u = adUser();
  let list, sectors;
  try { [list, sectors] = await Promise.all([api("admin/users"), api("admin/sectors")]); } catch (e) { return adFail(u, "users", "Usuários", e); }
  const names = Object.fromEntries(sectors.map((s) => [s.slug, s.name]));
  const rows = list.map((x) => { const self = x.id === u.id; return `<tr><td><b>${esc(x.name)}</b>${self ? ' <span class="ad-badge">Você</span>' : ""}<br><small style="color:var(--muted)">${esc(x.email)}</small></td><td>${esc(AD_ROLE[x.role] || x.role)}</td><td>${x.role === "ADMIN_SETOR" ? x.sectorSlugs.map((s) => esc(names[s] || s)).join(", ") : "Todos"}</td><td><span class="ad-badge ${x.active ? "ok" : "warn"}">${x.active ? "Ativo" : "Inativo"}</span></td><td><div class="ad-qa"><button class="ad-btn sec sm" data-ed="${x.id}" type="button">Editar</button><button class="ad-btn sec sm" data-tg="${x.id}" ${self ? 'disabled title="Você não pode desativar a própria conta"' : ""} type="button">${x.active ? "Desativar" : "Ativar"}</button></div></td></tr>`; }).join("");
  app.innerHTML = adShell(u, "users", "Usuários", "Quem acessa a área interna e com qual perfil", '<button class="ad-btn" id="newU" type="button">+ Novo usuário</button>', `<section class="ad-card"><h3>Usuários (${list.length})</h3><div class="ad-tbl"><table><thead><tr><th>Usuário</th><th>Perfil</th><th>Setores</th><th>Status</th><th>Ações</th></tr></thead><tbody>${rows}</tbody></table></div><p class="ad-note">As senhas são guardadas com hash e nunca são exibidas. Usuários desativados não conseguem entrar.</p></section>`);
  adWireNav();
  const form = (x = {}) => {
    const self = x.id === u.id;
    return adFld("Nome", `<input name="name" value="${esc(x.name || "")}">`) + adFld("E-mail", `<input name="email" type="email" value="${esc(x.email || "")}">`) + adFld("Perfil", `<select name="role" ${self ? "disabled" : ""}>${Object.entries(AD_ROLE).map(([k, l]) => `<option value="${k}" ${(x.role || "OUVIDORIA") === k ? "selected" : ""}>${l}</option>`).join("")}</select>`, self ? "Você não pode alterar o próprio perfil." : "") +
      `<div id="secBox" ${x.role === "ADMIN_SETOR" ? "" : "hidden"}><div class="ad-f">Setores do gestor</div><div class="ad-chks">${sectors.map((s) => `<label class="ad-chk"><input type="checkbox" name="sec" value="${esc(s.slug)}" ${(x.sectorSlugs || []).includes(s.slug) ? "checked" : ""}> ${esc(s.name)}</label>`).join("")}</div></div>` +
      adFld(x.id ? "Nova senha (opcional)" : "Senha inicial", '<input name="password" type="text" autocomplete="new-password">', "Mínimo de 8 caracteres. Repasse ao usuário por um canal seguro.") + '<button type="button" class="ad-btn sec sm" id="gen">Gerar senha</button>';
  };
  const wire = (d) => { d.querySelector("#gen").onclick = () => (d.querySelector("[name=password]").value = adGen()); d.querySelector("[name=role]").onchange = (e) => d.querySelector("#secBox").toggleAttribute("hidden", e.target.value !== "ADMIN_SETOR"); };
  const read = (d) => { const v = (n) => d.querySelector(`[name=${n}]`); return { name: v("name").value.trim(), email: v("email").value.trim(), role: v("role").disabled ? undefined : v("role").value, sectorSlugs: [...d.querySelectorAll("[name=sec]:checked")].map((c) => c.value), password: v("password").value }; };
  newU.onclick = () => wire(adDialog("Novo usuário", form(), { ok: "Criar usuário", wide: true, onOk: async (d) => { await api("admin/users", { method: "POST", body: JSON.stringify(read(d)) }); setTimeout(adUsers, 0); } }));
  document.querySelectorAll("[data-ed]").forEach((b) => (b.onclick = () => { const x = list.find((a) => String(a.id) === b.dataset.ed); wire(adDialog("Editar usuário", form(x), { wide: true, onOk: async (d) => { const r = read(d); if (!r.password) delete r.password; await api("admin/users/" + x.id, { method: "PATCH", body: JSON.stringify(r) }); setTimeout(adUsers, 0); } })); }));
  document.querySelectorAll("[data-tg]").forEach((b) => (b.onclick = async () => { const x = list.find((a) => String(a.id) === b.dataset.tg); b.disabled = true; try { await api("admin/users/" + x.id, { method: "PATCH", body: JSON.stringify({ active: !x.active }) }); adUsers(); } catch (e) { b.disabled = false; adDialog("Não foi possível alterar", `<p>${esc(e.message)}</p>`, { ok: null, cancel: "Fechar" }); } }));
}
