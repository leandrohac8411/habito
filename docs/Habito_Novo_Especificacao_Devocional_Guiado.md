# HÁBITO NOVO — Devocional guiado, primeiro acesso e jornada espiritual

**Complemento ao Documento Mestre de Produto**  
**Versão:** 1.0 · 26/12/2026  
**Destinatário:** Codex / LLM responsável pela implementação  
**Escopo:** experiência de primeiro devocional, modo guiado, modo leitura livre, diário e integração com o módulo devocional. Este documento especifica comportamento esperado; não representa funcionalidade já implementada.

> A pessoa não deveria precisar aprender a fazer um devocional para utilizar o Hábito Novo. O próprio Hábito Novo deveria ajudá-la a aprender.

---

## 1. Contexto, propósito e decisão de produto

O Hábito Novo nasceu para permitir a leitura da Bíblia inteira através de um feed sequencial. A Bíblia convencional permite estudar as Escrituras; Explorar reúne conteúdos complementares, incluindo devocionais; Salvos e Perfil permitem acompanhar a vida de leitura.

O público não será composto apenas de cristãos que leem a Bíblia diariamente. Inclui pessoas que querem começar, estão retomando a caminhada com Deus ou nunca fizeram um devocional. Elas podem não saber o que ler, como refletir, como orar ou o que escrever em um diário espiritual.

Exemplo de perfil prioritário: um adulto interessado em conhecer a Bíblia, que nunca estabeleceu uma rotina devocional e tem pouco conhecimento sobre práticas de oração e estudo. A necessidade é uma orientação clara e acolhedora, sem pressupor familiaridade com jargões religiosos.

### Decisão

Criar **dois modos de apresentação do mesmo devocional**:

- **Modo guiado:** apresenta seções de forma progressiva e ensina como realizar aquele momento, sem reduzir a profundidade do conteúdo.
- **Modo leitura:** apresenta o devocional integral em uma página contínua, para quem prefere ler em seu próprio ritmo.

Não criar versões simplificadas e superficiais para iniciantes. Os dois modos utilizam o mesmo texto editorial de aproximadamente 600 a 900 palavras, as mesmas passagens, a mesma oração e as mesmas perguntas. Apenas a forma de apresentação muda.

Não exigir curso, cadastro, desafio de dias consecutivos ou conhecimento prévio para acessar o conteúdo. O usuário deve poder iniciar o dia 001 de imediato, guiado pelo aplicativo.

### Relação com o produto existente

- O **Feed** continua lendo as Escrituras em sequência de Gênesis a Apocalipse, sem devocionais intercalados.
- O devocional é **temático**, não sequencial por livros bíblicos. A jornada pessoal de 365 dias pode começar em qualquer data.
- A experiência devocional permanece principalmente em **Explorar**. Não acrescentar uma sexta aba ao menu principal nesta fase.
- A opção "Bíblia" permanece como leitor convencional, com tema claro por padrão, tradução, notas, cores e seleção de passagens.
- O diário espiritual e o progresso devocional não devem ser confundidos com notas sobre versículos nem com o progresso da Bíblia inteira.
- Preservar a marca oficial, a identidade editorial, as imagens e o menu glass já existentes. Não recriar o aplicativo.

Este complemento prevalece sobre instruções anteriores caso exista conflito específico quanto à apresentação guiada. As demais decisões do Documento Mestre continuam válidas.

---

## 2. Princípios inegociáveis da experiência

1. **Acolhimento:** não pressupor que o usuário sabe orar, interpretar um versículo ou manter uma rotina.
2. **Cristo e as Escrituras no centro:** a reflexão nasce do texto bíblico e conduz a conhecer Deus e viver de forma coerente com a Palavra. Não usar versículos como pretexto para autoajuda.
3. **Liberdade:** permitir pular perguntas, encerrar quando desejar, retomar, alternar modos e ler novamente.
4. **Sem pressão:** não impor tempo mínimo, cronômetro, streak obrigatório, ranking ou recompensa por quantidade de orações.
5. **Privacidade:** uma reflexão pessoal ou oração escrita é privada por padrão. Não publicá-la, compartilhá-la, analisar seu conteúdo ou exibi-la em notificações.
6. **Acessibilidade:** interface leve, legível, confortável em celular e com opções de tamanho, contraste e movimento reduzido.
7. **Continuidade:** cada etapa, posição de leitura e rascunho deve ser recuperável quando a pessoa retorna, dentro das condições reais de persistência e cache.
8. **Verdade:** não alegar que uma oração foi atendida, que Deus respondeu através do aplicativo ou que determinada ação garante um resultado.
9. **Sem IA obrigatória em tempo real:** o conteúdo e as orientações de navegação são preparados e revisados editorialmente; nenhum token é necessário para abrir um devocional.

---

## 3. Pontos de entrada

### 3.1 Aba Explorar

Manter o cabeçalho, pesquisa e conteúdos já existentes. Inserir o módulo devocional no lugar previsto pelo Documento Mestre:

- Card do devocional atual com título, referência, fotografia, estimativa total de duração e ação contextual.
- Atalho "Minha jornada devocional", com histórico separado da leitura bíblica.
- Séries temáticas e devocionais salvos.
- Link discreto "Como fazer um devocional", sempre acessível, inclusive para quem já fez a introdução.

Estados do card:

| Situação | Texto e ação |
|---|---|
| Nunca iniciou | **Começar meu primeiro devocional** |
| Iniciado e não concluído | **Continuar devocional** |
| Concluído e próximo publicado | **Próximo devocional** |
| Concluído e relido pelo histórico | **Ler novamente** |
| Todos os conteúdos publicados concluídos | **Você concluiu os devocionais disponíveis**; oferecer histórico e séries publicadas |
| Carregando | Esqueleto discreto, sem mostrar dados fictícios |
| Offline, conteúdo disponível | Continuar normalmente, indicar sincronização pendente quando houver |
| Offline, conteúdo não disponível | Avisar e oferecer acesso ao conteúdo já baixado; não simular o texto |

A decisão sobre qual devocional está disponível depende do catálogo publicado. Não indicar que os 365 dias existem integralmente se apenas os cinco ou trinta primeiros estiverem aprovados.

### 3.2 Outros pontos

- Salvos: devocionais favoritos.
- Perfil: minha jornada, diário e configurações do modo.
- Pesquisa: resultados devocionais editoriais separados das passagens bíblicas.
- Links de séries apontam para um ID de conteúdo estável.

Não exibir introdução de iniciante ao simplesmente abrir o Feed, a Bíblia ou uma pesquisa que não seja devocional.

---

## 4. Fluxo de primeiro acesso

### 4.1 Quando exibir

Apresentar o acolhimento na primeira abertura intencional de um devocional, independentemente de cadastro. Não fazer o onboarding global ficar mais longo.

Mostrar uma única vez por perfil (visitante local ou conta autenticada). Se a pessoa sair antes de escolher, não registrar uma escolha inexistente; poderá reencontrar a introdução ao retornar. Uma vez escolhida a experiência ou selecionado o modo de pular, não exibir automaticamente de novo. O tutorial permanece disponível sob demanda.

### 4.2 Tela 1 — acolhimento e escolha

**Título:** Seu primeiro momento com Deus.

**Texto:**  
Você não precisa conhecer toda a Bíblia, saber fazer uma oração ou ter uma rotina espiritual perfeita. Vamos caminhar juntos, um dia de cada vez.

**Ações:**

1. **Nunca fiz um devocional** (primária)
2. **Já tenho esse hábito** (secundária)
3. **Agora não** ou botão de voltar (retornar ao ponto de origem sem alterar dados; disponibilizar também "Ir direto à leitura" se a pessoa quiser pular a orientação).

A escolha é uma preferência de interface, não um questionário de espiritualidade e não uma classificação de fé. A pessoa pode mudar de ideia.

Comportamentos:

- Nunca fiz → escolher o modo guiado e apresentar Tela 2.
- Já tenho esse hábito → selecionar modo leitura e abrir o devocional solicitado.
- Ir direto à leitura → escolher modo leitura, sem inferir experiência prévia.
- Voltar/agora não → retornar sem marcar como concluído o acolhimento; nenhuma leitura iniciada automaticamente.

O botão de modo pode ser acionado também por leitor experiente que prefira ser guiado.

### 4.3 Tela 2 — o que é um devocional

**Título:** O que é um devocional?

**Texto:**  
Um devocional é um momento que você separa para conhecer melhor a Deus através da leitura da Bíblia, da reflexão e da oração.

Não existe uma quantidade obrigatória de minutos, nem você precisa encontrar as palavras perfeitas.

| Momento | Orientação |
|---|---|
| Leia | Conheça a passagem bíblica e procure entender o que ela diz. |
| Reflita | Pense no que aprendeu sobre Deus e em como isso se relaciona com sua vida. |
| Ore | Converse sinceramente com Deus, usando suas próprias palavras. |
| Anote, se desejar | Registre o que aprendeu ou aquilo que gostaria de lembrar. |

**Botão principal:** Começar meu primeiro devocional.

**Ação secundária:** Ir para leitura livre.

A tela deve ter leitura rápida, uma composição simples e ícones de apoio pequenos. Não obrigar a avançar por quatro slides ou responder perguntas sobre conhecimento religioso.

### 4.4 Fluxo geral

```mermaid
flowchart TD
  A[Explorar ou abrir devocional] --> B{Primeiro acesso?}
  B -- Sim --> C[Acolhimento]
  C --> D[Nunca fiz]
  C --> E[Já tenho o hábito ou ir direto]
  C --> Z[Voltar]
  D --> F[Orientação breve]
  F --> G[Modo guiado]
  F --> H[Modo leitura]
  E --> H
  B -- Não --> I[Restaurar modo e posição]
  I --> G
  I --> H
  G <--> H
  G --> J[Continuar ou concluir explicitamente]
  H --> J
  J --> K[Feedback de conclusão]
  K --> L[Voltar para Explorar]
```

Ao entrar por uma série ou por link de conteúdo específico, respeitar o devocional solicitado. Não trocar à força para o dia 001 da jornada anual. Se ainda não tiver jornada iniciada, explicar no card correspondente, não confundir uma série com os 365 dias.

---

## 5. Modo guiado — especificação detalhada

### 5.1 Estrutura permanente do leitor

O devocional é uma tela de leitura dedicada. No celular, utilizar a largura de tela, respiro moderado e hierarquia editorial; no desktop limitar a largura do texto.

Cabeçalho:

- Botão voltar.
- Título discreto "Seu devocional" ou referência ao título do conteúdo.
- Ação salvar/favoritar, conforme espaço.
- Botão ou menu de acessibilidade para alternar "Modo guiado" / "Modo leitura", ajustar aparência e tamanho.
- Opção sair/fechar claramente acessível; não colocar dois controles redundantes com mesma função.
- Barra segmentada de cinco etapas no modo guiado, com legenda simples para a etapa atual. É orientação de navegação, **não percentual de experiência espiritual**.
- Sem exibir cronômetro, contagem regressiva ou tempo gasto.

Rodapé:

- **Voltar** (quando houver etapa anterior).
- **Continuar** com rótulo contextual da próxima etapa.
- Na última etapa: **Concluir devocional**.
- Se a área de ações for fixa, reservar espaço suficiente para não cobrir texto e respeitar a área segura inferior. Quando teclado estiver aberto, garantir editor e ações acessíveis.

O menu glass principal pode ser ocultado durante o leitor dedicado, com caminho de volta ao ponto de origem. Ao retornar, restaurar o menu e o estado anterior.

### 5.2 Cinco etapas estáveis

Os IDs técnicos não dependem da posição numérica nem do título apresentado. Isso permite preservar retomada após atualização.

| Etapa | ID | Conteúdo | Ação principal |
|---:|---|---|---|
| 1 | reading | Leitura bíblica | Entender o contexto |
| 2 | understanding | Contexto bíblico + Entenda o texto | Continuar para reflexão |
| 3 | reflection | Reflexão + aplicação prática + perguntas | Continuar para oração |
| 4 | prayer | Orientação breve + oração sugerida | Continuar para meu momento |
| 5 | journal | Diário opcional + estudo complementar + fechamento | Concluir devocional |

As etapas possuem conteúdo de tamanhos diferentes. Não comprimir a reflexão para caber em um único viewport; permitir rolagem normal dentro de cada etapa. A barra indica etapa atual, não obrigação de ler tudo nem bloqueio para concluir.

### 5.3 Etapa 1 — Leitura bíblica

**Título da orientação:** Antes de começar, leia com calma.

**Microtexto:**  
Leia a passagem e observe o que o texto revela sobre Deus. Não precisa compreender tudo de imediato. Você pode voltar aos versículos quantas vezes desejar.

Elementos:

- Foto de abertura (somente se houver asset válido).
- Título do devocional, passagem e estimativa total de duração (por exemplo, 8–15 min; opcional em telas muito pequenas).
- Texto bíblico integral da passagem na **tradução ativa** do aplicativo.
- Nome/código da tradução e créditos conforme licença.
- Seletor de tradução quando compatível com o leitor existente. Ao alterar, sincronizar com a preferência existente ou mostrar que a mudança afeta somente esta leitura, conforme comportamento do app.
- "Abrir na Bíblia" para ampliar contexto, ler capítulo ou passagem. Ao retornar, restaurar o devocional/etapa, sem marcar conclusão automática.
- Caso o trecho não esteja disponível naquela edição, informar, oferecer outra edição licenciada e preservar o progresso. Nunca inventar versículos ou misturar traduções sem informar.
- A orientação é opcional; a passagem é o conteúdo central.

**Ação:** Entender o contexto.

### 5.4 Etapa 2 — Entenda o contexto

**Título:** Conheça o contexto da passagem.

**Microtexto:**  
Entender quem fala, para quem e em que situação ajuda a compreender melhor a mensagem.

Apresentar os parágrafos publicados do campo `context`, com hierarquia e espaçamento de leitura.

Quando houver `understandText`, apresentar como seção **Entenda o texto**, possivelmente expansível:

- Termo ou expressão da passagem.
- Tradução ou explicação.
- Se necessário, idioma original, transliteração e contexto.
- Explicação editorial verificada; não inventar significados de hebraico/grego, datas, autoria histórica ou certezas interpretativas.
- Se o conteúdo não possuir essa seção, não criar automaticamente a partir de IA ou mostrar um componente vazio.

O usuário não precisa expandir todos os itens para continuar. Evitar transformar essa etapa em uma aula excessivamente técnica.

**Ação:** Continuar para reflexão.

### 5.5 Etapa 3 — Reflexão e aplicação

**Título:** Reflita sobre a Palavra.

**Microtexto:**  
O que você acabou de ler revela sobre Deus? O que esse ensinamento pode mudar na forma como você vive?

Exibir integralmente os parágrafos de `reflection` e `application`. É o núcleo mais longo do devocional. A reflexão deve nascer do texto bíblico, não de uma mensagem motivacional arbitrária.

Sequência visual:

1. Reflexão autoral.
2. Aplicação prática para hoje.
3. Perguntas para refletir.
4. Opcional: campo de anotação breve, vinculado ao mesmo rascunho do diário.

Para as perguntas, evitar aparência de prova escolar, formulário obrigatório ou checklist de virtudes. Elas funcionam como convites à reflexão. Não avaliar resposta, atribuir nota ou declarar que uma resposta é correta em termos de fé. Um campo opcional pode receber uma reflexão livre; não exigir responder individualmente a todas as questões.

**Exemplo para o Dia 001 — Venha como você está:**

> Você acabou de ler sobre o convite de Jesus aos cansados.  
> O que você tem tentado carregar sozinho?

Microtexto: "Não precisa responder imediatamente. Pense na sua vida, nas suas preocupações e naquilo que gostaria de conversar com Deus."

Placeholder: "Se desejar, escreva sua reflexão aqui…"

Se disponibilizar o campo nessa etapa, reutilizar o mesmo rascunho mostrado ao final, sem criar dois registros automáticos ou apagar o texto digitado.

**Ação:** Continuar para oração.

### 5.6 Etapa 4 — Oração

**Título:** Converse com Deus.

**Microtexto de ajuda:**  
Não sabe como começar? Fale com Deus sobre aquilo que acabou de ler. Você pode agradecer, reconhecer seus erros, apresentar suas preocupações, pedir sabedoria ou simplesmente conversar com ele com sinceridade.

Apresentar a oração original do devocional como **Oração sugerida**, com texto integral. A pessoa pode lê-la, utilizá-la como inspiração ou orar com suas próprias palavras.

Ações opcionais e discretas:

- **Prefiro orar com minhas próprias palavras** — permite ocultar/recolher a oração sugerida sem apagar conteúdo.
- **Ver oração sugerida** — reabre se estiver recolhida.
- **Escrever uma oração pessoal** — abre campo privado opcional associado ao diário, tipo "prayer". Não exigir que a oração seja registrada.

Não reproduzir áudio automaticamente. Não adicionar IA que responda como se fosse Deus, interprete orações ou confirme respostas divinas. Não usar contagem regressiva; a pessoa pode permanecer o tempo que quiser. Não pedir marcação "orei" como requisito para concluir.

**Ação:** Continuar para meu momento.

### 5.7 Etapa 5 — Meu momento / diário e fechamento

**Título:** O que você leva deste momento?

**Microtexto:**  
Se quiser, registre aquilo que aprendeu, uma oração, uma decisão ou uma pergunta que gostaria de lembrar. Você também pode concluir sem escrever.

Mostrar:

- Pergunta do campo `journalPrompt`, quando publicada.
- Editor de reflexão pessoal ou rascunho já iniciado na etapa anterior.
- Indicação de que a anotação é privada.
- Ação **Salvar reflexão**, independente da conclusão (ou salvamento automático com estado explícito e mecanismo confiável, conforme implementação existente).
- **Continue estudando**: referências complementares clicáveis com retorno à mesma etapa.
- Botão **Concluir devocional** sempre utilizável, inclusive com campo vazio.
- Após salvar o texto, mostrar feedback real de persistência local ou sincronização pendente, nunca simular salvamento remoto.

Concluir com um rascunho não vazio: persistir o rascunho local primeiro, preservar seu conteúdo e oferecer salvar como entrada definitiva. Preferencialmente concluir e salvar a reflexão com consentimento claro, sem apagar rascunho nem exigir ação extra. Se a persistência falhar, comunicar o erro e oferecer retry/cópia; manter o texto digitado.

Não gravar uma entrada vazia ao avançar, voltar ou concluir.

### 5.8 Feedback de conclusão

Tela ou sheet breve, sem confete excessivo:

**Título:** Você concluiu seu devocional.

**Texto:**  
Que a Palavra que você leu hoje acompanhe sua caminhada.

Exibir, somente se útil:

- Título concluído.
- Ação **Voltar para Explorar**.
- Ação secundária **Revisitar minha reflexão** (se existir uma entrada/rascunho).
- Ação opcional **Ler novamente**.

Não iniciar automaticamente outro devocional, não incentivar maratona, não pressionar a pessoa a voltar amanhã e não exibir “Você passou X minutos com Deus”. O usuário pode selecionar o próximo conteúdo quando desejar.

---

## 6. Modo leitura livre

### Composição da tela

Uma página única com o mesmo conteúdo:

1. Foto e título; referência e estimativa total.
2. Leitura bíblica.
3. Contexto bíblico.
4. Entenda o texto, se presente.
5. Reflexão.
6. Aplicação prática.
7. Perguntas.
8. Oração sugerida.
9. Referências complementares.
10. Diário privado opcional.
11. Concluir devocional.

Sem as orientações introdutórias de cada etapa por padrão. Pode existir um link discreto "Como aproveitar esta leitura", mas não interromper com pop-ups.

Permitir que o usuário abra a Bíblia, mude tradução, salve, ajuste a aparência e conclua ao final. Todos os recursos fundamentais são os mesmos nos dois modos.

O texto editorial, as citações, o conteúdo do diário e o progresso são compartilhados entre os modos. Nenhum modo pode reescrever, encurtar ou substituir automaticamente a reflexão por outra.

---

## 7. Alternar modos e comportamento de retorno

### 7.1 Regra geral

O modo é preferência, não um tipo de conteúdo ou nível espiritual.

- Padrão para iniciante: guided.
- Padrão para quem prefere leitura direta: free.
- A pessoa pode mudar no próprio leitor, nos ajustes ou ao revisitar a orientação.
- A troca de modo deve preservar rascunhos, tradução, favoritos, status, versão lida e a seção aproximada atual.
- O modo escolhido pode ser salvo como preferência global para próximos devocionais. A alteração deliberada de modo pode ser feita localmente em um item, com opção explícita de definir como padrão se a arquitetura permitir. Para o MVP, uma preferência persistente por perfil é suficiente; não criar múltiplos ajustes concorrentes.

### 7.2 Mapeamento de posições

| Modo guiado | Âncora em modo livre |
|---|---|
| reading | passage |
| understanding | context / understand-text |
| reflection | reflection / application / questions |
| prayer | prayer |
| journal | journal / related-passages |

Ao alternar, localizar a âncora correspondente. Quando não for possível preservar scroll exato por diferenças de layout, posicionar no início da seção equivalente. Não reiniciar tudo no topo por padrão.

Ao voltar do leitor bíblico, da tela de referências, do diário ou de uma série, restaurar a seção e o rascunho. Quando o usuário fechar/reabrir o aplicativo, recuperar a preferência e a última posição válida do devocional ativo.

Ao reler um devocional concluído, pode iniciar no começo se essa ação for explícita. A releitura não apaga o progresso anterior.

### 7.3 Modelo de navegação

Reutilizar roteamento existente. Estados lógicos propostos, não URLs obrigatórias:

```
devotional-entry
devotional-onboarding-welcome
devotional-onboarding-explanation
devotional-reader-guided
devotional-reader-free
devotional-complete
devotional-history
devotional-journal
```

Usar histórico/back de forma previsível. Voltar de uma etapa para a anterior nunca apaga rascunho. Sair do devocional preserva leitura; se houver falha de armazenamento, avisar antes de descartar texto.

---

## 8. Progresso da jornada e regras do diário

### Progresso

- Jornada anual pessoal de 365 devocionais, IDs 001 a 365. Não segue a ordem dos livros da Bíblia.
- Iniciar automaticamente a jornada somente quando o usuário escolher o primeiro dia da jornada (não ao abrir aleatoriamente uma série).
- O card aponta para o primeiro item publicado não concluído da sequência. Se faltar um dia, retomar normalmente.
- Permitir leitura de mais de um no mesmo dia e releitura de anteriores.
- O botão de concluir é uma ação explícita e idempotente, não depende de texto digitado, rolagem até o fim, tempo mínimo, todas as etapas visitadas ou oração marcada.
- Reabrir/relê-lo não muda a conclusão. Permitir eventual marcação manual de não concluído apenas se prevista na UI e confirmada; neste MVP, não é requisito. Nunca apagar diário por desmarcar progresso.
- Progresso não é nota de espiritualidade; interface deve usar linguagem como "1 de 365 devocionais concluídos".
- Indicador de 5 etapas serve apenas para navegação atual e não altera o percentual de conclusão anual.
- Não marcar versículos da Bíblia como lidos em segundo plano. Se existir botão de marcar leitura da passagem, deve ser ação distinta e explícita.

### Diário

- Anotação e oração escrita não são obrigatórias.
- Rascunhos têm ID estável por perfil, devocional e tipo, ou mecanismo equivalente. Uma entrada nova por ação deliberada, não por troca de etapa.
- Preservar o rascunho iniciado na etapa 3 quando chegar à etapa 5.
- Permitir que reflexão e oração sejam registros diferentes, sem sobrescrever um ao salvar o outro.
- Após salvar entrada definitiva, permitir editar, abrir histórico, excluir com confirmação e exportar. Novas reflexões independentes em releituras devem ter IDs próprios.
- Não enviar conteúdo do diário e orações para LLM, relatórios de análise, logs de erros ou serviços externos. Não compartilhar por padrão.
- O conteúdo deve continuar disponível localmente quando não houver conexão, dentro dos limites reais do armazenamento. O navegador pode limpar cache; oferecer exportação.

---

## 9. Arquitetura, dados e Firebase

### 9.1 Partir da base existente

Antes da implementação, inspecionar o repositório real e os arquivos entregues anteriormente. Na base conhecida, há um PWA com Firebase Hosting, Firebase Authentication, Firestore e corpus bíblico estático. O módulo editorial foi especificado com arquivos JSON versionados, e os cinco primeiros rascunhos foram entregues separadamente.

Não criar outro projeto Firebase, fazer migração destrutiva ou substituir a arquitetura sem motivo. Reutilizar os mecanismos de conta, preferências locais, navegação e sincronização. Ajustar as sugestões abaixo ao código real.

### 9.2 Conteúdo compartilhado

Os modos reutilizam o mesmo objeto editorial, com campos:

```json
{
  "id": "hn-001",
  "journeyId": "hn-365-v1",
  "dayNumber": 1,
  "title": "Venha como você está",
  "image": "/assets/lake-dawn.jpg",
  "mainPassage": [
    {"book":"MAT","chapter":11,"verseStart":28,"verseEnd":30}
  ],
  "context": ["Parágrafos editoriais"],
  "understandText": [{"term":"Vinde a mim","explanation":"Observação textual"}],
  "reflection": ["Parágrafos editoriais"],
  "application": ["Parágrafos editoriais"],
  "questions": ["Pergunta de reflexão"],
  "prayer": ["Oração original"],
  "relatedPassages": [
    {"book":"JHN","chapter":6,"verseStart":35,"verseEnd":40}
  ],
  "journalPrompt": "O que quero entregar a Jesus ao começar esta jornada?",
  "estimatedMinutes": 10,
  "estimatedDurationRangeMinutes": [8,15],
  "contentVersion": 1,
  "editorialStatus": "draft",
  "publishedAt": null
}
```

Exemplo ilustrativo; contém campos resumidos e não é conteúdo publicável. Importar os textos completos dos arquivos editoriais entregues, mantendo seus IDs. Resolver passagens pelo corpus da Bíblia na tradução ativa. `understandText` e `journalPrompt` são opcionais e devem ter renderização condicional.

Os microtextos de onboarding e instruções dos modos são um conjunto pequeno e estático de strings de interface, separado do JSON de cada devocional. Não gerar uma instrução nova por usuário ou por acesso.

Catálogo público somente com itens publicados e aprovados. Rascunhos permanecem fora dos arquivos públicos, salvo ambiente de desenvolvimento explicitamente identificado e isolado. No modo visitante, abrir conteúdo público diretamente do Hosting; armazenar em cache conforme política do app.

### 9.3 Preferência de experiência (exemplo)

```json
{
  "schemaVersion": 1,
  "devotional": {
    "onboardingStatus": "completed",
    "experience": "beginner",
    "preferredMode": "guided",
    "showGuidance": true,
    "updatedAt": "SERVER_TIMESTAMP"
  }
}
```

Valores propostos:

- `onboardingStatus`: not_started | completed | skipped.
- `experience`: beginner | experienced | unspecified; nunca inferir grau de fé.
- `preferredMode`: guided | free.
- `showGuidance`: boolean; permite esconder microtextos sem trocar modo.
- `updatedAt`: timestamp real do mecanismo de persistência, não a string ilustrativa.

A escolha entre iniciante e experiente não precisa ser coletada remotamente se o projeto só necessita da preferência de modo. Minimizar a informação persistida.

### 9.4 Estado pessoal do devocional (exemplo)

```json
{
  "devotionalId": "hn-001",
  "status": "in_progress",
  "lastMode": "guided",
  "lastStepId": "reflection",
  "lastAnchor": "application",
  "saved": false,
  "contentVersionRead": 1,
  "lastOpenedAt": "SERVER_TIMESTAMP",
  "completedAt": null,
  "updatedAt": "SERVER_TIMESTAMP"
}
```

Persistir checkpoints de navegação relevantes (mudança de etapa ou seção, saída, conclusão), não uma escrita de Firestore para cada pixel de scroll ou toque. Usar armazenamento local imediato e sincronização debounced ou fila do app. Não depender integralmente de eventos de fechamento do navegador.

O estado de rascunho é separado do progresso e da preferência. O modelo acima não deve guardar texto pessoal diretamente num documento de progresso.

### 9.5 Possíveis caminhos Firestore

O Documento Mestre define a separação de dados por UID. Se o projeto real utilizar a estrutura `users/{uid}/sync`, estender o contrato com validação e migração aditiva. Uma alternativa equivalente são subcoleções:

```
users/{uid}/devotionalPreferences/current
users/{uid}/devotionalProgress/{devotionalId}
users/{uid}/devotionalJourneys/{journeyId}
users/{uid}/journal/{entryId}
```

Não adicionar simultaneamente duas fontes de verdade. Utilizar os mesmos mecanismos de UID, fila de alterações e importação explícita do visitante. Não reescrever notas bíblicas, perfis nem progresso existente.

### 9.6 Visitante, conta e sincronização

- Funcionar sem login. Persistir localmente por perfil visitante.
- Login Google/e-mail utiliza a autenticação já preparada no aplicativo, não uma conta separada para devocionais.
- Ao entrar, carregar preferências da conta. Se não houver preferência remota e o usuário optar por importar visitante, importar apenas com consentimento explícito. Preservar dados de ambos, sem duplicar conclusão ou diário.
- Dados e filas isolados entre visitante e cada UID. No logout, trocar para o estado visitante e remover conteúdo privado do usuário anterior da interface. Garantir que tarefas pendentes não sejam enviadas à conta errada.
- Sincronizar preferências, conclusão e entradas privadas conforme contrato real. Conflitos de posição podem usar a última atualização; conclusão existente não deve ser revertida silenciosamente; textos pessoais concorrentes devem receber mecanismo que evite perda.
- Estado de interface informa "Salvo neste aparelho", "Sincronização pendente" ou "Sincronizado" quando de fato confirmado.
- Regras de Firestore: acesso somente ao próprio UID e validação de formato, enums, IDs, limites e timestamps. Negar por padrão. Cliente não pode publicar conteúdo editorial.
- Validar em emulador/projeto de teste antes de produção. Não declarar sincronização implementada/testada se não houver ambiente real.

---

## 10. Direção visual, animações e acessibilidade

### 10.1 Identidade

- Premium, humana e contemplativa, com linguagem editorial e fotográfica já aprovada.
- Paleta Hábito Novo, tema claro e creme como padrão, azul-marinho, laranja de acento, contraste suficiente.
- Reutilizar logo oficial, fontes e fotografias já existentes, incluindo pacote de 15 paisagens quando instalado.
- No onboarding, fotografia opcional em faixa superior, título claro e duas ações de escolha; sem excesso de cards, slogans, bordas e textos redundantes.
- No leitor, fotografia no começo (não repetir em cada etapa), texto confortável, margem e respiro. Em etapas posteriores, manter leitura limpa.
- Glass no menu ou barra de ação quando ajudar na navegação. Não usar blur excessivo sobre o texto bíblico.
- Não tentar imitar exatamente outra interface proprietária. Preservar identidade própria.

### 10.2 Mobile

- Projetar pensando primeiro em celular e uso com uma mão; não apenas reduzir o desktop.
- Testar pelo menos 360×800, 390×844 e um desktop de largura acima de 1280.
- Utilizar safe areas para cabeçalho e ações inferiores; considerar teclado virtual, scroll, mudança de orientação e textos longos.
- Ações principais com alvo de toque confortável (idealmente 44–48 px ou mais), contraste e foco visível.
- Evitar rolagens aninhadas sem necessidade, texto cortado, overflow horizontal e botão de conclusão encoberto pelo teclado.

### 10.3 Movimento

- Transições breves e discretas entre etapas, sem atraso artificial.
- Barra de etapas pode atualizar suavemente ao avançar.
- Não animar todo parágrafo enquanto o usuário rola, não movimentar continuamente o fundo nem usar partículas, brilho religioso genérico ou efeitos de competição.
- Respeitar `prefers-reduced-motion`, sem depender de animação para entender a navegação.
- Sem autoplay de narração ou música.

### 10.4 Leitura acessível

- Elementos e botões semanticamente corretos, foco ao trocar etapa, nomes acessíveis para ícones.
- Estado de salvamento e erro legíveis e anunciado de forma adequada.
- Não usar somente cor para distinguir etapa ou status.
- Permitir ajuste de tamanho e manter a legibilidade da tradução e créditos. Reutilizar tema claro/escuro/sépia quando disponível.
- Barra de etapa deve possuir rótulo como "Etapa 3 de 5: Reflexão", em vez de tentar calcular pontuação de participação.

---

## 11. Regras editoriais de experiência

### Conteúdo que não deve mudar entre modos

- Mesmo título, passagem, contexto, reflexão, aplicação, perguntas e oração autoral.
- Mesma faixa orientativa de 600–900 palavras autorais, além da Escritura.
- Estimativa total de 8–15 minutos com reflexão e oração, sem impor duração.
- Estudo de palavras originais somente quando pertinente e revisado. Não tornar a análise linguística um requisito de todo conteúdo.
- Texto bíblico carregado da edição escolhida; comentário, oração e explicação identificados.
- Não transformar a jornada em leitura cronológica dos livros. Alternar Antigo e Novo Testamento com temas complementares.
- Inserir ao longo dos dias a esperança da volta de Jesus, vigilância e perseverança, sem estabelecer datas, alimentar medo ou afirmar cumprimento profético atual sem base.
- Revisão editorial e teológica humana antes de publicar.

### Linguagem das microorientações

Evitar:

- "Você precisa cumprir todas as etapas."
- "Você falhou/ perdeu sua jornada."
- "Deus responderá hoje."
- "Sem esta oração, você não estará preparado."
- "Faltam X minutos com Deus."
- "Você ainda não sabe orar."

Preferir:

- "Leia no seu ritmo."
- "Se desejar, registre uma reflexão."
- "Você pode voltar quando quiser."
- "Não precisa encontrar palavras perfeitas."
- "Converse com Deus com sinceridade."
- "Continue de onde parou."

Em temas de ansiedade, luto, doença, abuso ou crise, não pressionar a pessoa a resolver tudo sozinha nem substituir cuidado profissional e apoio comunitário por um método devocional.

---

## 12. Exemplo concreto do fluxo — Dia 001

Usar o conteúdo já produzido de **Venha como você está — Mateus 11:28–30** como primeiro fixture editorial, respeitando seu estado de rascunho até revisão. Não publicar rascunhos só para exibir a interface em produção.

| Tela | Exemplo de copy e comportamento |
|---|---|
| Explorar | "Venha como você está" + referência; "Começar meu primeiro devocional" |
| Acolhimento | "Seu primeiro momento com Deus" + duas opções |
| Orientação | "O que é um devocional?" + leia, reflita, ore, anote |
| Leitura | Exibir Mateus 11:28–30 na tradução ativa; orientação sobre observar o convite de Jesus |
| Entenda o texto | Contexto publicado + "Vinde a mim", "Aprendei de mim", "Manso e humilde de coração" |
| Reflexão | Exibir texto integral; "O que você tem tentado carregar sozinho?" |
| Oração | Oração original; "Não sabe como começar? Converse com Deus com sinceridade" |
| Diário | "O que quero entregar a Jesus ao começar esta jornada?" + campo opcional |
| Concluir | Feedback de conclusão; retornar ao Explorar; liberar o dia 002 se publicado |

Demonstrar a troca de modo em uma etapa de reflexão com rascunho e o retorno da Bíblia. Demonstrar também conclusão sem nota e releitura sem duplicação de progresso.

---

## 13. Offline, erros e situações especiais

| Situação | Comportamento |
|---|---|
| Sem internet, conteúdo em cache | Permitir leitura e edição local; sincronizar depois, quando possível. |
| Sem internet, conteúdo não disponível | Explicar; oferecer outro já baixado ou retry; jamais carregar texto fictício. |
| Tradução sem versículo correspondente | Informar e permitir outra edição; manter estado da jornada. |
| Campo de diário muito longo | Informar limite claro; não cortar texto silenciosamente; permitir copiar. |
| Falha ao salvar rascunho | Preservar texto em memória, avisar e oferecer tentativa/cópia. |
| Conteúdo atualizado durante a leitura | Preservar ID e progresso; se versão mudou, mapear âncora válida ou oferecer retomar seção. |
| Dia concluído em outro aparelho | Atualizar sem duplicar contagem; não sobrescrever rascunho local sem estratégia de conflito. |
| Logout com rascunho pendente | Isolar por UID e preservar fila privada; não transferir para visitante automaticamente. |
| Usuário sem experiência anterior, abre devocional salvo por link | Orientação opcional e retorno ao devocional solicitado. |
| Catálogo publicou apenas alguns dias | Mostrar disponíveis e histórico; não gerar próximo dia automaticamente. |
| Diários excluídos | Evitar ressurreição por sincronização; respeitar tombstones ou mecanismo equivalente. |

---

## 14. Critérios de aceite (P0)

### Primeira experiência

- [ ] Visitante que nunca fez devocional encontra escolha de experiência no primeiro acesso e abre modo guiado após orientação curta.
- [ ] Usuário experiente ou que pula introdução abre leitura livre sem ficar preso ao tutorial.
- [ ] O onboarding não reaparece indevidamente após concluído; a ajuda pode ser reaberta manualmente.
- [ ] O fluxo respeita o conteúdo solicitado e não força mudança para a jornada anual.

### Leitor e modos

- [ ] Exatamente o mesmo conteúdo devocional integral é apresentado nos dois modos, sem divergência de tradução, passagem ou oração.
- [ ] Modo guiado contém cinco etapas e controles contextualizados; texto longo pode rolar.
- [ ] Todas as orientações são opcionais e não existe cronômetro obrigatório.
- [ ] Alternar modos preserva rascunho e âncora aproximada.
- [ ] Voltar da Bíblia e referências complementares restaura posição, sem concluir automaticamente.
- [ ] Se campos opcionais não existirem, componentes vazios não aparecem.

### Diário e progresso

- [ ] Perguntas e oração podem ser ignoradas; concluir sem texto é possível.
- [ ] Rascunho da etapa 3 reaparece na etapa 5; salvar duas vezes não cria entradas duplicadas indevidas.
- [ ] Anotação de oração, quando escrita, não sobrescreve reflexão.
- [ ] Ação concluir é idempotente, persiste e afeta somente jornada devocional.
- [ ] Retomada após faltar um dia mantém a sequência pessoal; releitura não aumenta o total.
- [ ] Exportação, edição e exclusão preservam a privacidade e a consistência.

### Firebase e segurança

- [ ] Visitante funciona sem projeto Firebase configurado quando conteúdo está disponível.
- [ ] Preferências e progresso persistem entre recargas; autenticação e sincronização são testadas em ambiente apropriado.
- [ ] Contas distintas não acessam diário, preferências ou progresso umas das outras.
- [ ] Rascunhos, oração e conteúdo de diário não vão para logs, ferramentas de IA ou analytics.
- [ ] Dados offline disponíveis e filas são isolados por perfil.
- [ ] Não publicar rascunho editorial, placeholder ou conteúdo sem autorização.

### Visual e regressões

- [ ] Testar experiência visual em mobile pequeno, mobile standard e desktop; sem overflow e sem áreas cobertas pelo teclado.
- [ ] Testar mudança de tamanho, modo escuro/tema existente e movimento reduzido.
- [ ] Navegação por teclado, foco, rótulos e estados acessíveis.
- [ ] Feed, leitor convencional, pesquisa, salvos, perfis, tradução e notas já existentes permanecem funcionais.

---

## 15. Plano de implementação incremental

### Fase A — diagnóstico

Inspecionar repositório real, módulo devocional já existente, JSON de conteúdo, estado, rotas, cache, estilos e Firebase. Identificar lacunas e testar o estado atual. Não recomeçar do zero.

### Fase B — experiência inicial e modos (MVP)

- Componentes de acolhimento e orientação, preferência e acesso em Explorar.
- Leitor guiado com cinco etapas e leitor livre, reutilizando renderização de passagem e textos.
- Microcopy estática, controles de retorno/troca, layout mobile e acessibilidade.
- Testar com conteúdos de desenvolvimento claramente rotulados. Após aprovação editorial, usar os mesmos cinco devocionais como conteúdo piloto.

### Fase C — persistência e continuidade

- Rascunho compartilhado, diário opcional, estados de conclusão e retorno.
- Integração com armazenamento local e usuário, migração aditiva e sync conforme o módulo real.
- Testes de offline, isolamento, importação e falhas.
- Reutilizar funções de exportar e apagar conforme escopo.

### Fase D — validação

Testes unitários e de integração, testes visuais em dispositivos, revisão de microcopy com pessoas que nunca fizeram devocional, validação do fluxo de pessoas experientes. Ajustar antes de publicar o lote maior.

### Fase E — evoluções opcionais

- Narrativa de áudio para conteúdos publicados, com controles explícitos.
- Lembretes voluntários escolhidos pelo usuário, sem cobrança.
- Busca editorial por tema e mais séries.
- Série especial "Até que Ele venha", sobre a esperança da volta de Jesus, com conteúdo aprovado.
- Ajuda de acessibilidade adicional.

Não antecipar recursos P1/P2 enquanto a experiência básica não demonstrar qualidade. Não introduzir monetização, gamificação espiritual ou produção automática por IA neste escopo.

---

## 16. Métricas e pesquisa de produto

Acompanhar somente indicadores agregados necessários e com política/configuração de privacidade adequada:

- Quantas pessoas acessam o onboarding e escolhem seguir diretamente ou usar o modo guiado.
- Quantas iniciam/concluem o primeiro devocional.
- Quantas alternam entre modos.
- Quantas voltam voluntariamente após 7 ou 30 dias.
- Falhas de abertura, navegação, cache e sincronização.
- Feedback voluntário sobre clareza e profundidade, sem exigir dados sobre crenças ou confissões.

Não registrar texto de diário, orações, confissões, respostas pessoais, comportamento por versículo de forma invasiva ou conteúdo de áudio. Não usar métrica de tempo como medida de fé. Não exigir analytics para funcionamento.

Pesquisa qualitativa inicial: pedir a algumas pessoas iniciantes e experientes que usem o fluxo; observar se conseguem começar sem instrução externa, entender o que fazer, escrever ou pular o diário e retornar de onde pararam. Não induzir respostas.

---

## 17. Instrução final ao Codex

Leia este complemento junto com o Documento Mestre e examine a versão real do repositório. Preserve o aplicativo atual, os IDs, os dados e a identidade visual. Implemente primeiro a experiência de orientação inicial e os dois modos usando o mesmo conteúdo. Reutilize o leitor bíblico, a tradução, o sistema de notas/diário e a sincronização existentes. Não crie outro banco ou outra autenticação.

O JSON já entregue dos devocionais 001–005 é um insumo editorial em revisão e contém os campos necessários para as telas. Não produzir texto genérico ou preencher lacunas com conteúdo gerado por IA sem revisão. A aplicação deve suportar futuros devocionais sem mudar o código da interface.

Apresente o plano e as alterações incrementalmente. Entregue os testes realizados, capturas ou evidências de validação visual quando possível, documentação das preferências e dos estados persistidos, instruções de configuração e limitações observadas. Não publicar em produção nem apagar dados sem autorização.

**Resultado esperado:** uma pessoa que nunca fez um devocional consegue abrir o Hábito Novo, entender o que está prestes a fazer, ler a Bíblia, refletir, orar com liberdade, registrar seus pensamentos se desejar e concluir no próprio ritmo — sem sentir que precisa ter conhecimento prévio para se aproximar de Deus.
