<template>
  <section class="gm-caixa topo-panel">
    <div class="topo-cab">
      <h3 class="gm-caixa-titulo">Topogram</h3>
      <div class="topo-abas" v-if="imagens.length > 1" role="tablist" aria-label="Vista do topograma">
        <button
          v-for="i in imagens"
          :key="i"
          role="tab"
          :aria-selected="vista === i"
          :class="{ ativo: vista === i }"
          :title="vistaDe(i) === 'AP' ? 'AP (anteroposterior): mostra o topograma de frente.' : 'Perfil (lateral): mostra o topograma de lado.'"
          @click="$emit('update:vista', i)"
        >{{ vistaDe(i) }}</button>
      </div>
    </div>

    <div ref="area" class="topo-imagem">
      <template v-if="vista !== null && vista !== undefined">
        <div ref="quadro" class="topo-quadro" :style="estiloQuadro">
          <img
            v-if="real"
            :src="imagemAtual.url"
            class="topo-img"
            :alt="`Topograma ${vistaAtual} — ${imagemAtual.nome}`"
            @load="guardarProporcao"
            @error="proximaImagem"
          >
          <img v-else-if="vistaAtual === 'AP'" :src="BASE_URL + 'imagens/esqueleto-simples.png'" class="topo-img topo-simulado" alt="Topograma AP (simulado)">
          <svg v-else class="topo-img" viewBox="0 0 100 220" role="img" aria-label="Topograma em perfil (simulado)">
            <defs><radialGradient id="osso" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#f0f0f0"/><stop offset="1" stop-color="#9a9a9a"/></radialGradient></defs>
            <path d="M50 6 C66 6 72 18 70 30 C69 38 64 42 60 44 L60 52 C70 56 74 66 72 84 C70 102 66 112 66 124 C66 138 70 150 68 168 C66 186 62 200 60 214 L46 214 C46 196 44 182 44 168 C44 150 40 138 38 124 C36 108 34 92 36 74 C38 60 42 54 46 50 L44 44 C34 40 30 30 32 20 C34 10 40 6 50 6 Z" fill="#5d5d5d"/>
            <path d="M54 52 C58 70 60 88 58 106 C56 120 56 132 58 146" fill="none" stroke="url(#osso)" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 2"/>
            <ellipse cx="50" cy="24" rx="15" ry="17" fill="none" stroke="#e8e8e8" stroke-width="3"/>
            <path d="M46 74 C40 84 40 98 46 108" fill="none" stroke="#bdbdbd" stroke-width="3"/>
            <path d="M52 168 L52 210" stroke="url(#osso)" stroke-width="6" stroke-linecap="round"/>
          </svg>
          <!-- Só aparece o que o scout já varreu: do Start até a posição atual, no sentido do scout (desce = de cima
               para baixo; sobe, como no crânio = de baixo para cima). O resto da imagem fica preto. -->
          <template v-if="faixaVisivel">
            <div v-if="faixaVisivel.topo > 0" class="topo-cortina" :style="{ top: 0, height: pct(faixaVisivel.topo) }"></div>
            <div v-if="faixaVisivel.base < 1" class="topo-cortina" :style="{ top: pct(faixaVisivel.base), bottom: 0 }"></div>
          </template>
          <!-- Ponto zero (referência anatômica onde a mesa foi zerada). -->
          <div v-if="yZero !== null" class="linha-zero" :style="{ top: pct(yZero) }" aria-hidden="true">
            <span>0.0 · {{ referencia || 'ponto zero' }}</span>
          </div>

          <!-- Marcação do exame: mesma posição e tamanho no AP e no Perfil. -->
          <div
            v-if="marcacao"
            class="marca"
            :style="{ left: pct(marcacao.x), top: pct(marcacao.y), width: pct(marcacao.w), height: pct(marcacao.h) }"
            tabindex="0"
            role="slider"
            aria-label="Marcação do exame: arraste para mover, use as alças para mudar o tamanho. Setas movem; Shift + setas mudam o tamanho."
            :aria-valuetext="rotulos ? `${rotulos.topo} até ${rotulos.base}` : undefined"
            @pointerdown="iniciar($event, 'mover')"
            @keydown="teclado"
          >
            <span v-if="rotulos" class="marca-rotulo marca-rotulo-topo">{{ rotulos.topo }}</span>
            <span v-if="rotulos" class="marca-rotulo marca-rotulo-base">{{ rotulos.base }}</span>
            <span
              v-for="a in ALCAS"
              :key="a"
              class="alca"
              :class="'alca-' + a"
              @pointerdown.stop="iniciar($event, a)"
            ></span>
          </div>

          <!-- Linha de monitoramento do Bolus Tracking: sempre horizontal; muda posição e comprimento. -->
          <div
            v-if="linha"
            class="linha-bolus"
            :style="{ left: pct(linha.x), top: pct(linha.y), width: pct(linha.w) }"
            tabindex="0"
            role="slider"
            aria-label="Linha de monitoramento do Bolus Tracking: arraste para mover; use as pontas para mudar o comprimento. Setas movem; Shift + esquerda/direita mudam o comprimento."
            :aria-valuetext="rotuloLinha || undefined"
            @pointerdown="iniciarLinha($event, 'mover')"
            @keydown="tecladoLinha"
          >
            <span class="linha-traco"></span>
            <span v-if="rotuloLinha" class="linha-rotulo">{{ rotuloLinha }}</span>
            <span class="linha-ponta linha-ponta-w" @pointerdown.stop="iniciarLinha($event, 'w')"></span>
            <span class="linha-ponta linha-ponta-e" @pointerdown.stop="iniciarLinha($event, 'e')"></span>
          </div>
        </div>
        <span class="topo-legenda">{{ vistaAtual }}<template v-if="real"> · {{ imagemAtual.nome }}</template> · Scout {{ vista + 1 }}<template v-if="!real"> (simulado)</template></span>
      </template>
      <p v-else class="topo-vazio"><slot name="vazio">A imagem do topograma aparece aqui durante o scan.</slot></p>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { faixaDoScout, yDaPosicao } from '@/data/gama/coordenadas.js'

const props = defineProps({
  // Resultado de topogramaDoProtocolo(): { nome, AP, Perfil, candidatos } ou null (usa a imagem simulada).
  // Em candidatos, a primeira imagem que carregar é a mostrada (a imagem maior pode ainda não ter sido enviada).
  topograma: { type: Object, default: null },
  // Índices dos scouts que já têm imagem (0 = AP, 1 = Perfil, 2 = AP…).
  imagens: { type: Array, default: () => [] },
  // Fração adquirida de cada scout (0 a 1): o que falta fica coberto.
  progresso: { type: Array, default: () => [] },
  // Start/End de cada scout ({ startLoc, endLoc }): a imagem mostra só o que já foi varrido (coordenadas.js).
  faixas: { type: Array, default: () => [] },
  // Nome do ponto zero (ex.: 'Linha orbitomeatal (OM)'), mostrado na linha do zero.
  referencia: { type: String, default: '' },
  vista: { type: Number, default: null },
  // Marcação editável { x, y, w, h } em frações da imagem; null = sem marcação.
  marcacao: { type: Object, default: null },
  // Textos das bordas da marcação, ex.: { topo: 'S80.00', base: 'I40.00' }.
  rotulos: { type: Object, default: null },
  // Linha horizontal { x, y, w } (Bolus Tracking); null = sem linha.
  linha: { type: Object, default: null },
  rotuloLinha: { type: String, default: '' }
})
const emit = defineEmits(['update:vista', 'update:marcacao', 'update:linha', 'calibracao'])

const BASE_URL = import.meta.env.BASE_URL
const ALCAS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
const MIN = 0.05

const vistaDe = (i) => (i % 2 === 0 ? 'AP' : 'Perfil')
const vistaAtual = computed(() => vistaDe(props.vista ?? 0))
// Índice da imagem tentada em cada vista; quando um arquivo não carrega, passa para o próximo candidato.
const tentativa = reactive({ AP: 0, Perfil: 0 })
const candidatosDa = (v) => props.topograma?.candidatos?.[v] || (props.topograma?.[v] ? [{ url: props.topograma[v], nome: props.topograma.nome }] : [])
const imagemAtual = computed(() => candidatosDa(vistaAtual.value)[tentativa[vistaAtual.value]] || {})
const real = computed(() => !!imagemAtual.value.url)
function proximaImagem() { tentativa[vistaAtual.value]++ }
watch(() => props.topograma?.chave, () => { tentativa.AP = 0; tentativa.Perfil = 0 })
const revelado = computed(() => props.progresso[props.vista] ?? 1)
// Calibração da imagem mostrada ({ zero, alturaMm }): liga a posição da mesa (mm) à altura na imagem.
const calib = computed(() => (real.value ? imagemAtual.value.calib || null : null))
watch(calib, (c) => emit('calibracao', { vista: vistaAtual.value, calib: c }), { immediate: true })
const limitar01 = (v) => Math.min(1, Math.max(0, v))
const yZero = computed(() => {
  const y = calib.value ? yDaPosicao(0, calib.value) : null
  return y !== null && y >= 0 && y <= 1 ? y : null
})
// Parte da imagem já varrida pelo scout da vista: do Start até o ponto atual (fração revelada).
const faixaVisivel = computed(() => {
  const f = faixaDoScout(props.faixas[props.vista ?? 0])
  if (!f || !calib.value) return revelado.value < 1 ? { topo: 0, base: revelado.value } : null
  const atual = f.inicio + (f.fim - f.inicio) * revelado.value
  const y1 = yDaPosicao(f.inicio, calib.value), y2 = yDaPosicao(atual, calib.value)
  return { topo: limitar01(Math.min(y1, y2)), base: limitar01(Math.max(y1, y2)) }
})
const pct = (v) => `${(v * 100).toFixed(3)}%`

// ── tamanho do quadro: a imagem inteira cabe na área, e a marcação fica sobre a imagem (não sobre as bordas pretas) ──
const area = ref(null)
const quadro = ref(null)
const tam = reactive({ w: 0, h: 0 })
const proporcoes = reactive({})
function guardarProporcao(ev) {
  const { naturalWidth: w, naturalHeight: h } = ev.target
  if (w && h) proporcoes[vistaAtual.value] = w / h
}
const proporcao = computed(() => {
  if (!real.value) return vistaAtual.value === 'AP' ? 0.5 : 100 / 220
  return proporcoes[vistaAtual.value] || 0.5
})
const estiloQuadro = computed(() => {
  const livreW = Math.max(0, tam.w - 8), livreH = Math.max(0, tam.h - 26)
  if (!livreW || !livreH) return {}
  let w = livreW, h = livreW / proporcao.value
  if (h > livreH) { h = livreH; w = h * proporcao.value }
  return { width: `${w}px`, height: `${h}px`, left: `${4 + (livreW - w) / 2}px`, top: `${4 + (livreH - h) / 2}px` }
})
let observador = null
onMounted(() => {
  observador = new ResizeObserver(([e]) => { tam.w = e.contentRect.width; tam.h = e.contentRect.height })
  if (area.value) observador.observe(area.value)
})
onUnmounted(() => { observador?.disconnect(); pararArraste() })

// ── arrastar e redimensionar a marcação ──
const limitar = (v, min, max) => Math.min(max, Math.max(min, v))
let arraste = null
function iniciar(ev, modo) {
  if (!props.marcacao || !quadro.value) return
  ev.preventDefault()
  const r = quadro.value.getBoundingClientRect()
  arraste = { modo, x0: ev.clientX, y0: ev.clientY, larg: r.width, alt: r.height, ini: { ...props.marcacao } }
  window.addEventListener('pointermove', mover)
  window.addEventListener('pointerup', pararArraste)
  window.addEventListener('pointercancel', pararArraste)
}
function mover(ev) {
  if (!arraste) return
  const { modo, ini } = arraste
  emit('update:marcacao', aplicar(modo, ini, (ev.clientX - arraste.x0) / arraste.larg, (ev.clientY - arraste.y0) / arraste.alt))
}
function aplicar(modo, ini, dx, dy) {
  let { x, y, w, h } = ini
  if (modo === 'mover') return { x: limitar(x + dx, 0, 1 - w), y: limitar(y + dy, 0, 1 - h), w, h }
  if (modo.includes('w')) { const nx = limitar(x + dx, 0, x + w - MIN); w += x - nx; x = nx }
  if (modo.includes('e')) w = limitar(w + dx, MIN, 1 - x)
  if (modo.includes('n')) { const ny = limitar(y + dy, 0, y + h - MIN); h += y - ny; y = ny }
  if (modo.includes('s')) h = limitar(h + dy, MIN, 1 - y)
  return { x, y, w, h }
}
function pararArraste() {
  arraste = null
  window.removeEventListener('pointermove', mover)
  window.removeEventListener('pointerup', pararArraste)
  window.removeEventListener('pointercancel', pararArraste)
}
// Teclado: setas movem 1%; Shift + setas aumentam/diminuem (cima/baixo = altura, esquerda/direita = largura).
function teclado(ev) {
  const passo = 0.01
  const d = { ArrowUp: [0, -passo], ArrowDown: [0, passo], ArrowLeft: [-passo, 0], ArrowRight: [passo, 0] }[ev.key]
  if (!d || !props.marcacao) return
  ev.preventDefault()
  emit('update:marcacao', ev.shiftKey ? aplicar(d[1] ? 's' : 'e', props.marcacao, d[0], d[1]) : aplicar('mover', props.marcacao, d[0], d[1]))
}

// ── linha do Bolus Tracking: move em x/y, muda só o comprimento; nunca inclina ──
let arrasteLinha = null
function iniciarLinha(ev, modo) {
  if (!props.linha || !quadro.value) return
  ev.preventDefault()
  const r = quadro.value.getBoundingClientRect()
  arrasteLinha = { modo, x0: ev.clientX, y0: ev.clientY, larg: r.width, alt: r.height, ini: { ...props.linha } }
  window.addEventListener('pointermove', moverLinha)
  window.addEventListener('pointerup', pararLinha)
  window.addEventListener('pointercancel', pararLinha)
}
function aplicarLinha(modo, ini, dx, dy) {
  let { x, y, w } = ini
  if (modo === 'mover') return { x: limitar(x + dx, 0, 1 - w), y: limitar(y + dy, 0, 1), w }
  if (modo === 'w') { const nx = limitar(x + dx, 0, x + w - MIN); w += x - nx; x = nx }
  if (modo === 'e') w = limitar(w + dx, MIN, 1 - x)
  return { x, y, w }
}
function moverLinha(ev) {
  if (!arrasteLinha) return
  const { modo, ini } = arrasteLinha
  emit('update:linha', aplicarLinha(modo, ini, (ev.clientX - arrasteLinha.x0) / arrasteLinha.larg, (ev.clientY - arrasteLinha.y0) / arrasteLinha.alt))
}
function pararLinha() {
  arrasteLinha = null
  window.removeEventListener('pointermove', moverLinha)
  window.removeEventListener('pointerup', pararLinha)
  window.removeEventListener('pointercancel', pararLinha)
}
function tecladoLinha(ev) {
  const passo = 0.01
  const d = { ArrowUp: [0, -passo], ArrowDown: [0, passo], ArrowLeft: [-passo, 0], ArrowRight: [passo, 0] }[ev.key]
  if (!d || !props.linha) return
  ev.preventDefault()
  if (ev.shiftKey && d[0]) emit('update:linha', aplicarLinha('e', props.linha, d[0], 0))
  else if (!ev.shiftKey) emit('update:linha', aplicarLinha('mover', props.linha, d[0], d[1]))
}
onUnmounted(pararLinha)
</script>

<style scoped>
.topo-panel { padding: 6px; }
.topo-cab { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
.topo-abas { display: flex; gap: 4px; justify-content: center; }
.topo-abas button { padding: 2px 10px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 4px; cursor: pointer; font-size: 12px; }
.topo-abas button.ativo { background: #f39c12; color: #000; font-weight: bold; }
/* A área tem altura própria (a da linha): a imagem se ajusta a ela e não estica o painel. */
.topo-imagem { position: relative; flex: 1 1 0; min-height: 0; background: #000; border-radius: 4px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.topo-quadro { position: absolute; }
.topo-img { width: 100%; height: 100%; object-fit: contain; display: block; user-select: none; -webkit-user-drag: none; }
.topo-simulado { object-fit: cover; object-position: center; filter: grayscale(1) contrast(1.4) brightness(.95); }
.topo-cortina { position: absolute; left: 0; right: 0; background: #000; transition: top .1s linear, height .1s linear; }
.linha-zero { position: absolute; left: 0; right: 0; border-top: 1px dashed rgba(255, 214, 0, .75); pointer-events: none; }
.linha-zero span { position: absolute; right: 4px; top: 1px; padding: 0 4px; background: rgba(0,0,0,.65); color: #ffd600; font-size: 10px; font-family: monospace; white-space: nowrap; }
.topo-legenda { position: absolute; bottom: 3px; left: 0; right: 0; text-align: center; color: #aac4e6; font-size: 12px; pointer-events: none; }
.topo-vazio { color: #6f87a8; text-align: center; margin: 0; padding: 0 8px; }

/* Marcação do exame */
.marca { position: absolute; box-sizing: border-box; border: 2px dashed #4fe36a; background: rgba(79,227,106,.10); cursor: move; touch-action: none; }
.marca:focus-visible { outline: 2px solid #f39c12; outline-offset: 2px; }
.marca-rotulo { position: absolute; left: 2px; padding: 0 4px; background: rgba(0,0,0,.7); color: #4fe36a; font-size: 11px; font-family: monospace; white-space: nowrap; pointer-events: none; }
.marca-rotulo-topo { top: 2px; }
.marca-rotulo-base { bottom: 2px; }
.alca { position: absolute; width: 12px; height: 12px; background: #4fe36a; border: 1px solid #0b2c5d; border-radius: 2px; touch-action: none; }
.alca-n, .alca-s { left: calc(50% - 6px); cursor: ns-resize; }
.alca-e, .alca-w { top: calc(50% - 6px); cursor: ew-resize; }
.alca-n { top: -7px; } .alca-s { bottom: -7px; } .alca-e { right: -7px; } .alca-w { left: -7px; }
.alca-ne { top: -7px; right: -7px; cursor: nesw-resize; }
.alca-sw { bottom: -7px; left: -7px; cursor: nesw-resize; }
.alca-nw { top: -7px; left: -7px; cursor: nwse-resize; }
.alca-se { bottom: -7px; right: -7px; cursor: nwse-resize; }
/* Linha do Bolus Tracking (área de toque de 16 px em volta do traço) */
.linha-bolus { position: absolute; height: 16px; margin-top: -8px; cursor: move; touch-action: none; }
.linha-bolus:focus-visible { outline: 2px solid #f39c12; outline-offset: 1px; }
.linha-traco { position: absolute; left: 0; right: 0; top: 7px; border-top: 2px solid #3fd2ff; pointer-events: none; }
.linha-rotulo { position: absolute; right: 0; bottom: 12px; padding: 0 4px; background: rgba(0,0,0,.7); color: #3fd2ff; font-size: 11px; font-family: monospace; white-space: nowrap; pointer-events: none; }
.linha-ponta { position: absolute; top: 3px; width: 10px; height: 10px; background: #3fd2ff; border: 1px solid #0b2c5d; border-radius: 50%; cursor: ew-resize; touch-action: none; }
.linha-ponta-w { left: -6px; }
.linha-ponta-e { right: -6px; }
@media (pointer: coarse) { .alca { width: 20px; height: 20px; } .alca-n, .alca-s { left: calc(50% - 10px); } .alca-e, .alca-w { top: calc(50% - 10px); } }
@media (prefers-reduced-motion: reduce) { .topo-cortina { transition: none; } }
</style>
