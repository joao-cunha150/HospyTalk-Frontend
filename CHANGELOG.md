# Changelog · HospyTalk Frontend

O histórico completo do projeto até a separação está no CHANGELOG do repositório **HospyTalk-Backend** (versão 1.5.0 e anteriores). Este repositório nasceu da separação do projeto único em dois.

## 1.5.0 — separação em frontend e backend
- Interface extraída do projeto único: pesquisa do paciente, área interna (dashboard, Ouvidoria, relatórios, perguntas, setores, usuários, configurações) e painel de TV.
- `config.js` e `apiUrl()`: a URL do backend é configurável; todas as chamadas de rede passam por ela.
- `scripts/dev-server.js` (servidor local) e `scripts/build.js` (gera `dist/` com `config.js`, `_redirects` e `_headers`).
- `render.yaml` para Static Site; 6 testes do frontend.
