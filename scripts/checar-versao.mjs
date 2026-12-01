// Roda antes de todo build (npm run build → prebuild). Garante a regra da casa:
// versão nova = entrada nova no topo de NOVIDADES, com data e itens válidos.
import { APP_VERSION, NOVIDADES, TIPOS } from '../src/version.js'

const erros = []
const topo = NOVIDADES[0]
if (!topo || topo.versao !== APP_VERSION)
  erros.push(`APP_VERSION (${APP_VERSION}) é diferente da 1ª entrada de NOVIDADES (${topo && topo.versao}). Adicione a entrada da versão nova NO TOPO.`)
if (!/^v\d+\.\d+\.\d+$/.test(APP_VERSION))
  erros.push(`APP_VERSION fora do formato vGRANDE.MÉDIA.PEQUENA (ex.: v1.1.2): ${APP_VERSION}`)
const vistas = new Set()
NOVIDADES.forEach((v, i) => {
  if (vistas.has(v.versao)) erros.push(`versão repetida: ${v.versao}`)
  vistas.add(v.versao)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.data || '')) erros.push(`${v.versao}: data deve ser AAAA-MM-DD`)
  if (i > 0 && v.data > NOVIDADES[i - 1].data) erros.push(`${v.versao}: data mais nova que a entrada acima (ordem é da mais nova para a mais antiga)`)
  if (!Array.isArray(v.itens) || !v.itens.length) erros.push(`${v.versao}: sem itens`)
  ;(v.itens || []).forEach(it => {
    if (!TIPOS.includes(it.tipo)) erros.push(`${v.versao}: tipo inválido "${it.tipo}" (use ${TIPOS.join(', ')})`)
    if (!it.texto || !it.texto.trim()) erros.push(`${v.versao}: item sem texto`)
  })
})
if (erros.length) {
  console.error('\n✖ Histórico de versões inválido (src/version.js):\n  - ' + erros.join('\n  - ') + '\n')
  process.exit(1)
}
console.log(`✔ Versão ${APP_VERSION} registrada em NOVIDADES (${NOVIDADES.length} entradas).`)
