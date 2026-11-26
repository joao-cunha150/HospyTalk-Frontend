# Roteiro de apresentação · HospyTalk (7 a 9 minutos)

**Antes de começar:** servidor no ar (`npm start` ou o link do Render), dados de demonstração criados com `SEED_PASSWORD` conhecida, uma janela com `/pesquisa/pronto-atendimento` no celular (ou em modo celular do navegador), outra com `/login` e uma com `/tv-wall`. Se estiver no Render, abra o link 1 minuto antes: o plano gratuito "acorda" devagar.

## 1. O problema (1 min)
"Hospitais recebem opiniões espalhadas: papel, caixinhas, redes sociais. Quase ninguém mede de forma simples **onde** o paciente se sentiu bem ou mal, **em que turno** e **o que foi feito** depois de uma reclamação. Sem dados, a melhoria vira palpite."

## 2. Objetivo do HospyTalk (30 s)
"O HospyTalk é um sistema de experiência e satisfação do paciente para a **Fundação Hospitalar Dr. Oswaldo Diesel**. Ele coleta a opinião por QR Code, mostra indicadores, organiza a Ouvidoria e gera relatórios. É um **projeto acadêmico**: usamos a identidade da Fundação, mas ela não aprovou nem adotou o sistema."

## 3. Como funciona a pesquisa (2 min) · demonstração
- Mostre o **QR Code de um setor** (Setores e QR Codes → *Ver QR Code* → *Imprimir*) e escaneie com o celular.
- Responda com **nota baixa (2)**: perguntas do setor → **pergunta geral de 1 a 10, sempre a última** → etapa final.
- Na etapa final: tipo **Reclamação**, tipo de atendimento, comentário e **telefone opcional** (use um número fictício).
- Destaque: botões grandes, barra de progresso, **sem nome e sem CPF**, telefone só se a pessoa quiser retorno.

## 4. Ouvidoria (1 min 30 s) · demonstração
- Entre como **Ouvidoria** (`ouvidoria@voz.local`): menu só com *Ouvidoria*, *Relatórios* e *Meu perfil*.
- Abra a reclamação que acabou de chegar (a nova aparece primeiro, marcada em vermelho). Mostre o telefone (só a Ouvidoria e o Admin Total veem).
- Tente **Concluída sem providência**: o sistema bloqueia. Registre a **providência**, depois conclua. Mostre o **histórico**.

## 5. Dashboard (1 min 30 s) · demonstração
- Entre como **Admin Total** (`admin@voz.local`). Mostre satisfação, **NPS**, reclamações/elogios/sugestões, evolução, comparação por setor e **por expediente (manhã, tarde, noite)**, evolução do NPS e os setores que precisam de atenção.
- Aplique um filtro (setor + expediente) e mostre os números mudando. "Equipe e expediente são contexto, nunca culpa individual."

## 6. Relatórios (45 s) · demonstração
- Role até **Resultados por pergunta**: notas aparecem com média e distribuição, escolhas com distribuição por alternativa e respostas escritas como texto (sem virar nota). Só aparecem perguntas que já receberam respostas; para a demonstração, responda antes uma pesquisa do setor com a pergunta nova.
- Em *Relatórios*, gere o **PDF** e o **Excel**. Mostre a identificação: nome, período, setor, expediente, **quem gerou e quando**. Mostre também o CSV.

## 7. Perfis de acesso (45 s)
- **Admin Total:** vê tudo, edita a **pergunta geral** (sempre obrigatória, de 1 a 10 e última) e administra as **perguntas específicas de qualquer setor**. Demonstração, em *Perguntas → Perguntas por setor*:
  1. Escolha um setor (ex.: Pronto Atendimento) e clique em **+ Adicionar pergunta**.
  2. Escreva "O tempo de espera foi satisfatório?" e mude o **formato** para *Escolha única*: aparece o editor de alternativas (ex.: Muito rápido, Adequado, Demorado) e a **prévia para o paciente** ao lado. Mostre que, trocando para *Sim ou não*, *Nota de 1 a 10* ou *Resposta escrita*, o formulário só mostra os campos daquele formato.
  3. Marque como **obrigatória** e salve. Use ▲ ▼ para mudar a ordem, **Desativar** e **Ativar**, e **Ver prévia da pesquisa** para mostrar a ordem final: a pergunta nova aparece **só nesse setor** e a **pergunta geral continua por último**.
  4. Mostre a regra do histórico: perguntas já respondidas **não são apagadas, são arquivadas** (e podem ser restauradas).
- **Gestor de Setor:** vê só o próprio setor e administra só as perguntas dele, com os mesmos formatos (entre como `setor@voz.local`); a pergunta geral fica só para leitura e outros setores dão erro 403.
- **Documentação da API:** abra `/api-docs` (Swagger) e mostre as categorias e o botão **Authorize**.
- **Ouvidoria:** só manifestações e relatórios.
- "As permissões são conferidas no **servidor**: mesmo alterando o endereço, o gestor recebe erro 403."

## 8. Painel público (30 s) · demonstração
- Abra `/tv-wall`. "Só dados agregados: nada de nomes, telefones ou mensagens." Alterne o tema escuro.

## 9. Benefícios para a gestão (30 s)
Decisão com dados reais; tratamento rastreável das reclamações; comparação entre setores e turnos; relatórios prontos para reuniões; privacidade desde o desenho.

## 10. Tecnologias (30 s)
Node.js **puro**, HTML, CSS e JavaScript. **Sem frameworks, sem dependências e sem banco externo**: dados em arquivo JSON, gráficos em SVG, QR Code, PDF e Excel gerados pelo próprio sistema. Publicado no Render (plano gratuito).

## Perguntas que podem aparecer
- **"Os dados ficam salvos no Render?"** No plano gratuito o disco é efêmero: ao reiniciar, os dados de demonstração são recriados. Para uso real seria preciso disco persistente ou banco de dados.
- **"É conforme a LGPD?"** Aplicamos boas práticas (sem nome/CPF, telefone opcional e restrito, TV agregada), mas conformidade completa exige avaliação jurídica.
- **"O hospital usa isso?"** Não. É um trabalho acadêmico.
- **"Como o NPS é calculado?"** Da nota geral de 1 a 10: 9–10 promotores, 7–8 neutros, 1–6 detratores.

## Plano B
Se a internet cair, use `npm start` no notebook (`http://localhost:3000`) com `SEED_PASSWORD` definida.
