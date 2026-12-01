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
**Resultado:** o deploy roda `node scripts/checar-versao.mjs --desde HEAD~1` e falha se algo em `src/`, `public/`, `imagens/`, `sons/` ou `index.html` mudou e a `APP_VERSION` não subiu. Mudanças só em documentação passam.

Em 19/09/2026, dois commits foram publicados sem subir a versão: o boot com cartão centralizado e o boot de 6 s. Eles foram incluídos na v0.10.0.

A trava nova pega quem sobe a versão e esquece o histórico, mas **não pega quem esquece de subir a versão**. Para fechar isso também, há duas opções:
- uma checagem no workflow que compara `APP_VERSION` com a versão do commit anterior quando há mudança em `src/`;
- ou simplesmente seguir o `CLAUDE.md`, que já manda subir.

### 3.5 🟡 Revisar os textos do histórico
As entradas antigas foram resumidas a partir das mensagens de commit. Vale ler `/#/novidades` e ajustar o que você descreveria de outro jeito, principalmente os itens de `Simulação`, que são o conteúdo técnico.

### 3.6 🟢 Conteúdo técnico com fonte
Sendo um simulador para estudantes, o maior risco do produto é **ensinar algo errado**: um valor de kV/mAs, um fluxo de console, uma nomenclatura.

Sugestão:
- criar uma página "Referências" (livros-texto, manuais públicos, normas como a Portaria/RDC de radiodiagnóstico vigente);
- quando o comportamento simulado for simplificado de propósito, dizer isso na tela de ajuda do console.

Não invente referências: só cite o que você mesmo usou.

---

## 4. Instrução para colar no chat do SimuScan

> Leia o `CLAUDE.md` e o `ORIENTACOES-SIMUSCAN.md` (raiz do repositório). Faça `git pull` da `main` antes de
> qualquer mudança. Vamos resolver os itens da seção 3 em ordem (3.1 primeiro), um por vez, cada um com
> versão nova e entrada em `NOVIDADES`, seguindo a regra da seção 2. Antes de apagar arquivos (3.2), me
> mostre a lista do que vai sair e o que confirma que não é usado.
