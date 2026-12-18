# SimuScan — orientações, correções e melhorias pendentes

> Fica na raiz do repositório (`ORIENTACOES-SIMUSCAN.md`). Ao resolver um item, marque-o como feito aqui.
> Documento para o chat do SimuScan. Gerado em 01/12/2026, depois da v0.11.0.
> **Antes de mexer em qualquer coisa, faça `git pull` da `main`**: a v0.11.0 mudou `src/version.js`,
> `package.json`, as 3 landings, o login e o router. Uma cópia antiga do repositório vai dar conflito.

---

## 1. O que já foi feito (v0.11.0, na `main`)

| Item | Onde |
|---|---|
| Versão e histórico num lugar só (`APP_VERSION` + `NOVIDADES`) | `src/version.js` |
| Formato novo de versão **vGRANDE.MÉDIA.PEQUENA** (ex.: v1.1.2) | `src/version.js` |
| Histórico reconstruído do `git log`: 31 versões desde 14/08/2026, convertidas para o formato novo (o número antigo fica no campo `antiga`) | `src/version.js` |
| Página **Novidades e versões**: versão atual, aviso de uso educacional, filtro por tipo | `src/views/pages/NovidadesView.vue`, rota `/#/novidades` |
| Versão no rodapé (3 landings) e no login virou link para a página | `LandingView`, `LandingLumina`, `LandingAurora`, `LoginView` |
| **Trava no build**: `npm run build` falha se a versão não tiver entrada no histórico | `scripts/checar-versao.mjs` (roda no `prebuild`) |
| Regra permanente para o Claude | `CLAUDE.md` |
| README com "Versão atual" | `README.md` |

---

## 2. Método de versões (regra permanente)

Vale para **toda** mudança entregue, por menor que seja.

### 2.1 Subir a versão — `src/version.js` → `APP_VERSION`

| Tamanho | Exemplos | Como sobe |
|---|---|---|
| **Pequena** | correção, ajuste visual, texto | v0.11.0 → **v0.11.1** |
| **Média** | tela nova, recurso novo, melhoria visível | v0.11.1 → **v0.12.0** (a pequena volta a 0) |
| **Grande** | console/sistema novo (ex.: Kappa), mudança de estrutura | v0.12.0 → **v1.0.0** (média e pequena voltam a 0) |

- Os números não "viram" em 10: depois de v0.9.0 vem v0.10.0.
- Sugestão: guardar a **v1.0.0** para um marco claro, como o primeiro lançamento para alunos ou o primeiro console completo de ponta a ponta.

### 2.2 Registrar no histórico — entrada nova NO TOPO de `NOVIDADES`

```js
{
  versao: 'v0.11.1', data: '2026-12-05', titulo: 'Título curto',
  itens: [
    { tipo: 'Correção', texto: 'Frase simples que o aluno entende.' }
  ]
},
```

- Um item por mudança que **quem usa consegue perceber**. Nada de nome de arquivo ou jargão de código.
- Tipos permitidos (o build recusa outros):
  - `Simulação`: comportamento do equipamento (scan, calibração, recon, parâmetros);
  - `Conteúdo`: material didático (protocolos, textos, imagens de posicionamento);
  - `Novo`: tela ou recurso novo;
  - `Correção`: algo que estava errado;
  - `Visual`: aparência, layout, responsividade.
- A data vai em `AAAA-MM-DD`, da mais nova para a mais antiga.

### 2.3 Atualizar a "Versão atual" do `README.md`

### 2.4 Conferir antes do commit

```bash
npm run checar-versao
```

---

## 3. Correções e melhorias recomendadas (por prioridade)

### 3.1 ✅ FEITO (v0.11.1) — O site inteiro depende do Firebase, até as páginas públicas
**Problema:** `src/router/index.js` espera `auth.loading` ficar `false` antes de abrir **qualquer** rota. Além disso, `src/firebase.js` chama `getAuth()` direto: sem configuração válida, o app nem monta.

**Risco:** se um secret `VITE_FIREBASE_*` for apagado, expirar ou vier vazio no build, a landing, os Termos, a Privacidade e as Novidades ficam **em branco**. O aluno não vê nem a página inicial.

**Correção sugerida:**
- No guard, só esperar o login quando `to.meta.requiresAuth` for verdadeiro. Rotas públicas passam direto.
- Envolver a inicialização do Firebase em `try/catch`. Se falhar, a landing continua funcionando e o login mostra "serviço indisponível".
- Colocar um tempo máximo (ex.: 8 s) na espera do `onAuthStateChanged`.
- Tipo da mudança: `Correção` (pequena).

### 3.2 ✅ FEITO (v0.11.3) — Limpeza do repositório (372 MB)
**Resultado:** saíram 101 arquivos (~61 MB): imagens e sons soltos na raiz, o site antigo de antes do Vue (`*.html`, `css/`, `js/`, `partials/`), as landings e telas Vue sem uso, `public/partials/`, imagens sem uso em `public/imagens/`, e o Sigma antigo (`SigmaConsoleView.vue` + `src/components/sigma/`; `/sigma` agora redireciona para `/escolha`). O som `rx_siemens.mp3` virou `rx_exposicao.mp3` (sem nome de fabricante).
**Correção do diagnóstico abaixo:** as pastas `imagens/` e `sons/` da raiz **não** são duplicatas — é onde caem os uploads pelo GitHub, e várias imagens só existem lá. Elas e o passo "Copiar imagens e sons para dist" do workflow continuam.

**Problema:** a maior parte do peso são imagens duplicadas na **raiz** (`FFLeft.png`, `HFsupine.png`, `Supino-FF.png`, `mesa.png`, `logopainel.png`…) que já existem em `public/imagens/`. Há também arquivos antigos sem uso:
- `index_gama (1).html`, `index_gama.html`, `main_gama.js`, `protocolos.html`, `topograma.html`;
- `login.*`, `escolha.*`, `css/`, `js/`, `partials/` da raiz, da versão anterior ao Vue;
- os sons `.mp3` soltos na raiz;
- landings que o seletor de tema não usa mais: `LandingV2.vue`, `LandingV3.vue`, `LandingPage.vue`, `SystemSelect.vue`, `SigmaConsoleView.vue` (o Sigma antigo, se não for mais usado).

**Risco de não limpar:** clone lento, deploy lento e confusão nas próximas conversas, porque o Claude pode editar o arquivo errado.

**Como fazer com segurança:**
1. Listar o que é referenciado: `grep -r "nome-do-arquivo" src index.html public`.
2. Conferir o passo "Copiar imagens e sons para dist" do workflow (`.github/workflows/`). Ele copia `imagens/` e `sons/` da raiz. Se tudo já estiver em `public/`, remova esse passo junto.
3. Apagar em um commit separado e testar o site publicado (imagens de posicionamento no Scout, vídeo do hero, sons do Daily Prep).

Observação: apagar arquivos não reduz o histórico do git, que continua com as versões antigas. Só deixa o projeto atual limpo. Para encolher o histórico, seria preciso reescrevê-lo; não recomendo.

Tipo: `Correção` ou interno. Se nada visível mudar, use uma versão pequena com um item como "Site mais leve para carregar".

### 3.3 ⏸️ ADIADO (decisão do dono em 01/12/2026: não por enquanto) — Instalável, mas sem service worker
**Situação:** existe `public/site.webmanifest`, mas não há service worker. Hoje não há problema de cache preso em versão velha, mas o simulador **não funciona sem internet**.

**Se quiser modo offline:** usar `vite-plugin-pwa` e ligar o nome do cache à `APP_VERSION`, como nos apps Vigia. Assim o celular baixa a versão nova sempre que ela sobe. Os vídeos e imagens grandes devem ficar fora do pré-cache, ou ele fica pesado demais.

**Cuidado:** o site divide a origem `mpteixeirarj-glit.github.io` com os apps Vigia. O service worker precisa:
- usar escopo `/simuscan-app/`;
- apagar **só** caches com prefixo próprio (ex.: `simuscan-`);
- nunca usar `localStorage.clear()`.

Tipo: `Novo` (média).

### 3.4 ✅ FEITO — Versões sem registro
**Resultado:** o deploy roda `node scripts/checar-versao.mjs --desde HEAD~1` e falha se algo em `src/`, `public/` ou `index.html` mudou e a `APP_VERSION` não subiu. Mudanças só em documentação passam, e (desde 12/12/2026, a pedido do dono) uploads só em `imagens/` e `sons/` da raiz também.

Em 19/09/2026, dois commits foram publicados sem subir a versão: o boot com cartão centralizado e o boot de 6 s. Eles foram incluídos na v0.10.0.

A trava nova pega quem sobe a versão e esquece o histórico, mas **não pega quem esquece de subir a versão**. Para fechar isso também, há duas opções:
- uma checagem no workflow que compara `APP_VERSION` com a versão do commit anterior quando há mudança em `src/`;
- ou simplesmente seguir o `CLAUDE.md`, que já manda subir.

### 3.5 ✅ FEITO (aprovado pelo dono em 01/12/2026) — Revisar os textos do histórico
As entradas antigas foram resumidas a partir das mensagens de commit. Vale ler `/#/novidades` e ajustar o que você descreveria de outro jeito, principalmente os itens de `Simulação`, que são o conteúdo técnico.

### 3.6 ⏸️ AGUARDANDO o dono (manuais dos aparelhos ainda não disponíveis) — Conteúdo técnico com fonte
Sendo um simulador para estudantes, o maior risco do produto é **ensinar algo errado**: um valor de kV/mAs, um fluxo de console, uma nomenclatura.

Sugestão:
- criar uma página "Referências" (livros-texto, manuais públicos, normas como a Portaria/RDC de radiodiagnóstico vigente);
- quando o comportamento simulado for simplificado de propósito, dizer isso na tela de ajuda do console.

Não invente referências: só cite o que você mesmo usou.

---

## 4. Melhorias de 01/12/2026, em blocos (fazer UM bloco por conversa, na ordem)

A lista original do dono tinha 22 itens. Eles foram agrupados por tela e arquivo, para que cada bloco mexa em
poucos arquivos e não atropele o outro. O número entre parênteses é o item original. Ao terminar um bloco,
troque o ⬜ por ✅ e anote a versão.

### 4.0 Regras comuns a TODOS os blocos
1. `git pull` da `main` antes de começar. Leia o `CLAUDE.md`, esta seção 4.0 e **somente** o bloco pedido.
2. Faça só o que o bloco pede. Se notar outro problema, anote no fim desta seção ("Achados durante os blocos"),
   mas não conserte.
3. Versão + entrada em `NOVIDADES` + README, como manda o `CLAUDE.md`. O tamanho sugerido vem em cada bloco.
4. `npm run build` tem que passar. Teste no navegador (Chromium/Playwright) a tela mexida e as vizinhas.
   As telas do Gama exigem login: se o ambiente não tiver as chaves do Firebase, teste localmente liberando a
   rota **sem commitar essa liberação**, e diga ao dono o que não deu para testar.
5. Nada de nome de fabricante real. `localStorage` só com chaves de prefixo `simuscan-`, sempre com `try/catch`,
   e nunca `localStorage.clear()`.
6. Conteúdo técnico (frases de comando de voz, descrições, parâmetros): se não tiver certeza, pergunte ao dono.
7. Ao final: marque o bloco como ✅ aqui, abra o PR, faça squash-merge e informe a versão entregue.

---

### ✅ Bloco 1 (v0.12.0): Escolha de modo de tela, normal ou tela cheia (item 1)
**Tamanho sugerido:** média (`Novo`).
- O navegador só deixa entrar em tela cheia depois de um clique do usuário, por isso não dá para abrir já em
  tela cheia direto. Ao clicar em **Acessar** num sistema em `src/views/SistemaEscolhaView.vue`, mostre um
  popup com duas opções:
  - **Normal**: mostra a barra de tarefas do computador;
  - **Tela cheia**: chama `document.documentElement.requestFullscreen()` no próprio clique.
- O popup diz: "Para sair da tela cheia, pressione Esc ou F11." Use uma caixa "Lembrar minha escolha"
  (`localStorage` `simuscan-modoTela`) para não perguntar de novo, e um jeito de trocar depois (por exemplo, um
  link "Modo de tela" no topo da escolha de sistemas).
- Onde `requestFullscreen` não existir (iPhone), não mostre a opção de tela cheia e entre direto.
- A navegação entre telas (hash) mantém a tela cheia. Recarregar a página (Restart do Sigma ON) a perde: isso é
  aceitável, só confirme que nada quebra.

### ✅ Bloco 2 (v0.12.1): Worklist, botão Start Exam ao lado do Refresh (item 2)
**Tamanho sugerido:** pequena (`Visual`). **Arquivo:** `src/components/gama/WorklistPanel.vue`.
- Mova o botão **Start Exam** de `.worklist-actions-bottom` para o cabeçalho (`.actions`), ao lado do
  **Refresh**. Ele continua desativado (`:disabled="!selected"`, com visual de desativado) até o clique num
  paciente, como já funciona hoje.

### ✅ Bloco 3 (v0.12.2): Retro Recon, popups fora do centro (item 22)
**Tamanho sugerido:** pequena (`Correção`). **Arquivos:** `src/views/GamaConsoleView.vue`,
`src/components/gama/partials/RetroReconViewer.vue` e `RetroReconList.vue`.
- **Causa provável:** o `#master-container` do Gama tem `transform` e 200% de largura (é o deslize
  Aquisição/Visualização). Todo `position: fixed` dentro dele fica preso a essa área dupla, e o popup se centraliza
  fora da tela.
- **Correção sugerida:** `transform: none` quando **não** estiver em `.viewer-active`, conferindo que a animação
  de troca para "Viewer" continua suave. Se não ficar bom, leve os popups para o `body` com `<Teleport to="body">`.
- Confira **todos** os popups do Retro Recon (lista e visualizador) e os do Daily Prep e do Scanner Util.

### ✅ Bloco 4 (v0.13.0): Seleção de Protocolos I, esqueleto maior, protocolos por região, sem "User" (itens 3, 4, 6)
**Tamanho sugerido:** média (`Visual` + `Simulação`). **Arquivo:** `src/components/gama/PatientPanel.vue`
(sub-tela `protocol`).
- **(3)** As duas imagens (Esqueleto e Marcação) estão a 150px fixos (`style` no `<img>` e
  `.human-body-diagram`). Aumente bem, usando a altura disponível da área.
- **Atenção:** o `<map>/<area>` usa coordenadas em **pixels** da imagem de 150px. Ao aumentar a imagem, as
  áreas param de bater. Troque o `<map>` por `div`s clicáveis com posição em **%** sobre a imagem (converta as
  coordenadas atuais para %) e destaque a região escolhida.
- **(4)** A lista começa **vazia**, com a frase "Clique em uma região do corpo". Ao clicar numa região, mostre
  só os protocolos dela (`allProtocols[regiao]`; ombros tem duas áreas). Sem escolher protocolo automaticamente:
  hoje `filterByArea` seleciona o primeiro, então tire isso.
- **(6)** Remova a aba **User**. Ficam Gama, Service e Most Recent. A Most Recent continua como está até o
  Bloco 6.

### ✅ Bloco 5 (v0.13.1): Seleção de Protocolos II, descrição dos protocolos de serviço (item 5)
**Tamanho sugerido:** pequena (`Conteúdo`). **Arquivos:** novo `src/data/gama/protocolosServico.js` e
`PatientPanel.vue`.
- **Antes de começar, pergunte ao dono:** a aba Service da Seleção tem DAILY CALIBRATION, TUBE WARMUP e
  **SYSTEM DIAGNOSTICS**; a do Protocol Manager tem DAILY CALIBRATION, TUBE WARMUP e **QA PHANTOM SCAN**.
  Qual lista vale para as duas telas?
- Crie `protocolosServico.js` com `{ nome, descricao }`. Esse arquivo será usado também pelo Protocol Manager no
  Bloco 8. As descrições de DAILY CALIBRATION e TUBE WARMUP devem ser **as mesmas** do Daily Prep
  (`src/components/gama/partials/CalibracaoDiariaPartial.vue`: popups de aquecimento e de calibração). Para o
  terceiro protocolo, escreva uma descrição plausível e peça revisão ao dono.
- Ao clicar num protocolo da aba Service, mostre logo abaixo da lista uma caixa com a descrição completa.
- Na aba Service, o botão **OK** fica sempre desativado.

### ✅ Bloco 6 (v0.14.0): Seleção de Protocolos III, Most Recent de verdade (item 7)
**Tamanho sugerido:** média (`Novo`). **Arquivo:** `PatientPanel.vue`.
- No **OK** (`handleOk`), salve o protocolo no navegador: `localStorage`, chave
  `simuscan-gama-recentes-<uid do usuário>` (use `useAuthStore().user?.uid`; sem usuário, `anon`). Mais recente
  primeiro, sem repetir, no máximo 10.
- A aba **Most Recent** lista só esses protocolos. Vazia, mostra "Nenhum protocolo usado ainda".

### ✅ Bloco 7 (v0.15.0): Scout, botão Return, tamanho fixo e fonte dos dados (itens 8, 9, 10 nesta tela)
**Tamanho sugerido:** média. **Arquivos:** `src/views/GamaConsoleView.vue` (barra `#bottom-bar-topogram`),
`src/components/gama/partials/TopogramaPartial.vue` e `PatientPanel.vue`.
- **(8)** Botão **Return** ao lado de **Prior Series**: volta para a **Seleção de Protocolos** com tudo o que
  foi preenchido (mesmo Exam Number, dados do paciente e protocolo marcado).
  - Hoje o `PatientPanel` recria o formulário ao montar e o `@ok` só devolve parte dos dados. Guarde o
    formulário completo no `GamaConsoleView` e passe uma prop para abrir direto na sub-tela `protocol`.
- **(9)** Ao criar ou excluir séries, as caixas da mesa e dos dados do paciente (`.center-strip`, com
  `flex-grow: 1`) mudam de altura. Simule **4 séries** (o máximo), meça e deixe fixo nesse tamanho:
  - reserve na `.series-grid-wrap` a altura de 4 linhas;
  - confira em 1366×768 e 1920×1080 que nada muda ao criar ou excluir séries.
- **(10, só esta tela)** Os dados do paciente (`.topo-patient-data`, de 10 a 11px) e o rótulo da mesa passam
  para **13px**, o mesmo tamanho dos botões da barra inferior. A padronização no simulador inteiro é o Bloco 13.

### ✅ Bloco 8 (v0.15.1): Protocol Manager (lista), botão Editar e descrição de serviço (itens 11, 13)
**Tamanho sugerido:** pequena. **Arquivo:** `src/components/gama/ProtocolManagerFull.vue`. Depende do Bloco 5.
- **(11)** Clicar no nome só **seleciona** e mostra os detalhes; hoje `selectProtocol` abre o editor direto.
  - Mostre o botão escondido ao lado de **Novo**, com o rótulo **Editar**, igual aos vizinhos Novo, Excluir e
    Fechar. Se o dono preferir "Edit", troque.
  - Ele fica ativo só com um protocolo selecionado fora da aba Service, e é o único caminho para o editor.
- **(13)** A aba Service usa as descrições de `src/data/gama/protocolosServico.js` (Bloco 5).
  - Conserte o alinhamento: `#protocol-details-view p` usa `display:flex; justify-content: space-between`, o
    que empurra o texto para a direita.
  - A descrição deve começar logo depois de "Descrição:", alinhada à esquerda.

### ✅ Bloco 9 (v0.15.2): Protocol Manager (editor), barra inferior, mesa, ícones e toggles (itens 14 a 17)
**Tamanho sugerido:** pequena (`Visual` + `Correção`). **Arquivo:** `ProtocolManagerFull.vue`.
- **(14)** A barra Cancel / Prior Series / Next Series / … (`.bottom-actions-area`) fica no **rodapé** da
  tela, como nas outras telas (`margin-top: auto`, ou a área do meio ocupando o espaço restante).
- **(15)** A imagem da mesa (`.patient-illustration`, `flex-basis: 180px`) fica bem maior, mantendo a proporção.
- **(16)** Troque os ícones das abas (hoje emojis ⏱️ ◎ 📷) pelas imagens `imagens/relogio.png` (Prep),
  `imagens/abd_recon.png` (Recon) e `imagens/foto.png` (Photo).
  - `abd_recon.png` existe em `imagens/` e em `public/imagens/` com conteúdos diferentes. No site publicado
    vale o da raiz; no `npm run dev`, aparece o de `public/`.
  - `relogio.png` e `foto.png` têm cerca de 2 MB cada. Sugira ao dono enviar versões menores, mas não apague
    nem substitua os arquivos dele sem pedir.
- **(17)** **Priority Recon** e **Auto Scan** viram toggles iguais ao **Auto Store**: estado próprio,
  `@click` e `:class="{ active }"`. Hoje não têm clique.

### ✅ Bloco 10 (v0.16.0): Comando de voz I, idiomas, opções, Pré/Pós e áudio (itens 18, 19, 20)
**Tamanho sugerido:** média (`Simulação` + `Novo`). **Arquivos:** novo componente
`src/components/gama/VoiceCommandModal.vue` (reaproveitado no Bloco 11), novo `src/data/gama/comandosVoz.js` e
`ProtocolManagerFull.vue` (modal do botão **Configure**).
- **(18)** Idiomas, nesta ordem: Alemão (de-DE), Chinês (zh-CN), Espanhol (es-ES), Espanhol mexicano (es-MX),
  Francês (fr-FR), Inglês (en-US), Italiano (it-IT), Japonês (ja-JP), Coreano (ko-KR), Português de Portugal
  (pt-PT), Português BR (pt-BR), Russo (ru-RU).
- **(19)** Opções de comando: **Inspiration, Expiration, Breathe, Free apnea, Hold breath**. Elas substituem as
  7 atuais de `voiceOptions`.
- **(20) Pré e Pós:**
  - Na parte de baixo das duas colunas, logo acima de Voice Command / Breathing Light / Timer, ficam dois seletores,
    **Pre** e **Post**.
  - Para escolher: clica em Pre e depois num comando, e o mesmo para Post.
  - Uma caixa logo acima dos botões mostra "Pre: … / Post: …", com um botão ▶ no fim de cada linha.
  - O ▶ toca o comando **no idioma selecionado**. Ao trocar o idioma, o ▶ passa a tocar no novo idioma.
- **Popup de instrução**, que abre na primeira vez em que o Configure é aberto e depois por um botão "?". Explica:
  - que é preciso escolher dois comandos de apneia: o **Pre**, que inicia o exame, e o **Post**, que finaliza;
  - como selecionar cada um.
- **Áudio:** não há gravações no projeto. Use a Web Speech API (`speechSynthesis`, `utterance.lang`) com uma
  tabela de frases por idioma em `comandosVoz.js`. Sem voz instalada para o idioma, mostre "Seu navegador não tem
  voz para este idioma".
- **As frases são conteúdo técnico:** mostre ao dono a tabela pt-BR e en-US para aprovar antes do PR. Se o dono
  quiser gravações próprias depois, o arquivo de dados deve permitir trocar por mp3.

### ✅ Bloco 11 (v0.16.1): Comando de voz II, no Scout (item 21)
**Tamanho sugerido:** pequena (`Simulação`). **Arquivo:** `TopogramaPartial.vue`. Depende do Bloco 10.
- Na coluna **Voice** da grade de séries, troque o `<select>` S/N por um botão que mostra o Pré/Pós escolhido
  ou "N" e abre o **mesmo** `VoiceCommandModal`, com a escolha guardada por série.
- No Protocol Manager, isso já fica pronto no Bloco 10.

### ⬜ Bloco 12: Parâmetros de cada protocolo (item 12), AGUARDANDO os dados do dono
- **Não comece sem os dados.** Para cada protocolo, o dono envia: Images, Scan Type, Start, End, No. Img, Thick,
  Interval, Tilt, SFOV, kV, mA, Time(s), e se quiser CTDIvol, DLP e Dose Eff.
- Hoje todos os protocolos do Gama têm os **mesmos** valores de exemplo (`protocolDatabase` em
  `ProtocolManagerFull.vue`).
- **Atenção:** as listas de nomes são diferentes entre telas. A Seleção (`PatientPanel.vue`) tem "1.1 CRANIO
  ROTINA"… (29 protocolos) e o Protocol Manager tem "CRANIO ROTINA"… (29 outros).
  - A lista do dono vira a oficial, num arquivo único `src/data/gama/protocolos.js` usado pelas duas telas.
  - O agrupamento por região do Bloco 4 deve continuar funcionando.
- Ao clicar no nome, a área "Detalhes do Protocolo" mostra todos os parâmetros salvos.

### ✅ Bloco 13 (v0.16.2): Tamanho de fonte padrão no simulador (item 10, parte geral)
**Tamanho sugerido:** pequena (`Visual`). Fazer **depois** dos outros blocos, porque mexe em muitas telas.
- Crie uma variável (ex.: `--gama-font: 13px`, o tamanho dos botões da barra inferior) em `.gama-root` no
  `GamaConsoleView.vue` e no `.pm-wrapper` do Protocol Manager.
- Aplique nos textos das telas do Gama que hoje usam 10 a 12px. Títulos podem continuar maiores.
- Antes, liste para o dono as telas que vão mudar.
- O Sigma ON tem visual próprio: só mexa nele se o dono pedir.

### ⬜ Bloco 14 (opcional, decisão do dono): nomes de marcas reais no Protocol Manager
- O editor mostra nomes de marcas reais:
  - impressoras **"AGFA Drystar 5500"** e **"KODAK 6900 Photo Printer"**;
  - kernels no padrão de um fabricante (B31s, H30s…);
  - nomes de recurso de um fabricante (SnapShot, Smart Prep, Smart mA, AutoVoice).
- Pela regra de não citar fabricantes, a sugestão é trocar as impressoras por nomes fictícios e os kernels por
  nomes genéricos (ex.: Soft/Standard/Bone, como já há no Recon Type).
- Os nomes de recurso dependem do que o dono quer ensinar. **Só fazer com o aval dele.**

### Achados durante os blocos
_(anote aqui o que encontrar fora do escopo do bloco)_

- **Para o dono revisar (conteúdo técnico):**
  - as frases dos comandos de voz em `src/data/gama/comandosVoz.js` (Bloco 10). *Breathe* foi interpretado como "Pode respirar" e *Free apnea* como "Respire normalmente";
  - as descrições de SYSTEM DIAGNOSTICS e QA PHANTOM SCAN em `src/data/gama/protocolosServico.js` (Bloco 5).
  - as dicas (tooltips) dos botões do Gama (14/12/2026). Conferir principalmente as de recursos que variam entre
    equipamentos: Cardiac Burst / Burst-Plus, Shuttle Mode, Rotation Length (Segment/Full), Dynamic Transition,
    Voice Command Pre-Message, Breathing Light e Timer, Series Auto Transfer e AUTO Film Setup.
    Ficam no `title` de cada botão (no Protocol Manager, `DICA_ABA` e `DICAS_OPCAO` em `ProtocolManagerFull.vue`).
- **Ícones pesados:** `imagens/relogio.png`, `abd_recon.png` e `foto.png` têm cerca de 2 MB cada (2048 px) e são usados como ícones de 60 px. Versões menores deixariam o editor mais rápido.
- **Worklist do Gama:** os pacientes gerados misturam nome e sexo ("Ricardo… Sexo: F") e título e nome do médico ("Dra. Fernando"). Vale gerar sexo e título coerentes com o nome.
- **Esqueleto:** em `public/imagens/` havia uma versão antiga, em formato retrato, de `esqueleto-simples.png` e `marcacaoesesqueleto.png`. Ela foi igualada à da raiz no Bloco 4.

---

## 5. Instrução para colar no chat do SimuScan (um bloco por conversa)

> Leia o `CLAUDE.md` e o `ORIENTACOES-SIMUSCAN.md` (raiz do repositório) e faça `git pull` da `main`.
> Execute **somente o Bloco N** da seção 4, seguindo as regras comuns da seção 4.0. Não mexa em nada de
> outros blocos. Ao terminar, marque o bloco como ✅, abra o PR, faça squash-merge e me diga a versão entregue.

(Troque **N** pelo número do bloco. Ordem recomendada: 1 → 11, depois 13. O 12 só quando os dados estiverem
prontos, e o 14 só com a sua decisão.)

---

## 6. Vídeos de exame: cobertura dos protocolos e plano de aquisição (13/12/2026)

Base para a **próxima página: aquisição de imagens** (depois do protocolo do exame), que vai tocar os vídeos.
Os vídeos ficam no `simuscan-assets/videos/` (GitHub Pages) e o catálogo no app é `src/data/gama/videos.js`
(`VIDEOS` e `VIDEOS_POR_PROTOCOLO`). **Os nomes dos 13 vídeos atuais são o padrão** (decisão do dono).

### 6.1 Os 13 vídeos atuais (todos MP4 H.264, 512×512, sem áudio, 0,4 a 7,2 MB, sem identificação)

| Arquivo | Conteúdo | Sentido dos cortes |
|---|---|---|
| `cranio-sem-contraste.mp4` | Crânio sem contraste, janela de cérebro, de C2 ao vértice | sobe (pescoço → vértice) |
| `angio-cranio-arterial.mp4` | Angio de crânio, fase arterial, mesmo trecho | sobe |
| `angio-cranio-venosa.mp4` | Angio de crânio, fase venosa, mesmo trecho | sobe |
| `spn.mp4` | Face/crânio em janela óssea, cortes finos (235 quadros), da mandíbula ao vértice | sobe |
| `coronaria.mp4` | Angio de coronárias, da raiz da aorta à base do coração | desce |
| `mediastino-tx.mp4` / `pulmao-tx.mp4` | Tórax sem contraste, janelas de mediastino e de pulmão | desce |
| `mediastino-tx.abd.plv.mp4` / `pulmao-tx.abd.plv.mp4` | Tórax, abdome e pelve sem contraste (o de pulmão cobre só o tórax) | desce |
| `abdplv-sem-contraste.mp4` | Abdome e pelve sem contraste, da base do coração ao acetábulo | desce |
| `abdplv-nefrografica.portal.mp4` | Mesmo trecho, fase portal (nefrográfica) | desce |
| `abdplv-tardia.mp4` | Mesmo trecho, fase tardia (= excretora: só nomes diferentes da mesma fase) | desce |
| `entero.mp4` | Enterografia com contraste, até a raiz das coxas | desce |

### 6.2 Cobertura dos 53 protocolos

- ✅ **Cobertos (11) — já associados em `VIDEOS_POR_PROTOCOLO`:** 1.1 CRANIO ROTINA, 1.2 SEIOS DA FACE,
  1.7 FACE, 1.8 CRANIO ANGIO (arterial + venosa), 2.2 TORAX ROTINA (mediastino + pulmão), 2.10 ANGIOGRAFIA
  CORONARIA, 3.1 ABD PELVE ROTINA (sem contraste + portal), 3.5 TX ABD PELVE, 3.6 ABDOME ROTINA,
  3.9 UROGRAFIA (sem contraste + nefrográfica + tardia/excretora), 3.10 ENTEROGRAFIA.
- ⚠ **Em parte ou com vídeo parecido (14) — ainda sem associação:** 1.3 ORBITAS, 1.4 MASTOIDES, 1.5 ATM e
  1.10 OUVIDO (aparecem no `spn`, sem corte dedicado); 2.8 TORAX ALTA RESOLUCAO (`pulmao-tx`); 2.3 TORAX TRAUMA
  (tórax sem contraste); 3.2 ABD PELVE TRIFASICO e 3.7 ABDOME MULTIFASICO (**falta a fase arterial**);
  3.8 PELVE (final do abdome); 3.14 CORPO INTEIRO (crânio + TAP); 3.15 DENSIDADE OSSEA (abdome na altura da
  coluna lombar); 1.11, 2.12 e 3.12 PEDIÁTRICOS (usam o de adulto).
- ❌ **Sem vídeo (28):** 1.6 HIPOFISE, 1.9 CRANIO PERFUSAO, 2.1 COLUNA CERVICAL, 2.4 COLUNA TORACICA,
  2.5 ANGIO TEP, 2.6 ANGIO AORTA TOTAL, 2.7 PESCOCO, 2.9 TORAX ANGIO, 2.11 SCORE DE CALCIO, 3.3 COLUNA LOMBAR,
  3.4 PELVE/BACIA/QUADRIL, 3.11 COLONOGRAFIA, 3.13 BIOPSIA GUIADA e todos os membros (4.1–4.6, 5.1–5.2, 6.1–6.7).
- Decidir com o dono se os ⚠ entram em `VIDEOS_POR_PROTOCOLO` como "vídeo aproximado" ou esperam o vídeo próprio.

### 6.3 Vídeos a adquirir (19 para cobrir todos, ao menos em parte)

Mesmas regras do `videos/README.md`; de preferência 512×512 e com os cortes **descendo** (cabeça → pés).

| Prioridade | Arquivo sugerido | Protocolos |
|---|---|---|
| ⬜ 1 | `coluna-cervical.mp4` (janela óssea) | 2.1 |
| ⬜ 1 | `coluna-dorsal.mp4` | 2.4 |
| ⬜ 1 | `coluna-lombar.mp4` | 3.3, ajuda o 3.15 |
| ⬜ 1 | `pescoco-contraste.mp4` | 2.7 |
| ⬜ 1 | `angio-tep.mp4` (artérias pulmonares) | 2.5, 2.9, trauma com contraste (2.3) |
| ⬜ 1 | `angio-aorta-total.mp4` (fase arterial, tórax à pelve) | 2.6 e a fase arterial do 3.2/3.7 |
| ⬜ 1 | `bacia-quadril.mp4` (janela óssea) | 3.4, 3.8 |
| ⬜ 1 | `joelho.mp4` | 4.1, 4.2 TAGT |
| ⬜ 1 | `tornozelo-pe.mp4` | 5.1, 5.2 |
| ⬜ 1 | `ombro.mp4` | 6.1 |
| ⬜ 1 | `punho-mao.mp4` | 6.5, 6.6 |
| ⬜ 2 | `mmii.mp4` (membro inferior inteiro) | 4.5, 4.6; coxa/perna em parte (4.3, 4.4) |
| ⬜ 2 | `cotovelo.mp4` | 6.3, 6.4; braço/extremidade superior em parte (6.2, 6.7) |
| ⬜ 2 | `score-calcio.mp4` | 2.11 |
| ⬜ 2 | `colonografia.mp4` | 3.11 |
| ⬜ 2 | `ouvido-mastoide.mp4` (alta resolução) | 1.4, 1.10 |
| ⬜ 2 | `hipofise.mp4` | 1.6 |
| ⬜ 3 | `perfusao-cranio.mp4` (mapa colorido ou série cine numa altura) | 1.9 |
| ⬜ 3 | `biopsia.mp4` (poucos cortes com a agulha) | 3.13 |

Opcionais para trocar ⚠ por ✅: `coxa.mp4`, `perna.mp4`, `braco.mp4`, `antebraco.mp4`, `orbitas.mp4`.
Ao subir um vídeo novo: incluir em `VIDEOS` e em `VIDEOS_POR_PROTOCOLO` (sobe a versão) e marcar ✅ aqui.

### 6.4 Notas para a página de aquisição de imagens

- Usar `videosDoProtocolo(protocolo)` (`src/data/gama/videos.js`): devolve as séries do protocolo com URL, fase,
  janela e sentido. Sem séries → aviso "Vídeo em produção".
- **Sentido dos cortes:** os 3 vídeos de crânio e o `spn` sobem; os outros descem. A página deve tocar no sentido
  da varredura (Start → End da série) e inverter quando precisar.
- **Janela e fase:** os pares mediastino/pulmão e as fases do abdome permitem botões de janela e de fase na mesma série.
- **Seguir a marcação:** com 36 a 235 quadros por vídeo, dá para mostrar só o trecho entre o Start e o End marcados
  no topograma do protocolo do exame.
- A tela Retro Recon já usa o catálogo: crânio, face, tórax e abdome com/sem contraste tocam; pescoço, colunas,
  bacia, joelho, tornozelo e pé seguem com "Vídeo em produção" até os vídeos chegarem.

---

## 7. Scout (topograma): tamanhos por protocolo e imagens maiores (14/12/2026)

Regra do dono: scout = topograma; **todo scout começa em 0.0 mm** e vai até o fim da estrutura; mesa até **1500 mm**.
O comando de voz deixou de ser obrigatório; os protocolos de tronco já vêm com **Inspiration / Breathe**.

**Atualização de 17/12/2026 (v0.32.0, refaz a v0.31.0), regras completas no `CLAUDE.md`:**
- **Ponto zero = referência anatômica** onde o técnico zera a mesa (linha OM no crânio, fúrcula esternal no tórax, crista
  ilíaca na pelve, apêndice xifoide no abdome… tabela no `CLAUDE.md`). S = para a cabeça, I = para os pés.
- O scout começa **60 mm antes do zero** e termina no tamanho do protocolo depois dele: crânio **I60.00 → S300.00**
  (sobe; pega a ponta do queixo e parte do pescoço); tórax **S60.00 → I500.00** (desce). O protocolo manda.
- Cada imagem de topograma tem calibração (`src/data/gama/calibracaoTopogramas.js`): onde fica cada ponto de referência
  nela e quantos mm ela mostra. (v0.33.0: sem linha do zero na imagem, e o scout aparece sempre inteiro no fim.) ⬜ Conferir os provisórios (face, crCerv, crCervTx, politrauma, txAbdPlvMmii) quando as
  imagens forem enviadas.
- Start/End do exame contados do zero: crânio **I24.00 → S118.00** (base do crânio → 3 mm acima da calota); outras
  regiões, metade do meio da parte do scout que aparece na imagem (ex.: tórax I87.00 → I317.00).
  ✅ Limites anatômicos de todas as regiões definidos com o dono em 18/12/2026 (seção 7.3).
- ✅ Margem do scout: 60 mm; joelho/TAGT 100 mm e tornozelo 120 mm (dono, 18/12/2026; v0.34.2).
- ✅ Punho (6.5) e mão (6.6) sobem, do antebraço até os dedos: I60.00 → S350.00 (dono, 18/12/2026; v0.33.1).
- Protocolo único: o Protocol Manager e o exame mostram os mesmos parâmetros; edição no exame é temporária e volta ao
  protocolo no End Exam (v0.31.0).

### 7.1 Tamanho do scout de cada protocolo (em `src/data/gama/protocolos.js`)

| Tamanho | Protocolos |
|---|---|
| 250 mm | 1.2 Seios da face, 1.3 Órbitas, 1.4 Mastoides, 1.5 ATM, 1.6 Hipófise, 1.7 Face, 1.10 Ouvido |
| 300 mm | 1.1 Crânio rotina, 1.8 Crânio angio, 1.9 Crânio perfusão, 1.11 Pediátrico crânio |
| 350 mm | 4.1 Joelhos, 4.2 TAGT, 5.1 Tornozelo, 5.2 Pé, 6.3 Cotovelos, 6.5 Punhos, 6.6 Mãos |
| 400 mm | 2.1 Coluna cervical, 2.7 Pescoço, 3.4 Pelve/bacia/quadril, 3.8 Pelve, 6.1 Ombros, 6.4 Antebraço |
| 500 mm | Tórax (2.2, 2.3, 2.5, 2.8, 2.9, 2.10, 2.11, 2.12), 2.4 Coluna torácica, abdome e pelve (3.1, 3.2, 3.6, 3.7, 3.9, 3.10, 3.11, 3.12), 3.3 Coluna lombar, 3.15 Densidade óssea, 4.4 Pernas, 6.2 Braço, 6.7 Extremidades sup |
| 700 mm | 4.3 Coxa |
| 750 mm | 3.5 TX ABD PELVE, 2.6 Angio aorta total, 3.13 Biópsia guiada |
| 1200 mm | 4.5 MMII, 4.6 Extremidades inf |
| 1500 mm | 3.14 Corpo inteiro |

Decisões do dono (14/12/2026): ATM, Hipófise e Ouvido = 250; Cotovelo = 350; Extremidades sup = 500; Biópsia = 750.
Assumidos pelo grupo da lista: pediátricos = adulto; coronária e escore de cálcio = tórax; angio aorta total = TX ABD PLV;
densidade óssea = lombar; TAGT = joelhos.

### 7.2 Imagens de topograma maiores (scout maior que o do protocolo)

Cada imagem "cobre" um tamanho, a partir do 0.0 (`REGIOES[].mm`), e cada região tem uma sequência de imagens maiores
(`CADEIAS`). Ex.: crânio 300 → crânio e cervical 500 → crânio, cervical e tórax 1000; tórax 500 → TX ABD PLV 750 →
politrauma 1000 → TX ABD PLV + MMII 1500. Só vale no exame em andamento.

Imagens novas que o dono vai subir em `imagens/` (o código já procura; até lá, usa a anterior da sequência):

| Arquivo | Mostra | mm |
|---|---|---|
| ⬜ `face-ap.jpg` / `face-perfil.jpg` | Face | 250 |
| ⬜ `cr-cerv-ap.jpg` / `cr-cerv-perfil.jpg` | Crânio e cervical | 500 |
| ⬜ `cr-cerv-tx-ap.jpg` / `cr-cerv-tx-perfil.jpg` | Crânio, cervical e tórax | 1000 |
| ⬜ `politrauma-ap.jpg` / `politrauma-perfil.jpg` | Tronco (politrauma) | 1000 |
| ⬜ `tx-abdplv-mmii-ap.jpg` / `tx-abdplv-mmii-perfil.jpg` | Tórax, abdome, pelve e MMII | 1500 |
| ⬜ `mmii-ap.jpg` / `mmii-perfil.jpg` | Membros inferiores (substitui os .png) | 1200 |

Os nomes têm que ser exatamente esses (minúsculas, `.jpg`). Ao subir, marcar ✅ aqui.

---

### 7.3 Limites anatômicos do exame (Start → End padrão, v0.34.0)

Definidos com o dono em 18/12/2026. Medidos nas imagens de topograma e contados a partir do ponto zero de cada região.
Código: `ANATOMIA_EXAME` em `src/data/gama/protocolos.js`.

| Protocolos | Começa | Termina | Start → End |
|---|---|---|---|
| 1.1 Crânio, 1.9 Perfusão, 1.11 Pediátrico | logo abaixo da base do crânio | 3 mm acima da calota | I24.00 → S118.00 |
| 1.8 Crânio angio | forame magno (C1) | 3 mm acima da calota | I22.00 → S118.00 |
| 1.2 Seios da face, 1.7 Face | mento (ponta do queixo) | acima do seio frontal | I60.00 → S58.00 ¹ |
| 1.3 Órbitas | abaixo do assoalho da órbita | acima do teto da órbita | I7.00 → S38.00 |
| 1.4 Mastoides, 1.10 Ouvido | abaixo da ponta da mastoide | acima do rochedo | I24.00 → S22.00 |
| 1.5 ATM | abaixo do côndilo | acima da ATM | I14.00 → S12.00 |
| 1.6 Hipófise | abaixo do assoalho da sela | acima do dorso da sela | S12.00 → S34.00 |
| 2.1 Coluna cervical | base do crânio (clivus) | T1 | I35.00 → I195.00 |
| 2.7 Pescoço | base do crânio | arco aórtico | I35.00 → I262.00 |
| 2.2, 2.3, 2.8, 2.9, 2.12 Tórax | ápices pulmonares | abaixo das adrenais | S18.00 → I276.00 |
| 2.5 Angio TEP | ápices | bases pulmonares (seios costofrênicos) | S18.00 → I235.00 |
| 2.10 Coronária, 2.11 Score de cálcio | carina | abaixo do ápice do coração | I69.00 → I216.00 |
| 2.4 Coluna torácica | C7 | L1 | S30.00 → I262.00 |
| 2.6 Angio aorta total | acima do arco aórtico | femorais comuns | I10.00 → I607.00 |
| 3.1, 3.2, 3.9, 3.10, 3.11, 3.12 Abdome e pelve | cúpulas diafragmáticas | abaixo da sínfise púbica | S25.00 → I410.00 |
| 3.6, 3.7 Abdome | cúpulas diafragmáticas | crista ilíaca | S25.00 → I200.00 |
| 3.3 Coluna lombar | T12 | S1 | I25.00 → I240.00 |
| 3.15 Densidade óssea | L1 | L4 | I50.00 → I160.00 |
| 3.4, 3.8 Pelve | crista ilíaca | abaixo do trocanter menor | S7.00 → I203.00 |
| 3.5 TX ABD pelve | ápices | abaixo da sínfise púbica | S15.00 → I607.00 |
| 3.13 Biópsia | igual ao abdome (o aluno ajusta para a lesão) | | I195.00 → I413.00 |
| 3.14 Corpo inteiro | vértice | pés | S0.00 → I1425.00 ² |
| 4.1 Joelhos, 4.2 TAGT | 5 cm acima da patela | abaixo da tuberosidade da tíbia | S87.00 → I91.00 ³ |
| 4.3 Coxa | acima da cabeça do fêmur | abaixo do planalto tibial | I60.00 → I558.00 |
| 4.4 Pernas | acima do planalto tibial | abaixo dos maléolos | I10.00 → I415.00 |
| 4.5, 4.6 MMII | crista ilíaca | pés | S0.00 → I928.00 |
| 5.1 Tornozelo | 10 cm acima da articulação | abaixo do calcâneo | S108.00 → I42.00 ³ |
| 5.2 Pé | maléolos | ponta dos dedos | S0.00 → I162.00 |
| 6.1 Ombros | acima da acromioclavicular | abaixo da ponta da escápula | S16.00 → I173.00 |
| 6.2 Braço, 6.7 Extremidades sup | acima do acrômio | abaixo do cotovelo | S13.00 → I356.00 |
| 6.3 Cotovelos | 5 cm acima dos epicôndilos | abaixo da tuberosidade do rádio | S47.00 → I54.00 |
| 6.4 Antebraço | acima do cotovelo | abaixo do punho | S18.00 → I284.00 |
| 6.5 Punhos (sobe) | 5 cm abaixo do rádio distal | base dos metacarpos | I44.00 → S31.00 |
| 6.6 Mãos (sobe) | rádio distal | ponta dos dedos | I2.00 → S191.00 |

¹ O limite anatômico passa do início do scout padrão (60 mm antes do zero) e ficou no início do scout:
mento ≈ I79 (face e seios mantêm a margem de 60 mm).
³ ✅ Margem do scout aumentada (dono, 18/12/2026; v0.34.2): joelho e TAGT 100 mm (scout S100.00 → I350.00), tornozelo
120 mm (scout S120.00 → I350.00). O limite anatômico agora cabe no scout.
² Imagem de corpo inteiro ainda não enviada: valores com calibração provisória.

## 8. Aquisição das imagens do exame (15/12/2026; refeita na v0.29.0)

Tela que abre no **Accept** do protocolo do exame (`src/components/gama/partials/AquisicaoExamePartial.vue`),
no mesmo formato da aquisição do scout; no lugar do topograma fica o painel **Axial Images**.

- **Nada aparece antes do Start Scan** (como o topograma no scout). O "play" é o próprio Start Scan.
- **Um Start:** voz Pre → espera até o **Prep Group** → raio X com o vídeo de **dados brutos** (`rawdata.<exame>.mp4`,
  poucos cortes; exposição = duração dele) → voz Post → **3 s** → as **reconstruções** (vídeos maiores), uma depois da
  outra, com **1,5 s** entre elas. Abaixo do vídeo, como no Retro Recon: barra de % e "imagem X de N" (N = No. Img).
- O raio X só começa quando o comando de voz termina de verdade (espera a fala até 8 s a mais).
- **Prep Group** (aba de preparo do protocolo do exame; v0.30.0, regra do dono) = tempo do **Start Scan** (início da injeção)
  até o raio X de **cada fase**. É onde o usuário coloca o tempo.
  - Sem contraste (e exames de uma fase sem contraste): automático = **áudio do comando de voz + delay mínimo**.
  - Tempos mais comuns que já vêm preenchidos: **arterial 30 s, portal/venosa 70 s, tardia 300 s**.
  - **Delay mínimo = Preset Delay Time** (Voice Lights Timer, padrão 3 s). A 1ª fase de cada Start não aceita menos que
    voz + delay mínimo (a caixa recusa com o motivo); as fases seguintes, se o tempo não der, entram no fim do raio X
    anterior + delay mínimo ("minimum delay").
  - Cine Duration = dados brutos + Prep Group da 1ª fase.
- **Recons** (aba de reconstrução do protocolo do exame): até 3 por fase, já preenchidas pelo catálogo; o aluno liga e
  desliga cada uma (pelo menos uma por fase). Recons e Prep Group também ficam salvos no Protocol Manager.
- **Várias fases** (pedido do dono): a fase **sem contraste** é um Start (dados brutos → 3 s → reconstruções). As fases
  **com contraste** vêm juntas no Start seguinte: depois da voz, os dados brutos de cada fase no seu Prep Group, em
  sequência; depois, 3 s e as reconstruções de cada fase em sequência.
  Ex. do dono (TX ABD PLV, 4 fases): Start 1 = rawdata + mediastino + pulmão (+ osso, se ligado); Start 2 = rawdata arterial
  (30 s), portal (70 s) e tardia (300 s), depois as reconstruções de cada fase.
- Sem o vídeo: "Vídeo em produção" e tempo estimado (40 mm × pitch 0,984 ÷ 0,6 s ≈ 65,6 mm/s). Todas as fases usam o mesmo
  `rawdata` do exame.
- Depois da aquisição, abas para ver uma imagem (o meio da série) de cada reconstrução pronta.
- Parâmetros vêm do protocolo do exame (só leitura); **Return** volta ao protocolo com tudo como estava.
  Auto Scan ligado: os grupos seguem sozinhos (2,5 s de mesa entre eles); desligado: um Start por grupo.

### 8.1 Vídeos de dados brutos (a subir em `simuscan-assets/videos/`)

| Arquivo | Protocolos |
|---|---|
| ⬜ `rawdata.cranio.mp4` | 1.1 |
| ⬜ `rawdata.angio-cranio.mp4` | 1.8 |
| ⬜ `rawdata.spn.mp4` | 1.2, 1.7 |
| ⬜ `rawdata.torax.mp4` | 2.2 |
| ⬜ `rawdata.coronaria.mp4` | 2.10 |
| ⬜ `rawdata.tx-abd-plv.mp4` | 3.5 |
| ⬜ `rawdata.abdplv.mp4` | 3.1, 3.6, 3.9 |
| ⬜ `rawdata.entero.mp4` | 3.10 |

Pendências desta tela:
- ⬜ Tocar os cortes no sentido da varredura (os vídeos de crânio e `spn` sobem; inverter quando o Start → End descer).
- ⬜ Mostrar só o trecho entre o Start e o End marcados no topograma.
- ⬜ Bolus Tracking ligado: fazer os cortes de monitoramento antes da série (hoje a série começa direto).
- ⬜ TX ABD PLV com 4 fases e recon de osso: precisa dos vídeos (arterial, portal, tardia, `torax-osso`) no catálogo.
- ⬜ Dados brutos próprios de cada fase (hoje todas as fases usam o `rawdata` do exame).

---

## 9. Proteção legal (plano de 17/12/2026)

(O pedido chamava esta seção de "7"; ficou como 9 porque as seções 7 e 8 já existiam.)

- [x] Etapa 1: licença proprietária, aviso de copyright e auditoria de segurança (17/12/2026)
- [ ] Etapa 2: conferir contrato de trabalho (exclusividade, conflito de interesse)
- [ ] Etapa 3: busca de anterioridade do nome SimuScan (INPI, Registro.br, lojas de apps)
- [ ] Etapa 4: registrar o domínio no Registro.br
- [ ] Etapa 5: abrir a empresa (ME ou sociedade unipessoal; MEI não permite software)
- [ ] Etapa 6: pedir a marca SimuScan no INPI (classes 42 e 41)
- [ ] Etapa 7: registrar o software no INPI (e-Software, com ZIP exato da versão)
- [ ] Etapa 8: regularizar o conteúdo (vídeos reais, material do CBR, imagens de IA, áudios)
- [ ] Etapa 9: termos de uso, privacidade (LGPD) e contrato para escolas, com advogado
- [ ] Etapa 10: análise de risco das interfaces que imitam consoles reais
- [ ] Etapa 11: registrar novas versões grandes do software
- [ ] Etapa 12: monitoramento (alerta do nome, RPI, notificação de remoção)

### 9.1 Etapa 1: o que foi feito e o que a auditoria achou

- `LICENSE` proprietária neste repositório e no `simuscan-assets`; `"license": "UNLICENSED"` no `package.json`;
  seção "Direitos autorais" nos dois README; regra no `CLAUDE.md`.
- Segredos no histórico: nenhum segredo de verdade. A configuração web do Firebase (chave `AIza…`) ficou escrita em
  `src/firebase.js` de 14/08 a 18/08/2026 (commits f840856 → edbfeda). Ela não é segredo, mas fica pública para sempre.
- `.gitignore` não cobria `.env.production`/`.env.*` (fora `.env.example`), `*.pem` e `*.key`: corrigido na v0.30.1.
- `npm audit`: 2 críticas, 8 altas, 2 médias; nenhuma chegava ao app publicado (o app só usa Firebase Auth).
  Na v0.30.1 (com ordem do dono) as bibliotecas foram atualizadas (Firebase 13, Vue, Vite...): 0 vulnerabilidades.
- Firebase: só Auth; sem regras no repositório. Sourcemaps desligados. Workflow sem vazamento de secrets.

