// Pesquisa do paciente (redesenho). Usa app/api/esc de app.js; mesmas rotas e payload da API.
const ptIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const ptTop = () => `<header class="pt-top"><img class="fhdod" src="/img/fhdod-logo.png" width="450" height="150" alt="Fundação Hospitalar Dr. Oswaldo Diesel"><div class="pt-brand">HOSPYTALK<small>Pesquisa de experiência do paciente</small></div></header>`;
const ptFaceColors = ["#b42318", "#c2570c", "#a16207", "#3f7d3a", "#0f766e"];
const ptMouth = ["M18 41q10-9 20 0", "M19 40q9-5 18 0", "M19 39h18", "M19 36q9 6 18 0", "M17 34q11 12 22 0"];
function ptFace(n) {
  const c = ptFaceColors[n];
  return `<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="25" fill="${c}1a" stroke="${c}" stroke-width="3"/><circle cx="20" cy="22" r="2.8" fill="${c}"/><circle cx="36" cy="22" r="2.8" fill="${c}"/><path d="${ptMouth[n]}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
}
async function patientSurvey() {
  document.body.classList.add("pt");
  const slug = location.pathname.split("/").pop();
  let sector, data;
  try {
    sector = (await api("sectors")).find((s) => s.slug === slug);
    if (!sector) throw Error("Setor não encontrado.");
    data = await api("survey?sector=" + encodeURIComponent(slug));
  } catch (e) {
    app.innerHTML = ptTop() + `<div class="pt-wrap"><section class="pt-card pt-center"><h1>Pesquisa indisponível</h1><p class="pt-lead">${esc(e.message)}</p></section></div>`;
    return;
  }
  const qs = data.questions, total = qs.length + 1, answers = {}, extra = { type: "", phone: "", message: "", image: false, prof: "", att: "" };
  let i = -1, done = false;
  // Modo quiosque (?modo=quiosque): volta ao início sozinho após o agradecimento e após inatividade.
  const kiosk = new URLSearchParams(location.search).get("modo") === "quiosque", timers = [];
  const cleanup = () => { timers.forEach((t) => (clearTimeout(t), clearInterval(t))); ["pointerdown", "keydown"].forEach((ev) => document.removeEventListener(ev, arm)); };
  const restart = () => { cleanup(); patientSurvey(); };
  function arm() { if (!kiosk || done || i < 0) return; clearTimeout(timers[0]); timers[0] = setTimeout(restart, 90000); }
  window.__ptCleanup?.(); window.__ptCleanup = cleanup;
  if (kiosk) ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, arm));
  const shell = (inner) => (app.innerHTML = ptTop() + `<div class="pt-wrap"><section class="pt-card" id="card">${inner}</section></div>`, document.querySelector("#card h1,#card h2")?.setAttribute("tabindex", "-1"), document.querySelector("#card h1,#card h2")?.focus({ preventScroll: true }));
  const progress = (n) => `<div class="pt-step"><span>Etapa ${n} de ${total}</span><span>${Math.round((n / total) * 100)}%</span></div><div class="pt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((n / total) * 100)}"><span style="width:${(n / total) * 100}%"></span></div>`;
  function controls(q) {
    const v = answers[q.id];
    if (q.type === "text") return `<textarea id="answer" maxlength="1000" aria-label="${ptAttr(q.title)}" placeholder="${q.required ? "Escreva aqui" : "Escreva aqui (opcional)"}">${esc(v)}</textarea>`;
    if (q.type === "multiple") {
      const sel = Array.isArray(v) ? v : [];
      return `<p class="pt-note" style="margin:0 0 8px">Você pode marcar mais de uma opção.</p><div class="pt-list" role="group" aria-label="${ptAttr(q.title)}">${(q.options || []).map((x) => `<button type="button" class="pt-opt ${sel.includes(x) ? "on" : ""}" data-v="${ptAttr(x)}" aria-pressed="${sel.includes(x)}">${sel.includes(x) ? "✓ " : ""}${esc(x)}</button>`).join("")}</div>`;
    }
    if (q.type === "faces") {
      const lb = q.labels?.length === 5 ? q.labels : ["Muito ruim", "Ruim", "Regular", "Bom", "Muito bom"];
      return `<div class="pt-faces" role="group" aria-label="${ptAttr(q.title)}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="pt-face ${v === n ? "on" : ""}" data-v="${n}" aria-pressed="${v === n}">${ptFace(n - 1)}<span>${esc(lb[n - 1])}</span></button>`).join("")}</div>`;
    }
    if (q.type === "yesno" || q.type === "choice") {
      const vals = q.type === "yesno" ? ["Sim", "Não"] : q.options || [];
      return `<div class="${q.type === "yesno" ? "pt-two" : "pt-list"}" role="group">${vals.map((x) => `<button type="button" class="pt-opt ${v === x ? "on" : ""}" data-v="${ptAttr(x)}" aria-pressed="${v === x}">${esc(x)}</button>`).join("")}</div>`;
    }
    const max = q.scaleMax || 5, lb = q.labels || [];
    return `<div class="pt-ends"><span>${esc((lb[0] || "").replace(/^\d+\s*—\s*/, "") || "Pior")}</span><span>${esc((lb[1] || "").replace(/^\d+\s*—\s*/, "") || "Melhor")}</span></div><div class="pt-num" role="group" aria-label="Nota de 1 a ${max}">${Array.from({ length: max }, (_, n) => n + 1).map((n) => `<button type="button" class="pt-opt ${v === n ? "on" : ""}" data-v="${n}" aria-pressed="${v === n}" aria-label="Nota ${n}">${n}</button>`).join("")}</div>`;
  }
  function welcome() {
    shell(`<div class="pt-center"><div class="pt-big">${ptIcon.replace('stroke="#fff"', 'stroke="#A51F2B"')}</div><h1>Sua opinião é muito importante</h1><p class="pt-lead">Setor: <b>${esc(sector.name)}</b><br>Leva cerca de 1 minuto. Você não precisa se identificar.</p><button class="pt-btn" id="go" type="button">Começar</button></div>`);
    go.onclick = () => ((i = 0), question());
  }
  function question() {
    const q = qs[i];
    shell(`${progress(i + 1)}<h2>${esc(q.title)}</h2><p class="pt-lead">${esc(q.helpText || "")}</p>${controls(q)}<div class="pt-err" id="err" role="alert"></div><div class="pt-actions">${i ? '<button class="pt-btn sec" id="back" type="button">Voltar</button>' : ""}${q.required ? "" : '<button class="pt-btn sec" id="skip" type="button">Pular</button>'}<button class="pt-btn" id="next" type="button">Próxima</button></div>`);
    document.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => {
      const raw = b.dataset.v;
      if (q.type === "multiple") { // várias alternativas: marca e desmarca
        const cur = Array.isArray(answers[q.id]) ? [...answers[q.id]] : [], k = cur.indexOf(raw);
        k >= 0 ? cur.splice(k, 1) : cur.push(raw);
        if (cur.length) answers[q.id] = cur; else delete answers[q.id];
      } else answers[q.id] = q.type === "choice" || q.type === "yesno" ? raw : +raw; // notas viram número; escolhas continuam texto
      question();
    }));
    next.onclick = () => {
      const t = document.querySelector("#answer");
      if (t) answers[q.id] = t.value;
      if (q.required && (answers[q.id] === undefined || answers[q.id] === "" || (Array.isArray(answers[q.id]) && !answers[q.id].length))) return (err.textContent = q.type === "text" ? "Por favor, escreva sua resposta para continuar." : q.type === "multiple" ? "Por favor, marque ao menos uma opção para continuar." : "Por favor, escolha uma opção para continuar.");
      i++; i < qs.length ? question() : finish();
    };
    document.querySelector("#back")?.addEventListener("click", () => { const t = document.querySelector("#answer"); if (t) answers[q.id] = t.value; i--; question(); });
    document.querySelector("#skip")?.addEventListener("click", () => { delete answers[q.id]; i++; i < qs.length ? question() : finish(); });
  }
  function finish() {
    const g = qs.find((x) => x.id === "general"), low = answers.general <= (g?.criticalLimit || 4);
    shell(`${progress(total)}<h2>Quase pronto</h2><p class="pt-lead">${low ? "Sentimos muito que sua experiência não tenha sido boa." : "Se quiser, deixe um comentário."}</p>${low ? `<div class="pt-care"><h3>Quer que a Ouvidoria retorne?</h3><p style="margin:0 0 10px;font-size:1rem">É opcional. O telefone é usado apenas pela Ouvidoria.</p><input id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Telefone com DDD" value="${ptAttr(extra.phone)}" aria-label="Telefone com DDD (opcional)"></div>` : ""}<div class="pt-two" role="group" aria-label="Tipo de mensagem">${[["elogio", "Elogio"], ["sugestao", "Sugestão"], ["reclamacao", "Reclamação"], ["solicitacao", "Solicitação"]].map(([k, l]) => `<button type="button" class="pt-opt ${extra.type === k ? "on" : ""}" data-t="${k}" aria-pressed="${extra.type === k}" style="font-size:1.1rem">${l}</button>`).join("")}</div><p class="pt-note" style="margin:8px 0 16px">Tipo de mensagem (opcional)</p><textarea id="msg" maxlength="1200" aria-label="Comentário opcional" placeholder="Comentário (opcional)">${esc(extra.message)}</textarea>${data.attendance?.enabled ? `<label class="pt-prof"><span>Que tipo de atendimento você teve? (opcional)</span><select id="att"><option value="">Prefiro não informar</option>${data.attendance.options.map((o) => `<option value="${esc(o)}" ${extra.att === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>` : ""}${data.professional?.enabled && data.professional.options.length ? `<label class="pt-prof"><span>Quem atendeu você? (opcional)</span><select id="prof"><option value="">Prefiro não informar</option>${data.professional.options.map((o) => `<option value="${esc(o.id)}" ${extra.prof === o.id ? "selected" : ""}>${esc(o.name)}</option>`).join("")}</select></label>` : ""}${data.imageTerm?.active ? `<details class="pt-note"><summary>Ler termo de uso de imagem</summary><p>${esc(data.imageTerm.text || "Arquivo: " + (data.imageTerm.attachment?.name || ""))}</p></details><label class="pt-check"><input id="image" type="checkbox" ${extra.image ? "checked" : ""}> Autorizo, opcionalmente, o uso da minha imagem.</label>` : ""}<label class="pt-check"><input id="privacy" type="checkbox"> Li e estou ciente do aviso de privacidade.</label><details class="pt-note"><summary>Ver aviso de privacidade</summary><p>${esc(data.term?.text || "Sua participação é voluntária.")}</p></details><div class="pt-err" id="err" role="alert"></div><div class="pt-actions"><button class="pt-btn sec" id="back" type="button">Voltar</button><button class="pt-btn" id="submit" type="button">Enviar resposta</button></div>`);
    const keep = () => { extra.message = msg.value; extra.phone = document.querySelector("#phone")?.value.trim() || ""; extra.image = !!document.querySelector("#image")?.checked; extra.prof = document.querySelector("#prof")?.value || ""; extra.att = document.querySelector("#att")?.value || ""; };
    document.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { keep(); extra.type = extra.type === b.dataset.t ? "" : b.dataset.t; finish(); }));
    back.onclick = () => { keep(); i = qs.length - 1; question(); };
    submit.onclick = async () => {
      keep();
      if (!privacy.checked) return (err.textContent = "Para enviar, marque que leu o aviso de privacidade.");
      submit.disabled = true; submit.textContent = "Enviando…";
      try {
        await api("responses", { method: "POST", body: JSON.stringify({ sectorSlug: slug, privacy: true, anonymous: !extra.phone, phone: extra.phone, manifestationType: extra.type || undefined, message: extra.message, imageConsent: extra.image, professionalId: extra.prof || undefined, attendanceType: extra.att || undefined, answers: Object.entries(answers).map(([questionId, value]) => ({ questionId, value })) }) });
        shell(`<div class="pt-center"><div class="pt-big"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#1B7A3A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h1>Muito obrigado!</h1><p class="pt-lead">Sua resposta foi enviada e ajuda o hospital a cuidar melhor de todos.</p>${kiosk ? '<p class="pt-lead" id="cd" aria-live="polite"></p><button class="pt-btn" id="again" type="button">Voltar ao início</button>' : ""}</div>`);
        done = true;
        if (kiosk) { let n = 12; const t = () => (cd.textContent = "Nova pesquisa em " + n + " s"); t(); again.onclick = restart; timers.push(setInterval(() => (--n <= 0 ? restart() : t()), 1000)); }
      } catch (e) { submit.disabled = false; submit.textContent = "Enviar resposta"; err.textContent = e.message; }
    };
  }
  welcome();
}
