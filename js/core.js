// Núcleo compartilhado: acesso à API, escape de HTML e utilidades.
const app = document.querySelector("#app");
// Endereço do backend. Definido em /config.js (window.HOSPYTALK_API_URL). Vazio = mesma origem (frontend e API no mesmo servidor).
const API_BASE = String(window.HOSPYTALK_API_URL || "").trim().replace(/\/+$/, "");
const apiUrl = (path) => API_BASE + path;
const api = (p, o = {}) =>
  fetch(apiUrl("/api/" + p), {
    // O Content-Type só é enviado com corpo, para consultas públicas simples não gerarem pré-voo CORS desnecessário.
    headers: { ...(o.body ? { "Content-Type": "application/json" } : {}), ...(localStorage.token ? { Authorization: "Bearer " + localStorage.token } : {}) },
    ...o,
  }).then(async (r) => {
    const d = await r.json().catch(() => null);
    // Sessão vencida ou token inválido numa página interna: volta ao login com um aviso claro.
    if (r.status === 401 && localStorage.token && p !== "login") {
      localStorage.clear(); sessionStorage.setItem("hp-aviso", "Sua sessão terminou. Entre novamente para continuar.");
      location = "/login";
      throw Error("Sessão encerrada.");
    }
    if (!r.ok) throw Error(d?.error || "Algo não saiu como esperado. Tente novamente.");
    return d;
  }, () => { throw Error("Sem conexão com o servidor. Verifique a internet e tente novamente."); });
// Escapa texto para HTML e atributos.
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ptAttr = esc;
const cap = (s) => String(s ?? "").charAt(0).toUpperCase() + String(s ?? "").slice(1);
const adUser = () => { try { return JSON.parse(localStorage.user || "{}"); } catch { return {}; } };

// Configuração do hospital (fuso e expedientes), carregada a cada abertura de página interna.
let AD_CFG = { timezone: undefined, shifts: [{ id: "manhã", label: "Manhã" }, { id: "tarde", label: "Tarde" }, { id: "noite", label: "Noite" }], professional: { enabled: false } };
async function adLoadCfg() { try { AD_CFG = await api("settings"); } catch {} return AD_CFG; }
const adShiftName = (id) => (AD_CFG.shifts.find((s) => s.id === id) || {}).label || cap(id);
const adDate = (iso) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: AD_CFG.timezone });
const adDateTime = (iso) => new Date(iso).toLocaleString("pt-BR", { timeZone: AD_CFG.timezone, dateStyle: "short", timeStyle: "short" });
