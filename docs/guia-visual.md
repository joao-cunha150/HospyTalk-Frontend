# Guia visual · HospyTalk (identidade FHDOD)

Produto de saúde, confiável e sóbrio. **Vermelho institucional** como cor de destaque, **branco** como base, **cinza claro** para fundos e divisões e **grafite** para texto. Referência: <https://fhdod.com.br/>. A **logo oficial da FHDOD** (`frontend/img/fhdod-logo.png`, 450 × 150) é usada **sem recolorir, distorcer ou mudar a proporção**; sobre fundo vermelho ela vai dentro de um cartão branco. A marca do sistema é **HOSPYTALK · Sistema de Experiência e Satisfação do Paciente**, sempre com o aviso de **projeto acadêmico** (sem adoção oficial pela Fundação).

| Variável | Valor | Uso |
|---|---|---|
| `--red` | `#A51F2B` | Ações principais, destaques, linhas de gráfico (contraste 7,4:1 sobre branco) |
| `--red-dk` | `#7F1620` | Texto de destaque, hover |
| `--red-lt` | `#FBEDEE` | Item de menu ativo, seleção |
| `--graphite` / `--ink` | `#263238` | Texto e contraste |
| `--gray` / `--bg` | `#F4F5F7` | Fundo das telas |
| `--gray-2` | `#E9ECEF` | Trilhas de barras, selos neutros |
| `--line` | `#DDE1E6` | Bordas |
| `--muted` | `#5B6870` | Texto secundário (AA sobre branco e cinza) |
| `--ok` `--warn` `--bad` `--info` | `#1B7A3A` `#9A5B00` `#B42318` `#35566E` | **Somente** significado de indicadores e status |

Também há variáveis de espaçamento (`--sp-1…5`), raio (`--r`), sombra (`--sh`) e foco (`--focus`).

- **Tipografia:** pilha do sistema (Segoe UI, Inter, Roboto); nada depende da internet (a CSP bloqueia fontes e CDNs).
- **Ícones:** SVG inline em traço único (`adIcons` em `js/admin.js`).
- **Cores com significado:** nunca só a cor. Status têm ponto e **texto** ("Concluída", "Nova"); gráficos têm valores e legendas em texto.
- **Pesquisa do paciente:** texto base de 20 px, botões de no mínimo 64 px, carinhas com legenda; no celular as carinhas viram lista vertical de botões grandes.
- **Acessibilidade:** foco visível em grafite (anel duplo), rótulos em todos os campos, `aria-live` na área principal e nos erros, `<dialog>` nativo, "pular para o conteúdo", `prefers-reduced-motion`, alvos de toque de pelo menos 40 px na área interna.
- **Responsivo:** o menu lateral vira gaveta abaixo de 900 px (e pode ser recolhido no desktop); tabelas rolam dentro do próprio cartão.
- **Impressão:** relatórios e a folha do QR Code têm CSS próprio (`@media print`).
- **Evitar:** gradientes, sombras fortes, animações decorativas, cores fora da paleta e ícones de estilos diferentes.
