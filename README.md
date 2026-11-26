# HospyTalk · Frontend

Interface web do **HospyTalk** (Sistema de Experiência e Satisfação do Paciente) para a **Fundação Hospitalar Dr. Oswaldo Diesel (FHDOD)**. HTML, CSS e JavaScript **puros**, sem framework, sem build obrigatório e sem dependências npm.

> **Projeto acadêmico.** Usa a identidade visual da FHDOD (logo em `img/`), mas a Fundação não aprovou nem adotou o sistema. Todos os dados de demonstração são fictícios.

O backend (API, regras de negócio e dados) está em outro repositório: **HospyTalk-Backend**.

## Telas
| Rota | O que é | Acesso |
|---|---|---|
| `/pesquisa/:setor` | Pesquisa do paciente (QR Code do setor); `?modo=quiosque` para tablets | Público |
| `/login` | Acesso à área interna | Público |
| `/dashboard` | Área interna (`#ouvidoria`, `#reports`, `#quest`, `#sectors`, `#users`, `#config`, `#profile`) | Autenticado |
| `/tv-wall` (ou `/blackboard`) | Painel público para TV (`?tema=escuro`) | Público |

Perfis (permissões conferidas no backend): Admin Total, Ouvidoria e Gestor de Setor. Guia visual em [docs/guia-visual.md](docs/guia-visual.md), uso em [docs/manual-de-uso.md](docs/manual-de-uso.md) e roteiro de apresentação em [docs/roteiro-apresentacao.md](docs/roteiro-apresentacao.md).

## Rodar localmente
Requer Node.js 18+ e o backend rodando.
```powershell
# 1) Backend (repositório HospyTalk-Backend), liberando a origem do frontend:
$env:CORS_ORIGINS='http://localhost:5173'; $env:SEED_PASSWORD='Demo#2026'; npm start    # http://localhost:3000

# 2) Frontend (este repositório):
npm start                                                                                 # http://localhost:5173
```
`npm start` sobe `scripts/dev-server.js` (arquivos estáticos, rotas de tela e `/config.js` gerado). A API padrão é `http://localhost:3000`; para outra, use `API_URL=https://meu-backend... npm start`. `PORT` muda a porta (padrão 5173).

Contas de demonstração (senha = `SEED_PASSWORD` do backend): `admin@voz.local` (Admin Total), `ouvidoria@voz.local` (Ouvidoria), `gestao@voz.local` (Gestor de Pronto Atendimento e Internação) e `setor@voz.local` (Gestor de Recepção).

## Como o frontend encontra o backend
`config.js` define `window.HOSPYTALK_API_URL`. Todas as chamadas de rede passam por `apiUrl()` em `js/core.js` (um teste garante isso). Vazio = mesma origem. Em produção o build grava o endereço do backend:
```bash
API_URL=https://hospytalk-backend.onrender.com npm run build     # gera dist/
```
O build gera `dist/` com `index.html`, `css/`, `js/`, `img/`, `config.js`, `_redirects` (rotas de tela) e `_headers` (segurança e CSP que libera só a API).

## Publicar no Render (plano gratuito)
1. Publique primeiro o backend e anote o endereço dele.
2. **New → Blueprint** com este repositório (`render.yaml`, Static Site). Informe `API_URL` (endereço do backend, sem barra final).
3. No `render.yaml`, troque o endereço em `connect-src` da CSP pelo do seu backend.
4. No **backend**, defina `CORS_ORIGINS` e `FRONTEND_URL` com o endereço deste frontend (senão o navegador bloqueia as chamadas).

## Estrutura
```
index.html  config.js
css/theme.css            variáveis e componentes (identidade FHDOD)
js/                      core (API) · survey · admin · ouvidoria · reports · questions · manage
                         users · settings · config-extra · tv · router · vendor/qrcode.js
img/                     logo e favicon da FHDOD
scripts/                 dev-server.js · build.js
tests/                   testes do frontend (npm test)
docs/                    guia visual, manual de uso e roteiro de apresentação
```
**Tecnologias:** HTML, CSS e JavaScript puros (sem framework, sem npm, sem CDN); Node.js 18+ apenas para o servidor local, o build e os testes.

## Testes
`npm test` (6 testes, sem precisar do backend): integridade do `index.html`, `config.js`, uso obrigatório de `apiUrl()`, servidor local e build. Os testes de CORS e da API ficam no backend. Documentação técnica da API: `/api-docs` do backend (Swagger).

## Limitações
- Sem o backend no ar (e com CORS configurado) nenhuma tela funciona.
- No Render gratuito o backend "dorme": o primeiro acesso pode levar cerca de 1 minuto e os dados de demonstração são recriados a cada reinício.
- Safari, iPhone e leitores de tela não foram testados.
