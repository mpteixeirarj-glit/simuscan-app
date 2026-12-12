<template>
  <div class="scan-root">
    <!-- ══ TOPO ══ -->
    <div class="scan-top">
      <section class="info-panel">
        <div class="info-header">
          <span>Name: <strong>{{ patient?.name || '—' }}</strong></span>
          <span>ID: <strong>{{ patient?.id || '—' }}</strong></span>
          <span>Protocol: <strong>{{ patient?.protocol || '—' }}</strong></span>
          <span>Exam: <strong>{{ patient?.examNumber || '—' }}</strong></span>
          <span>Series: <strong>1</strong></span>
        </div>
        <div class="info-body">
          <div class="mesa-box">
            <img :src="plano.imagem" alt="Posicionamento do paciente na mesa" @error="$event.target.style.visibility = 'hidden'">
          </div>
          <div class="info-campos">
            <div class="campo">
              <span class="rotulo">Anatomical Reference</span>
              <span class="valor-caixa">{{ plano.toggles.om ? 'OM' : 'XY' }}</span>
            </div>
            <div class="campo">
              <span class="rotulo">Patient Orientation</span>
              <span class="valor">{{ plano.orientacao }}</span>
            </div>
            <div class="campo">
              <span class="rotulo">Patient Position</span>
              <span class="valor">{{ plano.posicao }}</span>
            </div>
          </div>
          <div class="info-toggles">
            <button class="tg" disabled title="Copia orientação, posição e referência anatômica da série anterior">Copy Pt.Orient. Pt.Position Anat.Ref.</button>
            <button class="tg" :class="{ ativo: toggles.autoStore }" @click="toggles.autoStore = !toggles.autoStore">Auto Store</button>
            <button class="tg" :class="{ ativo: toggles.autoPacs }" @click="toggles.autoPacs = !toggles.autoPacs">Auto Transfer PACS</button>
            <button class="tg" :class="{ ativo: toggles.doseReport }" @click="toggles.doseReport = !toggles.doseReport">Dose Report Auto Transfer PACS</button>
            <button class="tg" :class="{ ativo: toggles.doseSr }" @click="toggles.doseSr = !toggles.doseSr">Dose SR Report Auto Transfer PACS</button>
          </div>
        </div>
        <div class="series-desc">
          <span class="rotulo">Series Description</span>
          <span class="valor-linha">{{ plano.seriesDesc }}</span>
        </div>
      </section>

      <section class="rt-panel" aria-live="polite">
        <h3>Real Time Information</h3>
        <div class="rt-bloco">
          <span class="rt-titulo">Patient Handling</span>
          <div class="rt-caixa">{{ msgPaciente }}</div>
        </div>
        <div class="rt-bloco">
          <span class="rt-titulo">Scanning</span>
          <div class="rt-caixa" :class="{ alerta: estado === 'exposicao' }">{{ msgScan }}</div>
        </div>
        <div class="rt-bloco rt-timer">
          <span class="rt-titulo">Delay Timer</span>
          <div class="rt-caixa timer">{{ estado === 'prep' ? restante.toFixed(1) : '' }}</div>
        </div>
      </section>
    </div>

    <!-- ══ SCAN PROGRESS ══ -->
    <section class="progress-panel">
      <div class="progress-esq">
        <div class="progress-botoes">
          <button class="mini" disabled title="Planejamento de biópsia: não se aplica ao scout">Biopsy Rx</button>
          <button class="mini" @click="infoAberta = true">More Info</button>
        </div>
        <div class="eixo">
          <span class="eixo-rotulo">Seconds</span>
          <div class="eixo-linha">
            <span class="eixo-0">0</span>
            <span class="eixo-fim">{{ escala }}</span>
          </div>
        </div>
        <div class="barras">
          <div v-for="(s, i) in series" :key="s.id" class="barra-trilho" :class="{ atual: i === atual && emAndamento }">
            <div class="barra-plano" :style="{ width: (duracao(s) / escala * 100) + '%' }"></div>
            <div class="barra-feito" :style="{ width: (duracao(s) * progresso[i] / escala * 100) + '%' }" :class="{ raio: i === atual && estado === 'exposicao' }"></div>
          </div>
        </div>
      </div>
      <div class="progress-dir">
        <h3>Scan Progress</h3>
        <table class="tabela">
          <thead>
            <tr><th>Number</th><th>Type</th><th>kV</th><th>mA</th><th>Plane</th><th>Start</th><th>End</th></tr>
          </thead>
          <tbody>
            <tr v-for="(s, i) in series" :key="s.id" :class="{ atual: i === atual && emAndamento, feito: progresso[i] >= 1 }">
              <td>{{ i + 1 }}</td><td>{{ s.scanType }}</td><td>{{ s.kv }}</td><td>{{ s.ma }}</td>
              <td>{{ s.scoutPlane }}</td><td>{{ s.startLoc }}</td><td>{{ s.endLoc }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ══ AÇÕES ══ -->
    <div class="acoes">
      <button class="acao" :disabled="emAndamento" @click="confirmarFim = true">End Exam</button>
      <button class="acao" disabled title="Próxima etapa do simulador (prescrição das séries a partir do scout): em breve">Next Series</button>
      <button class="acao" :disabled="!concluido" title="Repete a última série do scout" @click="repetirUltima">Repeat Series</button>
      <button class="acao" :disabled="!concluido || series.length >= 4" title="Adiciona mais uma série igual à última e a adquire" @click="maisUma">One More</button>
      <button class="acao" :disabled="!concluido" title="Repete todas as séries do scout" @click="repetirGrupo">Repeat Last Group</button>
      <div class="disparo-wrap">
        <button
          class="disparo"
          :class="{ ativo: estado === 'exposicao', pausado: estado === 'pausado' }"
          :disabled="concluido"
          :aria-label="rotuloDisparo"
          :title="rotuloDisparo"
          @click="acionarDisparo"
        >
          <svg viewBox="0 0 40 40" class="trefoil" aria-hidden="true">
            <circle cx="20" cy="20" r="19" fill="#f5d000" stroke="#222" stroke-width="1.5"/>
            <circle cx="20" cy="20" r="3.4" fill="#222"/>
            <path v-for="ang in [0, 120, 240]" :key="ang" :transform="`rotate(${ang} 20 20)`" d="M20 15.2 L14.2 5.2 A16 16 0 0 1 25.8 5.2 Z" fill="#222"/>
          </svg>
          <svg viewBox="0 0 30 24" class="seta" aria-hidden="true"><path d="M2 12 H18 M11 4 L19 12 L11 20" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <span class="disparo-rotulo">{{ rotuloDisparo }}</span>
      </div>
      <button class="acao icone" disabled title="Graphic Rx: em breve">
        <svg viewBox="0 0 32 24" aria-hidden="true"><rect x="2" y="2" width="28" height="20" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 8H30M2 14H30M10 2V22M20 2V22" stroke="currentColor" stroke-width="1.5"/></svg>
      </button>
    </div>

    <div class="status">
      <span class="relogio">{{ relogio }}</span>
      <span class="status-msg">{{ msgStatus }}</span>
    </div>

    <!-- ══ MORE INFO ══ -->
    <div v-if="infoAberta" class="modal-fundo" @click.self="infoAberta = false">
      <div class="modal-caixa" role="dialog" aria-labelledby="info-titulo">
        <h3 id="info-titulo">Scan Information</h3>
        <table class="tabela tabela-info">
          <thead><tr><th>#</th><th>Plane</th><th>kV</th><th>mA</th><th>Start</th><th>End</th><th>Length</th><th>Time</th><th>Prep Delay</th><th>Voice Pre / Post</th><th>WW/WL</th></tr></thead>
          <tbody>
            <tr v-for="(s, i) in series" :key="s.id">
              <td>{{ i + 1 }}</td><td>{{ s.scoutPlane }}°</td><td>{{ s.kv }}</td><td>{{ s.ma }}</td><td>{{ s.startLoc }}</td><td>{{ s.endLoc }}</td>
              <td>{{ comprimento(s).toFixed(0) }} mm</td><td>{{ duracao(s).toFixed(1) }} s</td><td>{{ prepDelay(s).toFixed(1) }} s</td>
              <td>{{ vozTexto(s) }}</td><td>{{ s.wwwl }}</td>
            </tr>
          </tbody>
        </table>
        <p class="modal-nota">Tempo de cada scout calculado pelo comprimento da varredura a {{ VELOCIDADE_MESA }} mm/s (valor didático). O Prep Delay vem do Preset Delay Time do comando de voz da série.</p>
        <button class="acao" @click="infoAberta = false">Close</button>
      </div>
    </div>

    <ConfirmModal
      :visible="confirmarFim"
      message="Encerrar o exame e voltar à tela inicial?"
      @confirm="encerrar"
      @cancel="confirmarFim = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import ConfirmModal from '@/components/gama/ConfirmModal.vue'
import { falarComando, nomeComando } from '@/data/gama/comandosVoz.js'

const props = defineProps({
  patient: { type: Object, default: null },
  plano: { type: Object, required: true }
})
const emit = defineEmits(['end-exam'])

const BASE_URL = import.meta.env.BASE_URL
const VELOCIDADE_MESA = 100
const PAUSA_MESA = 2
const TICK = 0.1

const series = ref(props.plano.series.map(s => ({ ...s, voz: s.voz ? { ...s.voz } : null })))
const toggles = reactive({ ...props.plano.toggles })
const progresso = ref(series.value.map(() => 0))

// estados: pronto | prep | exposicao | movendo | pausado | concluido
const estado = ref('pronto')
const estadoAntesPausa = ref('')
const atual = ref(0)
const restante = ref(0)
const infoAberta = ref(false)
const confirmarFim = ref(false)

const emAndamento = computed(() => ['prep', 'exposicao', 'movendo', 'pausado'].includes(estado.value))
const concluido = computed(() => estado.value === 'concluido')

const loc = (txt) => {
  const m = /^([SI])\s*(-?\d+(?:\.\d+)?)/i.exec(String(txt || '').trim())
  if (!m) return 0
  return (m[1].toUpperCase() === 'S' ? 1 : -1) * parseFloat(m[2])
}
const comprimento = (s) => Math.abs(loc(s.startLoc) - loc(s.endLoc))
const duracao = (s) => Math.min(10, Math.max(1, comprimento(s) / VELOCIDADE_MESA))
const prepDelay = (s) => (s.voz && s.voz.pre ? Number(s.voz.delay) || 0 : 0)
const vozTexto = (s) => s.voz && (s.voz.pre || s.voz.pos)
  ? `${nomeComando(s.voz.pre) || '—'} / ${nomeComando(s.voz.pos) || '—'}`
  : 'N'
const escala = computed(() => Math.max(10, Math.ceil(Math.max(...series.value.map(duracao)))))

const rotuloDisparo = computed(() => {
  if (estado.value === 'pausado') return 'Resume'
  if (emAndamento.value) return 'Pause'
  return 'Start Scan'
})

const proximaPendente = () => progresso.value.findIndex(p => p < 1)

const msgPaciente = computed(() => {
  const s = series.value[atual.value]
  switch (estado.value) {
    case 'pronto': return 'Position the patient at the landmark, then press [Start Scan].'
    case 'prep': return s?.voz?.pre ? `Voice: "${nomeComando(s.voz.pre)}". Patient must follow the breathing instruction.` : 'Patient must remain still.'
    case 'exposicao': return 'Patient must remain still.'
    case 'movendo': return 'Table moving to the start position of the next series.'
    case 'pausado': return 'Scan paused. Press [Resume] to continue.'
    default: return 'Scout acquisition complete. Patient may relax.'
  }
})

const msgScan = computed(() => {
  const s = series.value[atual.value]
  const total = series.value.length
  switch (estado.value) {
    case 'pronto': return `Prep Delay after [Start Scan] will be ${prepDelay(series.value[Math.max(0, proximaPendente())]).toFixed(1)} Seconds`
    case 'prep': return `Prep Delay: scanning series ${atual.value + 1} of ${total} starts in ${restante.value.toFixed(1)} s`
    case 'exposicao': return `X-RAY ON — Scout ${atual.value + 1} of ${total} · ${s.kv} kV · ${s.ma} mA · Plane ${s.scoutPlane}`
    case 'movendo': return `Moving table to ${series.value[atual.value]?.startLoc || ''}`
    case 'pausado': return 'Scan paused'
    default: return 'Scan complete'
  }
})

const msgStatus = computed(() => {
  if (estado.value === 'exposicao') return 'Exposure in progress'
  if (concluido.value) return `Scout complete: ${series.value.length} image(s) acquired`
  if (emAndamento.value) return 'Scanning'
  return 'Ready to scan'
})

// ── relógio do exame ──
const inicioExame = Date.now()
const agora = ref(Date.now())
const relogio = computed(() => {
  const seg = Math.floor((agora.value - inicioExame) / 1000)
  return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`
})

// ── áudio ──
let somRaio = null
function tocarRaio() {
  pararRaio()
  somRaio = new Audio(BASE_URL + 'sons/rx_exposicao.mp3')
  somRaio.loop = true
  somRaio.play().catch(() => {})
}
function pararRaio() {
  if (somRaio) { somRaio.pause(); somRaio = null }
}
function falar(chave, s) {
  if (chave && s?.voz) falarComando(chave, s.voz.idioma)
}

// ── máquina de estados ──
let timer = null
function iniciarSerie(i) {
  atual.value = i
  const s = series.value[i]
  restante.value = prepDelay(s)
  falar(s.voz?.pre, s)
  if (restante.value > 0) estado.value = 'prep'
  else iniciarExposicao()
}
function iniciarExposicao() {
  estado.value = 'exposicao'
  tocarRaio()
}
function fimExposicao() {
  pararRaio()
  const s = series.value[atual.value]
  falar(s.voz?.pos, s)
  const prox = proximaPendente()
  if (prox === -1) {
    estado.value = 'concluido'
  } else {
    atual.value = prox
    restante.value = PAUSA_MESA
    estado.value = 'movendo'
  }
}
function passo() {
  agora.value = Date.now()
  if (estado.value === 'prep') {
    restante.value = Math.max(0, restante.value - TICK)
    if (restante.value <= 0) iniciarExposicao()
  } else if (estado.value === 'exposicao') {
    const i = atual.value
    const p = Math.min(1, progresso.value[i] + TICK / duracao(series.value[i]))
    progresso.value[i] = p
    if (p >= 1) fimExposicao()
  } else if (estado.value === 'movendo') {
    restante.value = Math.max(0, restante.value - TICK)
    if (restante.value <= 0) iniciarSerie(atual.value)
  }
}

function acionarDisparo() {
  if (estado.value === 'pronto') {
    const i = proximaPendente()
    if (i !== -1) iniciarSerie(i)
  } else if (estado.value === 'pausado') {
    estado.value = estadoAntesPausa.value
    if (estado.value === 'exposicao') tocarRaio()
  } else if (emAndamento.value) {
    estadoAntesPausa.value = estado.value
    estado.value = 'pausado'
    pararRaio()
    window.speechSynthesis?.cancel()
  }
}

function repetirUltima() {
  progresso.value[series.value.length - 1] = 0
  atual.value = series.value.length - 1
  estado.value = 'pronto'
}
function maisUma() {
  const ultima = series.value[series.value.length - 1]
  series.value.push({ ...ultima, id: `extra-${Date.now()}`, voz: ultima.voz ? { ...ultima.voz } : null })
  progresso.value.push(0)
  atual.value = series.value.length - 1
  estado.value = 'pronto'
}
function repetirGrupo() {
  progresso.value = series.value.map(() => 0)
  atual.value = 0
  estado.value = 'pronto'
}

function encerrar() {
  confirmarFim.value = false
  emit('end-exam')
}

onMounted(() => { timer = setInterval(passo, TICK * 1000) })
onUnmounted(() => {
  clearInterval(timer)
  pararRaio()
  window.speechSynthesis?.cancel()
})
</script>

<style scoped>
.scan-root { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 8px; padding: 10px; box-sizing: border-box; color: #e8eef7; font-size: var(--gama-font, 13px); overflow: auto; }
h3 { margin: 0; color: #f39c12; font-size: 15px; }

/* topo */
.scan-top { display: flex; gap: 8px; flex: 0 0 auto; }
.info-panel, .rt-panel, .progress-panel { background: rgba(11,44,93,.55); border: 1px solid #3c6eac; border-radius: 6px; }
.info-panel { flex: 2.3; min-width: 0; padding: 8px 10px; display: flex; flex-direction: column; gap: 8px; }
.info-header { display: flex; flex-wrap: wrap; gap: 4px 18px; color: #aac4e6; }
.info-header strong { color: #f39c12; }
.info-body { display: flex; gap: 12px; align-items: stretch; }
.mesa-box { flex: 0 0 34%; max-width: 300px; background: #fff; border-radius: 4px; display: flex; align-items: center; justify-content: center; padding: 4px; }
.mesa-box img { width: 100%; max-height: 150px; object-fit: contain; }
.info-campos { display: flex; flex-direction: column; gap: 8px; min-width: 150px; }
.campo { display: flex; flex-direction: column; gap: 2px; }
.rotulo { color: #aac4e6; }
.valor { font-weight: bold; }
.valor-caixa { align-self: flex-start; min-width: 44px; text-align: center; padding: 4px 10px; background: #1c4e8c; border: 1px solid #5c8ebc; border-radius: 4px; font-weight: bold; }
.info-toggles { flex: 1; display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 6px; align-content: start; }
.tg { min-height: 52px; padding: 4px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 5px; font-size: var(--gama-font, 13px); line-height: 1.15; cursor: pointer; }
.tg.ativo { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
.tg:disabled { opacity: .55; cursor: not-allowed; }
.series-desc { display: flex; align-items: center; gap: 10px; }
.valor-linha { flex: 1; max-width: 260px; padding: 4px 8px; background: #fff; color: #000; border-radius: 4px; font-weight: bold; }

.rt-panel { flex: 1; min-width: 220px; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
.rt-panel h3 { text-align: center; }
.rt-bloco { display: flex; flex-direction: column; gap: 3px; }
.rt-titulo { text-align: center; color: #aac4e6; }
.rt-caixa { min-height: 40px; padding: 6px 8px; background: #fff; color: #102a50; border-radius: 4px; line-height: 1.3; }
.rt-caixa.alerta { background: #f5d000; color: #000; font-weight: bold; }
.rt-timer { align-items: center; }
.rt-caixa.timer { width: 90px; min-height: 28px; text-align: center; font-size: 16px; font-weight: bold; }

/* progresso */
.progress-panel { flex: 1 0 auto; min-height: 170px; display: flex; gap: 12px; padding: 8px 10px; }
.progress-esq { flex: 1.6; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.progress-botoes { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.mini { padding: 3px 12px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; font-size: var(--gama-font, 13px); cursor: pointer; }
.mini:disabled { opacity: .5; cursor: not-allowed; }
.eixo-rotulo { color: #aac4e6; }
.eixo-linha { position: relative; height: 16px; border-bottom: 2px solid #aac4e6; }
.eixo-0, .eixo-fim { position: absolute; bottom: -18px; font-size: 12px; color: #aac4e6; }
.eixo-0 { left: 0; }
.eixo-fim { right: 0; }
.barras { display: flex; flex-direction: column; gap: 14px; margin-top: 18px; }
.barra-trilho { position: relative; height: 16px; }
.barra-plano { position: absolute; inset: 0 auto 0 0; background: rgba(255,255,255,.18); border-radius: 3px; }
.barra-feito { position: absolute; inset: 0 auto 0 0; background: #4fc3f7; border-radius: 3px; transition: width .1s linear; }
.barra-feito.raio { background: #f5d000; }
.barra-trilho.atual .barra-plano { outline: 1px solid #f39c12; }

.progress-dir { flex: 1; min-width: 300px; display: flex; flex-direction: column; gap: 8px; }
.tabela { width: 100%; border-collapse: collapse; }
.tabela th { color: #aac4e6; font-weight: bold; padding: 4px 6px; text-align: center; border-bottom: 1px solid #3c6eac; }
.tabela td { padding: 6px; text-align: center; }
.tabela tr.atual td { background: rgba(243,156,18,.2); }
.tabela tr.feito td { color: #9fe3a5; }

/* ações */
.acoes { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 0 0 auto; }
.acao { min-width: 84px; min-height: 44px; padding: 6px 10px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 6px; font-size: var(--gama-font, 13px); cursor: pointer; }
.acao:hover:not(:disabled) { background: #2a5d9c; }
.acao:disabled { opacity: .45; cursor: not-allowed; }
.acao.icone { min-width: 56px; display: flex; align-items: center; justify-content: center; }
.acao.icone svg { width: 30px; height: 22px; }
.disparo-wrap { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-left: auto; }
.disparo { display: flex; align-items: center; gap: 4px; padding: 4px 10px; background: #dfe6f0; border: 2px solid #5c8ebc; border-radius: 6px; cursor: pointer; }
.disparo:disabled { opacity: .45; cursor: not-allowed; }
.disparo .trefoil { width: 40px; height: 40px; }
.disparo .seta { width: 30px; height: 24px; }
.disparo.ativo { border-color: #f5d000; box-shadow: 0 0 0 3px rgba(245,208,0,.45); }
.disparo.ativo .trefoil { animation: pisca .6s steps(2, start) infinite; }
.disparo.pausado { border-color: #f39c12; }
@keyframes pisca { to { opacity: .35; } }
.disparo-rotulo { font-weight: bold; }

.status { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; background: rgba(0,0,0,.25); border: 1px solid #3c6eac; border-radius: 4px; padding: 3px 6px; }
.relogio { background: #f5d000; color: #000; font-weight: bold; padding: 1px 14px; border-radius: 2px; font-family: monospace; font-size: 14px; }
.status-msg { color: #cfe0f5; }

/* modal */
.modal-fundo { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; padding: 16px; }
.modal-caixa { background: #0b2c5d; border: 2px solid #f39c12; border-radius: 8px; padding: 18px 20px; max-width: min(900px, 100%); max-height: 90vh; overflow: auto; display: flex; flex-direction: column; gap: 12px; align-items: center; }
.tabela-info td, .tabela-info th { white-space: nowrap; }
.modal-nota { margin: 0; color: #aac4e6; font-size: 12px; text-align: center; }

@media (prefers-reduced-motion: reduce) {
  .disparo.ativo .trefoil { animation: none; }
  .barra-feito { transition: none; }
}
</style>
