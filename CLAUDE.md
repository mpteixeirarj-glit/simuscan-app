# SimuScan — instruções para o Claude

Simulador educacional de Tomografia Computadorizada (Vue 3 + Vite, GitHub Pages em `/simuscan-app/`).

## Regra permanente: toda mudança vai para "Novidades e versões"

Vale para TODA alteração entregue, por menor que seja (simulação, conteúdo, correção, texto, visual):

1. **Subir a versão** em `src/version.js` → `APP_VERSION` (formato `v.Milhar.Centena.Dezena.Unidade.Décimos`):
   - recurso novo, tela nova, console novo → sobe a **Unidade** e zera os Décimos (v.0.0.2.0.0 → v.0.0.3.0.0)
   - correção, ajuste visual, texto → sobe os **Décimos** (v.0.0.2.0.0 → v.0.0.2.1.0)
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

## Cuidados do projeto
- Conteúdo técnico (valores de kV, mAs, pitch, protocolos, fluxos do console) deve ser plausível; na dúvida,
  pergunte ao dono antes de inventar números. O aviso de uso educacional da página de Novidades não pode sair.
- Firebase vem de `VITE_FIREBASE_*` (secrets do GitHub). Nunca commitar `.env` nem chaves.
- Imagens e sons ficam em `public/` (servidos pelo Vite); o workflow ainda copia `imagens/` e `sons/` da raiz.
- `localStorage`: chave `landingVersion` (tema da landing). Nunca usar `localStorage.clear()`: o site divide a
  origem `mpteixeirarj-glit.github.io` com os apps Vigia.
