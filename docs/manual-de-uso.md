# Manual de uso · HospyTalk 1.5

HospyTalk é um **projeto acadêmico** com a identidade da Fundação Hospitalar Dr. Oswaldo Diesel. Os dados de demonstração são fictícios. Link publicado: `[inserir URL do Render]`.

## Para o paciente ou acompanhante
1. Aponte a câmera do celular para o **QR Code do setor** (ou abra o link `/pesquisa/<setor>`).
2. Toque em **Começar** e responda às perguntas do setor. Use **Voltar** para corrigir e **Pular** nas perguntas opcionais. Cada pergunta tem o formato que o hospital escolheu: **nota de 1 a 10**, **nota de 1 a 5** (carinhas ou números), **sim ou não**, **escolha única** (toque em uma alternativa), **múltipla escolha** (toque em todas as que quiser; as marcadas mostram ✓) ou **resposta escrita**.
3. A última pergunta é sempre a nota geral, de **1 a 10** (obrigatória).
4. Na etapa final, se quiser, escolha o tipo de mensagem (elogio, sugestão, reclamação ou solicitação), o tipo de atendimento e escreva um comentário.
5. **Telefone é opcional**: informe só se quiser retorno da Ouvidoria. Não pedimos nome nem CPF.
6. Marque o aviso de privacidade e toque em **Enviar resposta**.

Em tablets na recepção use o **modo quiosque** (`?modo=quiosque`): após o agradecimento, volta ao início sozinho.

## Entrar na área interna
Abra `/login`. Se a sessão terminar (12 h), o sistema volta ao login com um aviso. O menu lateral pode ser recolhido (botão *Recolher menu*) e, no celular, abre pelo botão de menu.

## Admin Total
- **Dashboard:** indicadores, gráficos e filtros (período, setor, expediente, tipo de atendimento, equipe, classificação).
- **Perguntas → Pergunta geral:** edite o texto, o texto de apoio e os limites (crítico e positivo). Ela é **sempre ativa e obrigatória**, de 1 a 10, e aparece por último em todos os setores. Não pode ser removida, desativada nem tornada opcional.
- **Perguntas → Perguntas por setor:** você administra as perguntas de **qualquer** setor, pela própria tela, sem mexer em código.
  1. Escolha o **setor** na lista (o setor selecionado aparece em destaque). Cada pergunta vale só para esse setor.
  2. Clique em **+ Adicionar pergunta**, escreva o texto (exemplos: "Como foi seu atendimento na enfermagem?", "A equipe explicou adequadamente os procedimentos?", "O tempo de espera foi satisfatório?") e, se quiser, uma orientação para o paciente.
  3. Escolha o **formato da resposta**: nota de 1 a 10, nota de 1 a 5 (carinhas ou números), sim ou não, escolha única, múltipla escolha ou resposta escrita. O formulário mostra só os campos do formato escolhido e uma **prévia para o paciente** ao lado.
  4. Em **escolha única** e **múltipla escolha**, cadastre de 2 a 12 alternativas: **+ Adicionar alternativa**, ▲ ▼ para organizar e ✕ para remover (não podem se repetir).
  5. Marque se a resposta é **obrigatória** ou opcional e se a pergunta está **ativa** na pesquisa.
  6. Na lista, use ▲ ▼ para mudar a ordem, **Editar**, **Desativar/Ativar** e **Excluir/Arquivar**. Sem respostas, a pergunta é **excluída**; com respostas, é **arquivada** (sai da pesquisa, mas o histórico fica preservado) e aparece em *Arquivadas*, de onde pode ser **restaurada**. Antes disso o sistema pede confirmação.
  7. **Ver prévia da pesquisa** mostra o que o paciente vê, na ordem final, com a pergunta geral por último.
  - Regras: o título não se repete no mesmo setor; as perguntas aparecem antes da pergunta geral e só na pesquisa do setor; **depois que uma pergunta recebe respostas, o formato e as alternativas já usadas não mudam** (você pode acrescentar alternativas, editar o texto, a orientação e a obrigatoriedade).
- **Documentação da API:** abra `/api-docs` (link "Voltar ao sistema" leva ao login). Para testar rotas protegidas, faça login em *POST /api/login*, copie o token e use o botão **Authorize**.
- **Setores e QR Codes:** crie setores, edite nome e descrição, veja gestores associados, copie o link, baixe ou **imprima o QR Code**.
- **Usuários:** crie usuários, defina perfil e setores, redefina senhas.
- **Configurações:** expedientes e fuso, profissional responsável (desligado por padrão), tipo de atendimento, termos e auditoria.
- **Ouvidoria e Relatórios:** como abaixo.

## Ouvidoria
O menu mostra só **Ouvidoria**, **Relatórios** e **Meu perfil**.
1. Em *Ouvidoria*, as manifestações pendentes aparecem primeiro, com uma marca vermelha.
2. Use os filtros (período, setor, expediente, tipo, status) e a busca no texto.
3. Clique em **Abrir**: veja os dados, o telefone (se informado) e o histórico.
4. Mude o **status** (Nova → Em análise → Em andamento → Respondida → Concluída) e registre **providência**, **resposta ao paciente** ou **observação interna**.
5. Para **concluir**, é obrigatório registrar a providência ou a justificativa.

## Gestor de Setor
- **Dashboard e relatórios** só dos seus setores.
- **Perguntas:** em *Perguntas do meu setor* você faz o mesmo que o Admin Total descreve acima (**+ Adicionar pergunta**, formatos, alternativas, obrigatória ou opcional, ordem, ativar/desativar, excluir ou arquivar, restaurar e prévia), **somente no seu setor**. Perguntas já respondidas são **arquivadas**, preservando o histórico. A pergunta geral (1 a 10, obrigatória e sempre a última) aparece em somente leitura. Você não vê nem altera perguntas de outros setores.

## Relatórios
Escolha período, setor, expediente, tipo de atendimento e classificação. No topo, a **Identificação do relatório** mostra nome, período, setor, expediente, tipo de atendimento, quem gerou e data/horário. Botões: **Imprimir**, **PDF**, **Excel** e **CSV**; todos trazem a mesma identificação.

**Resultados por pergunta:** abaixo dos indicadores, cada setor mostra o resultado das suas perguntas, conforme o formato: **notas** (1–5 ou 1–10) com média e distribuição; **sim ou não** e **escolhas** com a distribuição por alternativa (na múltipla escolha, o percentual é sobre quem respondeu, pois cada pessoa pode marcar várias); **respostas escritas** listadas como texto, sem virar nota. O mesmo conteúdo vai para o PDF (com a contagem das respostas escritas) e para o Excel (planilhas *Perguntas* e *Respostas em texto*). Perguntas editadas, desativadas ou arquivadas continuam aparecendo com a situação e o texto da época em que foram respondidas, e setores diferentes nunca se misturam. A pergunta geral (1 a 10) alimenta a satisfação e o NPS no topo.

## Painel público (TV)
Abra `/tv-wall` em tela cheia. Mostra somente dados agregados (satisfação, NPS, avaliações, setores e evolução), atualiza sozinho a cada 5 minutos e tem tema claro/escuro (`?tema=escuro`).

## Dúvidas comuns
- *Esqueci a senha:* o Admin Total redefine em **Usuários**.
- *Os dados sumiram no Render:* o disco do plano gratuito é efêmero; os dados de demonstração são recriados a cada reinício.
