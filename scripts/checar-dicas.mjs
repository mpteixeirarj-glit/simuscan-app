// Roda antes de todo build (npm run build → prebuild). Garante a regra da casa:
// todo botão do simulador tem dica (tooltip) com a tradução e a função — atributo title, :title ou data-tooltip.
// Por enquanto vale para o console Gama (revisado em 14/12/2026). Ao revisar outro console, acrescente a pasta aqui.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const RAIZ = new URL('..', import.meta.url).pathname
const ALVOS = ['src/views/GamaConsoleView.vue', 'src/components/gama']

const arquivos = []
function juntar(caminho) {
  const abs = join(RAIZ, caminho)
  if (statSync(abs).isDirectory()) readdirSync(abs).forEach(n => juntar(join(caminho, n)))
  else if (abs.endsWith('.vue')) arquivos.push(abs)
}
ALVOS.forEach(juntar)

const TEM_DICA = /(^|\s)(:title|v-bind:title|title|data-tooltip|:data-tooltip)=/
// Elementos que fazem papel de botão sem ser <button>: role="button" ou class toggle-button com @click.
const PARECE_BOTAO = (tag, attrs) =>
  tag === 'button' || /role="button"/.test(attrs) || (/class="[^"]*toggle-button/.test(attrs) && /@click(?!\.self)/.test(attrs))

const faltando = []
for (const f of arquivos) {
  const s = readFileSync(f, 'utf8')
  const ini = s.indexOf('<template>'), fim = s.lastIndexOf('</template>')
  if (ini < 0) continue
  const tpl = s.slice(ini, fim)
  // Lê cada tag de abertura respeitando aspas (atributos podem ter ">" dentro, ex.: a >= b).
  for (let i = 0; i < tpl.length; i++) {
    if (tpl[i] !== '<' || !/[a-z]/i.test(tpl[i + 1] || '')) continue
    const nome = /^<([a-zA-Z][\w-]*)/.exec(tpl.slice(i, i + 40))?.[1]
    if (!nome) continue
    let j = i + 1 + nome.length, aspas = null
    for (; j < tpl.length; j++) {
      const c = tpl[j]
      if (aspas) { if (c === aspas) aspas = null }
      else if (c === '"' || c === "'") aspas = c
      else if (c === '>') break
    }
    const attrs = tpl.slice(i + 1 + nome.length, j)
    if (PARECE_BOTAO(nome.toLowerCase(), attrs) && !TEM_DICA.test(attrs)) {
      const linha = s.slice(0, ini + i).split('\n').length
      const texto = tpl.slice(j + 1, j + 60).split('<')[0].replace(/\s+/g, ' ').trim()
      faltando.push(`${relative(RAIZ, f)}:${linha}  <${nome}> ${texto}`)
    }
    i = j
  }
}

if (faltando.length) {
  console.error('\n✖ Botões sem dica (tooltip). Todo botão do simulador precisa de title/:title/data-tooltip com a')
  console.error('  tradução do nome e a explicação da função (veja CLAUDE.md, "Dicas dos botões"):\n  - ' + faltando.join('\n  - ') + '\n')
  process.exit(1)
}
console.log(`✔ Dicas dos botões: ${arquivos.length} arquivos do Gama conferidos, todos os botões têm dica.`)
