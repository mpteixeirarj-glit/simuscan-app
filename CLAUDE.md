# SimuScan — instruções para o Claude

Simulador educacional de Tomografia Computadorizada (Vue 3 + Vite, GitHub Pages em `/simuscan-app/`).

Pendências e melhorias combinadas com o dono: `ORIENTACOES-SIMUSCAN.md` (seção 3, e seção 4 em blocos: um bloco por conversa).
Ao concluir um item, marque-o como feito lá.

## Regra permanente: toda mudança vai para "Novidades e versões"

Vale para TODA alteração entregue, por menor que seja (simulação, conteúdo, correção, texto, visual):

1. **Subir a versão** em `src/version.js` → `APP_VERSION`, formato **`vGRANDE.MÉDIA.PEQUENA`** (ex.: v1.1.2):
   - **pequena** — correção, ajuste visual, texto → sobe a 3ª casa (v0.11.0 → v0.11.1)
   - **média** — recurso ou tela nova, melhoria visível → sobe a 2ª e zera a 3ª (v0.11.1 → v0.12.0)
   - **grande** — console/sistema novo, mudança de estrutura → sobe a 1ª e zera as outras (v0.12.0 → v1.0.0)
   - os números não "viram" em 10: depois de v0.9.0 vem v0.10.0. Na dúvida entre dois níveis, pergunte ao dono.
   - versões até 19/09/2026 usavam `v.Milhar.Centena.Dezena.Unidade.Décimos`; foram convertidas
     (Unidade → média, Décimos → pequena) e guardam o número antigo no campo `antiga`.
2. **Nova entrada NO TOPO de `NOVIDADES`** (mesmo arquivo), com `versao`, `data` (AAAA-MM-DD), `titulo` curto
   e `itens` — um item por mudança que o estudante consegue perceber, em linguagem simples, cada um com `tipo`:
   - `Simulação` — comportamento do equipamento simulado (scan, calibração, recon, parâmetros)
   - `Conteúdo` — material didático (protocolos, textos, imagens de posicionamento)
   - `Novo` — tela ou recurso novo
   - `Correção` — algo errado que foi consertado
   - `Visual` — aparência, layout, responsividade
3. **Atualizar a "Versão atual" do README.**

Aparece em `/#/novidades` (link no rodapé das landings e no número da versão do login).
`npm run build` roda `scripts/checar-versao.mjs` antes e FALHA se a versão não tiver entrada — não desligue a checagem.
Não entregar commit que mude o app sem a entrada correspondente.

## Regra permanente: dicas dos botões (tooltips)

Vale para TODO botão do simulador, em qualquer tela nova ou alterada (inclusive botões de quadros/modais,
abas, setas e itens clicáveis com cara de botão):

1. **Todo botão tem dica** ao passar o mouse: atributo `title` (ou `:title` quando muda com o estado);
   na barra inferior do console Gama, `data-tooltip` (já tem o estilo próprio).
2. **Conteúdo da dica:** `Nome em inglês (tradução): o que o botão faz.` Ex.: `Auto Store (armazenamento automático):
   guarda as imagens da série no disco do console assim que a reconstrução termina.` Botão já em português: só a função.
   Botão desativado no simulador: dizer isso na dica. Botão que muda (On/Off, Start/Pause): a dica acompanha o estado.
3. **Não sabe o que o botão faz no equipamento real? Pergunte ao dono antes** de escrever a dica. Não invente.
4. Botão só com símbolo (▲ ▼ + − ▶): além da dica, `aria-label`.
5. `npm run build` roda `scripts/checar-dicas.mjs` e **FALHA** se algum botão do console Gama ficar sem dica.
   Ao revisar outro console (ex.: Sigma), acrescente as pastas dele em `ALVOS` no script. Não desligue a checagem.

## Regra permanente: scout (topograma)

Scout e topograma são o mesmo procedimento.
1. **Todo scout começa em 0.0 mm** e termina no fim da estrutura estudada. O tamanho de cada protocolo fica na tabela
   de `src/data/gama/protocolos.js` (coluna "tamanho do scout em mm"; tabela completa no `ORIENTACOES-SIMUSCAN.md`, seção 7).
   **A mesa vai até 1500 mm** (`MESA_MAX_MM`): nenhum Start/End passa disso.
2. **Comando de voz não é obrigatório** para fazer o scout (sem aviso, sem bloqueio). Os protocolos que precisam
   (tronco: tórax, abdome, pelve, TX ABD PLV, colunas dorsal/lombar, cardíacos, angios, urografia, entero, colono,
   biópsia, corpo inteiro, densitometria) já vêm com Pre Inspiration / Post Breathe; os outros vêm sem voz.
3. **Scout maior que o do protocolo → topograma maior**: a imagem é escolhida pelo tamanho real do scout, na sequência
   de imagens da região (`CADEIAS` e `REGIOES[].mm` em `src/data/gama/topogramas.js`). Vale só naquele exame: o
   protocolo não muda. Se a imagem maior ainda não estiver em `imagens/`, a tela usa a anterior da sequência.
4. Protocolo novo: definir o tamanho do scout; se não souber, perguntar ao dono.

## Cuidados do projeto
- Conteúdo técnico (valores de kV, mAs, pitch, protocolos, fluxos do console) deve ser plausível; na dúvida,
  pergunte ao dono antes de inventar números. O aviso de uso educacional da página de Novidades não pode sair.
- Firebase vem de `VITE_FIREBASE_*` (secrets do GitHub). Nunca commitar `.env` nem chaves.
- Imagens e sons: `public/` (servidos pelo Vite) **e** `imagens/`/`sons/` da raiz, onde o dono faz upload pelo GitHub.
  O deploy copia as da raiz por cima de `public/` — nunca apague essas duas pastas; no mesmo nome, vale a da raiz.
  No `npm run dev`, o `vite.config.js` serve `imagens/` e `sons/` da raiz primeiro, igual ao site publicado.
- Comandos de voz gravados: repositório `simuscan-assets`, em `audio/<idioma>/<comando>.mp3` (ex.: `audio/pt-br/hold-breath.mp3`),
  tocados via raw.githubusercontent.com. A pasta de cada idioma fica em `IDIOMAS[].pasta` (`src/data/gama/comandosVoz.js`);
  se a gravação não carregar (ex.: sem internet), cai para a voz do navegador.
- Vídeos de exame: repositório `simuscan-assets`, pasta `videos/` (nomes padrão e regras no `videos/README.md` de lá:
  MP4 H.264, sem identificação de paciente/instituição/fabricante, até 25 MB), servidos pelo GitHub Pages em
  `https://mpteixeirarj-glit.github.io/simuscan-assets/videos/`. Catálogo único em `src/data/gama/videos.js`:
  `VIDEOS_URL`, `VIDEOS` (arquivo, fase, janela, direção dos cortes) e `VIDEOS_POR_PROTOCOLO` (número do protocolo
  → séries). Arquivo ausente → aviso "Vídeo em produção". Não colocar vídeos em `public/` deste repositório.
  Plano de cobertura e vídeos a adquirir: `ORIENTACOES-SIMUSCAN.md`, seção 6.
  Aquisição do exame: no raio X roda o `rawdata.<exame>.mp4` (dados brutos; `RAWDATA`/`RAWDATA_POR_PROTOCOLO`), depois
  de 3 s as reconstruções em sequência (1,5 s entre elas). Fluxo e fases: `ORIENTACOES-SIMUSCAN.md`, seção 8.
- O deploy também falha se o app mudou (src, public, index.html) sem subir `APP_VERSION`. Uploads só em `imagens/` e `sons/`
  da raiz passam sem versão nova; quando o código passar a usar um arquivo novo, a mudança no código sobe a versão.
- Caixas editáveis de texto/número nas telas do console: a edição só vale depois do **Enter** (Esc ou sair do campo desfaz),
  como no equipamento. Use `src/components/gama/CampoEnter.vue` com um `validar` (valor inválido mostra o motivo).
  Também dentro de quadros (modais): o Enter aceita só a caixa e NÃO fecha o quadro; OK/Accept aplica e fecha, Cancel descarta.
- kV: sempre oferecer as opções 100, 120 e 140 (`KV_SCOUT` em `src/data/gama/posicionamento.js`).
- Nada de nome de fabricante real (GE, Siemens, Canon…) em telas, textos ou nomes de arquivo: use Gama/Sigma/Kappa.
- `LICENSE` proprietária e `"license": "UNLICENSED"` (package.json) não podem ser removidos nem trocados por licença
  aberta sem decisão explícita do dono.
- `localStorage`: chave `landingVersion` (tema da landing). Nunca usar `localStorage.clear()`: o site divide a
  origem `mpteixeirarj-glit.github.io` com os apps Vigia.
