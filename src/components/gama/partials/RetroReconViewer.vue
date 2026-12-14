<template>
  <div class="gm-tela retro-viewer">
    <!-- ══ Linha superior: os mesmos 3 retângulos das outras telas do exame ══ -->
    <div class="gm-linha-superior">
      <!-- 1. Mesa (o posicionamento já foi feito na aquisição: só leitura) -->
      <PainelPosicionamento
        :cabecalho="cabecalho"
        :dir="dir"
        :pos-idx="0"
        :anat-ref="anatRef"
        :toggles="{ autoStore: true }"
        travado
      >
        <template #rodape>
          <span class="rotulo">Exam</span>
          <strong class="destaque">{{ selectedExam?.examDesc || '—' }}</strong>
        </template>
      </PainelPosicionamento>

      <!-- 2. Dados do exame e da série nova -->
      <section class="gm-caixa dados-exame">
        <h3 class="gm-caixa-titulo">Retro Recon</h3>
        <div class="linha-dado"><span class="rotulo">Exam</span><strong class="destaque">{{ selectedExam?.examDesc || '—' }}</strong></div>
        <div class="linha-dado"><span class="rotulo">Date / Time</span><strong>{{ selectedExam?.date }} {{ selectedExam?.time }}</strong></div>
        <div class="linha-dado"><span class="rotulo">Source Series</span><strong>{{ selectedSeries?.n }} · {{ selectedSeries?.desc }}</strong></div>
        <label class="linha-dado">
          <span class="rotulo">Anatomical Reference</span>
          <CampoEnter v-model="anatRef" class="campo campo-curto" rotulo="Anatomical Reference" :validar="validarAnatRef" :disabled="bloqueado" @erro="aviso = $event" />
        </label>
        <label class="linha-dado">
          <span class="rotulo">Series Description</span>
          <CampoEnter v-model="seriesDescription" class="campo" rotulo="Series Description" :validar="validarDescricao" :disabled="bloqueado" @erro="aviso = $event" />
        </label>
        <div class="linha-dado">
          <span class="rotulo">Series Number</span>
          <strong class="numero-serie">{{ seriesNumber }}</strong>
          <button class="retro-btn-toggle" :class="{ active: newSeriesActive }" :disabled="bloqueado" title="New Series Number (número de série novo): gera outro número para a série reconstruída, sem sobrescrever a original." @click="generateNewSeriesNumber">New Series Number</button>
        </div>
      </section>

      <!-- 3. Imagem da reconstrução (vídeo) e botão Recon logo abaixo -->
      <section class="gm-caixa recon-panel">
        <h3 class="gm-caixa-titulo">Recon Image</h3>
        <div ref="area" class="recon-area">
          <div ref="quadro" class="recon-quadro" :style="estiloQuadro">
            <video
              ref="videoPlayer"
              class="retro-video"
              :src="currentVideoSrc || undefined"
              preload="auto"
              muted
              playsinline
              @error="videoError = true"
              @loadeddata="aoCarregar"
              @timeupdate="aoTocar"
              @ended="aoTerminarVideo"
              v-show="temVideo"
            ></video>
            <div v-if="!temVideo" class="retro-video-placeholder">
              <span class="placeholder-icon">▶</span>
              <span class="placeholder-text">Vídeo em produção</span>
              <span class="placeholder-exam">{{ selectedExam?.examDesc }}</span>
            </div>

            <!-- Graphic Retro: círculo editável (arrastar move; a alça muda o tamanho) -->
            <div
              v-if="graphicRetro"
              class="circulo"
              :style="{ left: pct(circulo.cx - circulo.r), top: pct(circulo.cy - circulo.r), width: pct(circulo.r * 2), height: pct(circulo.r * 2) }"
              tabindex="0"
              role="slider"
              aria-label="Graphic Retro: arraste para mover o círculo; use a alça para mudar o tamanho. Setas movem; Shift + setas mudam o tamanho."
              @pointerdown="iniciarCirculo($event, 'mover')"
              @keydown="tecladoCirculo"
            >
              <span class="circulo-centro"></span>
              <span class="circulo-alca" @pointerdown.stop="iniciarCirculo($event, 'raio')"></span>
            </div>
          </div>
        </div>
        <div class="recon-status" aria-live="polite">
          <template v-if="estadoRecon === 'rodando'">
            <div class="barra"><div class="barra-feito" :style="{ width: (progresso * 100) + '%' }"></div></div>
            <span>Reconstruindo… imagem {{ imagemAtual }} de {{ totalImagens }}</span>
          </template>
          <span v-else-if="estadoRecon === 'pronto'" class="ok">✓ Recon finalizada: série {{ seriesNumber }}, {{ totalImagens }} imagens</span>
          <span v-else-if="!retroActive" class="dica">Ligue <strong>Retro</strong> para editar e reconstruir.</span>
          <span v-else class="dica">Auto View {{ autoView ? 'On: o vídeo roda durante a recon.' : 'Off: só a imagem estática.' }}</span>
        </div>
        <button class="retro-btn-recon" :disabled="bloqueado" :title="retroActive ? 'Recon (reconstruir): gera a nova série com os parâmetros da tabela.' : 'Recon (reconstruir): ligue Retro (Y) primeiro.'" @click="iniciarRecon">
          {{ estadoRecon === 'rodando' ? `Recon ${Math.round(progresso * 100)}%` : 'Recon' }}
        </button>
      </section>
    </div>

    <!-- ══ Parâmetros da reconstrução ══ -->
    <div class="retro-params-section">
      <div class="retro-params-row">
        <div class="retro-table-wrap" :class="{ desligada: !retroActive }">
          <div class="retro-table-preheader">
            <div class="retro-th vazio" v-for="n in 13" :key="'sp1-'+n"></div>
            <div class="retro-axial-tab">
              <img v-show="!axialImgError" :src="BASE_URL + 'imagens/abd_recon.png'" alt="Corte Axial TC" class="retro-axial-img" @error="axialImgError = true">
            </div>
            <div class="retro-th vazio" v-for="n in 3" :key="'sp2-'+n"></div>
          </div>

          <div class="retro-table-header">
            <div class="retro-th th-retro">Retro</div>
            <div class="retro-th">Scan Type</div>
            <div class="retro-th">Retro Start</div>
            <div class="retro-th">Retro End</div>
            <div class="retro-th">No. of Images</div>
            <div class="retro-th">Thick (mm)</div>
            <div class="retro-th">Interval</div>
            <div class="retro-th">Time</div>
            <div class="retro-th">Gantry Tilt</div>
            <div class="retro-th">SFOV</div>
            <div class="retro-th">DFOV (cm)</div>
            <div class="retro-th">R/L Center (mm)</div>
            <div class="retro-th">A/P Center (mm)</div>
            <div class="retro-th">Recon Type</div>
            <div class="retro-th">Matrix Size</div>
            <div class="retro-th">Recon Option</div>
            <div class="retro-th">Graphic Retro</div>
            <div class="retro-th">Auto View</div>
          </div>

          <div class="retro-table-values">
            <div class="retro-td">
              <button
                class="retro-btn-toggle"
                :class="{ active: retroActive }"
                :aria-pressed="retroActive"
                :disabled="estadoRecon === 'rodando'"
                title="Liga a edição dos parâmetros e o botão Recon"
                @click="retroActive = !retroActive"
              >{{ retroActive ? 'Y' : 'N' }}</button>
            </div>
            <div class="retro-td"><span class="retro-param-text">Helical Plus</span></div>
            <div class="retro-td"><CampoEnter v-model="retroStart" class="retro-param-input" rotulo="Retro Start" :validar="validarLocal" :disabled="bloqueado" @erro="aviso = $event" @update:model-value="recalcImages" /></div>
            <div class="retro-td"><CampoEnter v-model="retroEnd" class="retro-param-input" rotulo="Retro End" :validar="validarLocal" :disabled="bloqueado" @erro="aviso = $event" @update:model-value="recalcImages" /></div>
            <div class="retro-td"><span class="retro-param-text">{{ noOfImages }}</span></div>
            <div class="retro-td">
              <select class="retro-param-select" v-model="thick" :disabled="bloqueado" aria-label="Thick (mm)" @change="recalcImages">
                <option>0.6</option><option>1.25</option><option>2.5</option>
                <option>3.75</option><option>5.0</option><option>10.0</option>
              </select>
            </div>
            <div class="retro-td"><span class="retro-param-text">1.250</span></div>
            <div class="retro-td"><span class="retro-param-text">7.5</span></div>
            <div class="retro-td"><CampoEnter v-model="gantryTilt" class="retro-param-input" rotulo="Gantry Tilt" :validar="validarTilt" :disabled="bloqueado" @erro="aviso = $event" /></div>
            <div class="retro-td">
              <select class="retro-param-select" v-model="sfov" :disabled="bloqueado" aria-label="SFOV">
                <option v-for="o in SFOVS" :key="o">{{ o }}</option>
              </select>
            </div>
            <div class="retro-td"><CampoEnter v-model="dfov" class="retro-param-input" rotulo="DFOV (cm)" :validar="validarDfov" :disabled="bloqueado" @erro="aviso = $event" /></div>
            <div class="retro-td"><CampoEnter v-model="rlCenter" class="retro-param-input" rotulo="R/L Center (mm)" :validar="validarCentro('R', 'L')" :disabled="bloqueado" @erro="aviso = $event" /></div>
            <div class="retro-td"><CampoEnter v-model="apCenter" class="retro-param-input" rotulo="A/P Center (mm)" :validar="validarCentro('A', 'P')" :disabled="bloqueado" @erro="aviso = $event" /></div>
            <div class="retro-td">
              <select class="retro-param-select" v-model="reconType" :disabled="bloqueado" aria-label="Recon Type">
                <option v-for="o in RECON_TYPES" :key="o">{{ o }}</option>
              </select>
            </div>
            <div class="retro-td"><span class="retro-param-text">512</span></div>
            <div class="retro-td">
              <button class="retro-btn-toggle" :disabled="bloqueado" title="Recon Option (opções de reconstrução): filtro, kernel, janela/centro e filtro de ruído." @click="abrirReconOptions">{{ reconType }} {{ reconOpts.janela }}/{{ reconOpts.center }} {{ reconOpts.filtroRuido }}</button>
            </div>
            <div class="retro-td">
              <button class="retro-btn-toggle" :class="{ active: graphicRetro }" :aria-pressed="graphicRetro" :disabled="bloqueado" title="Graphic Retro (retro gráfico): mostra um círculo sobre a imagem para marcar a região da reconstrução." @click="graphicRetro = !graphicRetro">
                {{ graphicRetro ? 'Y' : 'N' }}
              </button>
            </div>
            <div class="retro-td">
              <button
                class="retro-btn-toggle"
                :class="{ active: autoView }"
                :aria-pressed="autoView"
                :disabled="bloqueado"
                title="On: o vídeo roda durante a reconstrução. Off: só a imagem estática e um aviso no fim."
                @click="autoView = !autoView"
              >{{ autoView ? 'On' : 'Off' }}</button>
            </div>
          </div>
        </div>
      </div>
      <p class="dica-campo">
        <span v-if="aviso" class="aviso-campo" role="alert">⚠ {{ aviso }}</span>
        <span v-else-if="retroActive">Caixas de texto: digite e tecle <kbd>Enter</kbd> para aceitar (<kbd>Esc</kbd> desfaz).</span>
        <span v-else>Retro desligado (N): ligue em <strong>Y</strong> para editar os parâmetros e habilitar o Recon.</span>
      </p>
    </div>

    <!-- ══ Barra inferior ══ -->
    <div class="retro-bottom-bar">
      <button class="retro-btn-quit" title="Quit (sair): fecha o Retro Recon e volta à tela inicial." @click="handleQuit">Quit</button>
      <button class="retro-btn-action" title="List Exams (lista de exames): volta para a lista de exames e séries." @click="handleListExams">List Exams</button>
    </div>

    <!-- MODAL: Recon Options (edita uma cópia: Enter aceita só a caixa; OK aplica, Cancel descarta) -->
    <div v-if="reconOptsRascunho" class="retro-modal" @click.self="reconOptsRascunho = null">
      <div class="retro-modal-box" role="dialog" aria-labelledby="recon-opt-titulo">
        <h3 id="recon-opt-titulo">Recon Options</h3>
        <label class="recon-opt-row">
          <span class="recon-opt-label">Filtro (Recon Type)</span>
          <select class="recon-opt-input" v-model="reconOptsRascunho.reconType">
            <option v-for="o in RECON_TYPES" :key="o">{{ o }}</option>
          </select>
        </label>
        <label class="recon-opt-row">
          <span class="recon-opt-label">Kernel</span>
          <select class="recon-opt-input" v-model="reconOptsRascunho.kernel">
            <option v-for="o in KERNELS" :key="o">{{ o }}</option>
          </select>
        </label>
        <label class="recon-opt-row">
          <span class="recon-opt-label">Janela (WW)</span>
          <CampoEnter v-model="reconOptsRascunho.janela" class="recon-opt-input" rotulo="Janela (WW)" :validar="validarInteiro(1, 4000)" @erro="avisoModal = $event" />
        </label>
        <label class="recon-opt-row">
          <span class="recon-opt-label">Center (WL)</span>
          <CampoEnter v-model="reconOptsRascunho.center" class="recon-opt-input" rotulo="Center (WL)" :validar="validarInteiro(-1000, 3000)" @erro="avisoModal = $event" />
        </label>
        <label class="recon-opt-row">
          <span class="recon-opt-label">Filtro de Ruído</span>
          <CampoEnter v-model="reconOptsRascunho.filtroRuido" class="recon-opt-input" rotulo="Filtro de Ruído" :validar="validarRuido" @erro="avisoModal = $event" />
        </label>
        <div class="recon-opt-row">
          <span class="recon-opt-label">Ativo</span>
          <button class="retro-btn-toggle" :class="{ active: reconOptsRascunho.ativo }" title="Ativo (Y/N): liga ou desliga estas opções de reconstrução." @click="reconOptsRascunho.ativo = !reconOptsRascunho.ativo">
            {{ reconOptsRascunho.ativo ? 'Y' : 'N' }}
          </button>
        </div>
        <p v-if="avisoModal" class="aviso-campo" role="alert">⚠ {{ avisoModal }}</p>
        <div class="retro-modal-acoes">
          <button class="retro-btn-modal" title="OK: aplica as opções de reconstrução e fecha o quadro." @click="aplicarReconOptions">OK</button>
          <button class="retro-btn-modal" title="Cancel (cancelar): fecha sem mudar as opções." @click="reconOptsRascunho = null">Cancel</button>
        </div>
      </div>
    </div>

    <!-- MODAL: recon finalizada (Auto View Off) -->
    <div v-if="alertaFim" class="retro-modal" @click.self="alertaFim = false">
      <div class="retro-modal-box" role="alertdialog" aria-labelledby="recon-fim-titulo">
        <h3 id="recon-fim-titulo">Recon finalizada</h3>
        <p>Série <strong>{{ seriesNumber }}</strong> ({{ seriesDescription }}): {{ totalImagens }} imagens reconstruídas com {{ reconType }} / {{ reconOpts.kernel }}, DFOV {{ dfov }} cm.</p>
        <p class="nota">Auto View está Off, por isso a reconstrução não foi mostrada. Ligue Auto View (On) para acompanhar o vídeo durante a recon.</p>
        <div class="retro-modal-acoes">
          <button class="retro-btn-modal" title="Fecha o aviso." @click="alertaFim = false">OK</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import '@/assets/css/gama-tela.css'
import PainelPosicionamento from '@/components/gama/PainelPosicionamento.vue'
import CampoEnter from '@/components/gama/CampoEnter.vue'
import { urlDoVideo } from '@/data/gama/videos.js'
import { SFOVS, RECON_TYPES, KERNELS } from '@/data/gama/reconstrucao.js'
import { lerLocal, formatarLocal } from '@/data/gama/posicionamento.js'
import { retroReconState } from '@/stores/retroReconState.js'

const emit = defineEmits(['back', 'quit'])

const BASE_URL = import.meta.env.BASE_URL

const selectedExam   = computed(() => retroReconState.selectedExam)
const selectedSeries = computed(() => retroReconState.selectedSeries)
const tipo = computed(() => selectedExam.value?.examType)

// ── Padrões por tipo de exame (SFOV e Kernel do protocolo; membros inferiores entram pelos pés) ──
const SFOV_DO_TIPO = {
  cranio: 'Head', face: 'Head', pescoco: 'Head',
  torax: 'Large Body', abd_sc: 'Large Body', abd_cc: 'Large Body', bacia: 'Large Body',
  col_cerv: 'Medium Body', col_dors: 'Medium Body', col_lomb: 'Medium Body',
  joelho: 'Small Body', tornozelo: 'Small Body', pe: 'Small Body'
}
const TIPOS_CABECA = ['cranio', 'face', 'pescoco']
const TIPOS_PES = ['joelho', 'tornozelo', 'pe']
const dir = computed(() => (TIPOS_PES.includes(tipo.value) ? 'FF' : 'HF'))

const cabecalho = computed(() => [
  { rotulo: 'Name', valor: selectedExam.value?.patientName },
  { rotulo: 'ID', valor: selectedExam.value?.patientId },
  { rotulo: 'Exam', valor: selectedExam.value?.examNum },
  { rotulo: 'Series', valor: seriesNumber.value }
])

// ── Estado ──
const retroActive = ref(false)        // Retro (Y/N): liga edição e Recon
const autoView = ref(false)           // Auto View Off/On
const graphicRetro = ref(false)
const seriesNumber = ref('')
const newSeriesActive = ref(false)
const anatRef = ref('XY')
const seriesDescription = ref('')
const retroStart = ref('I47.75')
const retroEnd = ref('I519.00')
const noOfImages = ref('')
const thick = ref('1.25')
const gantryTilt = ref('S0.0')
const sfov = ref(SFOV_DO_TIPO[tipo.value] || 'Large Body')
const dfov = ref('37.5')
const rlCenter = ref('R3.4')
const apCenter = ref('P35.6')
const reconType = ref('Standard')
const reconOpts = reactive({ kernel: TIPOS_CABECA.includes(tipo.value) ? 'Head Standard' : 'Body Standard', janela: 400, center: 40, filtroRuido: 'SS30', ativo: false })
const aviso = ref('')
const axialImgError = ref(false)

const estadoRecon = ref('parado')     // parado | rodando | pronto
const bloqueado = computed(() => !retroActive.value || estadoRecon.value === 'rodando')

// ── Validação das caixas (Enter aceita) ──
function validarLocal(t) {
  const m = /^([SI])\s*(\d+(?:[.,]\d+)?)$/i.exec(String(t).trim())
  if (!m) return { erro: 'use S ou I seguido da posição em mm (ex.: I47.75)' }
  const mm = parseFloat(m[2].replace(',', '.'))
  if (mm > 2000) return { erro: 'posição até 2000 mm' }
  return { valor: formatarLocal(m[1].toUpperCase() === 'S' ? mm : -mm) }
}
function validarTilt(t) {
  const m = /^([SI])\s*(\d+(?:[.,]\d+)?)$/i.exec(String(t).trim())
  if (!m) return { erro: 'use S ou I seguido do ângulo (ex.: S0.0 ou I12)' }
  const g = parseFloat(m[2].replace(',', '.'))
  if (g > 30) return { erro: 'inclinação de 0 a 30°' }
  return { valor: `${m[1].toUpperCase()}${g.toFixed(1)}` }
}
function validarDfov(t) {
  const n = Number(String(t).trim().replace(',', '.'))
  if (!Number.isFinite(n) || String(t).trim() === '') return { erro: 'digite um número em cm' }
  if (n < 5 || n > 50) return { erro: 'use um valor entre 5 e 50 cm' }
  return { valor: n.toFixed(1) }
}
const validarCentro = (a, b) => (t) => {
  const m = new RegExp(`^([${a}${b}])\\s*(\\d+(?:[.,]\\d+)?)$`, 'i').exec(String(t).trim())
  if (!m) return { erro: `use ${a} ou ${b} seguido da distância em mm (ex.: ${a}3.4)` }
  const mm = parseFloat(m[2].replace(',', '.'))
  if (mm > 250) return { erro: 'distância até 250 mm' }
  return { valor: `${m[1].toUpperCase()}${mm.toFixed(1)}` }
}
function validarAnatRef(t) {
  const v = String(t).trim().toUpperCase()
  return /^[A-Z0-9]{1,4}$/.test(v) ? { valor: v } : { erro: 'de 1 a 4 letras ou números (ex.: XY, OM)' }
}
function validarDescricao(t) {
  const v = String(t).trim()
  return v && v.length <= 40 ? { valor: v } : { erro: 'de 1 a 40 caracteres' }
}

function generateNewSeriesNumber() {
  seriesNumber.value = String(Math.floor(Math.random() * 900) + 100)
  newSeriesActive.value = true
}
function recalcImages() {
  const t = parseFloat(thick.value) || 1.25
  const calc = Math.round(Math.abs(lerLocal(retroEnd.value) - lerLocal(retroStart.value)) / t)
  noOfImages.value = String(Math.min(Math.max(calc, 1), 999)).padStart(3, '0')
}
const totalImagens = computed(() => Number(noOfImages.value) || 0)

// ── Recon Options ──
const reconOptsRascunho = ref(null)
const avisoModal = ref('')
function abrirReconOptions() { avisoModal.value = ''; reconOptsRascunho.value = { ...reconOpts, reconType: reconType.value } }
const validarInteiro = (min, max) => (t) => {
  const n = Number(String(t).trim())
  if (String(t).trim() === '' || !Number.isInteger(n)) return { erro: 'digite um número inteiro' }
  if (n < min || n > max) return { erro: `use de ${min} a ${max}` }
  return { valor: n }
}
function validarRuido(t) {
  const v = String(t).trim().toUpperCase()
  return /^[A-Z0-9]{1,6}$/.test(v) ? { valor: v } : { erro: 'de 1 a 6 letras ou números (ex.: SS30)' }
}
function aplicarReconOptions() {
  const { reconType: rt, ...resto } = reconOptsRascunho.value
  Object.assign(reconOpts, resto)
  reconType.value = rt
  reconOptsRascunho.value = null
}

// ── Vídeo (por tipo de exame e, quando houver, pela série escolhida) ──
const VIDEO_MAP = {
  cranio: 'cranioSemContraste',
  face: 'spn',
  torax: { 1: 'mediastinoTx', 2: 'pulmaoTx' },
  abd_sc: 'abdplvSemContraste',
  abd_cc: { 1: 'abdplvSemContraste', 3: 'abdplvPortal', 4: 'abdplvTardia' }
}
const currentVideoSrc = computed(() => {
  const m = VIDEO_MAP[tipo.value]
  return urlDoVideo(typeof m === 'object' ? m?.[selectedSeries.value?.n] : m)
})
const videoPlayer = ref(null)
const videoError = ref(false)
const temVideo = computed(() => !!currentVideoSrc.value && !videoError.value)
watch(currentVideoSrc, () => { videoError.value = false })
function aoCarregar() {
  videoError.value = false
  // Auto View Off (ou antes da recon): imagem estática no primeiro corte.
  if (estadoRecon.value !== 'rodando' && videoPlayer.value) videoPlayer.value.currentTime = 0
}

// ── Recon ──
const progresso = ref(0)
const alertaFim = ref(false)
const imagemAtual = computed(() => Math.max(1, Math.round(progresso.value * totalImagens.value)))
let timerRecon = null
let reconPeloVideo = false
function iniciarRecon() {
  if (bloqueado.value) return
  pararTimer()
  progresso.value = 0
  alertaFim.value = false
  estadoRecon.value = 'rodando'
  const v = videoPlayer.value
  const pronto = () => v && v.readyState >= 1 && Number.isFinite(v.duration)
  reconPeloVideo = false
  if (autoView.value && temVideo.value && v) {
    // Auto View On: o vídeo roda junto com a reconstrução. Se ainda não carregou, espera (até 8 s).
    if (pronto()) tocarRecon(v)
    else esperarVideo(v, () => tocarRecon(v), () => simular(4))
  } else {
    simular(temVideo.value && pronto() ? v.duration : 4)
  }
}
function tocarRecon(v) {
  if (estadoRecon.value !== 'rodando') return
  reconPeloVideo = true
  v.currentTime = 0
  v.play().catch(() => { reconPeloVideo = false; simular(Number.isFinite(v.duration) ? v.duration : 4) })
}
let cancelarEspera = null
function esperarVideo(v, ok, falha) {
  const fim = (fn) => () => { cancelarEspera?.(); fn() }
  const aoCarregarMeta = fim(ok), aoFalhar = fim(falha)
  const limite = setTimeout(aoFalhar, 8000)
  v.addEventListener('loadedmetadata', aoCarregarMeta, { once: true })
  v.addEventListener('error', aoFalhar, { once: true })
  cancelarEspera = () => {
    clearTimeout(limite)
    v.removeEventListener('loadedmetadata', aoCarregarMeta)
    v.removeEventListener('error', aoFalhar)
    cancelarEspera = null
  }
  if (v.readyState === 0) v.load()
}
function simular(segundos) {
  const inicio = performance.now()
  timerRecon = setInterval(() => {
    progresso.value = Math.min(1, (performance.now() - inicio) / (segundos * 1000))
    if (progresso.value >= 1) concluirRecon()
  }, 100)
}
function aoTocar() {
  const v = videoPlayer.value
  if (estadoRecon.value === 'rodando' && reconPeloVideo && v?.duration) progresso.value = Math.min(1, v.currentTime / v.duration)
}
function aoTerminarVideo() { if (estadoRecon.value === 'rodando' && reconPeloVideo) concluirRecon() }
function concluirRecon() {
  pararTimer()
  progresso.value = 1
  estadoRecon.value = 'pronto'
  // O aviso de recon finalizada é só para Auto View Off; com On, o status abaixo da imagem confirma o fim.
  if (!autoView.value) alertaFim.value = true
  reconPeloVideo = false
}
function pararTimer() { clearInterval(timerRecon); timerRecon = null; cancelarEspera?.() }

// ── Graphic Retro: círculo sobre a imagem (frações do quadro) ──
const circulo = ref({ cx: 0.5, cy: 0.5, r: 0.3 })
const pct = (v) => `${(v * 100).toFixed(3)}%`
const MIN_R = 0.05
const limitar = (v, min, max) => Math.min(max, Math.max(min, v))
const quadro = ref(null)
let arraste = null
function iniciarCirculo(ev, modo) {
  if (!quadro.value) return
  ev.preventDefault()
  const r = quadro.value.getBoundingClientRect()
  arraste = { modo, x0: ev.clientX, y0: ev.clientY, lado: r.width, ini: { ...circulo.value } }
  window.addEventListener('pointermove', moverCirculo)
  window.addEventListener('pointerup', pararCirculo)
  window.addEventListener('pointercancel', pararCirculo)
}
function aplicarCirculo(modo, ini, dx, dy) {
  if (modo === 'mover') return { ...ini, cx: limitar(ini.cx + dx, ini.r, 1 - ini.r), cy: limitar(ini.cy + dy, ini.r, 1 - ini.r) }
  const r = limitar(ini.r + dx, MIN_R, Math.min(ini.cx, 1 - ini.cx, ini.cy, 1 - ini.cy))
  return { ...ini, r }
}
function moverCirculo(ev) {
  if (!arraste) return
  circulo.value = aplicarCirculo(arraste.modo, arraste.ini, (ev.clientX - arraste.x0) / arraste.lado, (ev.clientY - arraste.y0) / arraste.lado)
}
function pararCirculo() {
  arraste = null
  window.removeEventListener('pointermove', moverCirculo)
  window.removeEventListener('pointerup', pararCirculo)
  window.removeEventListener('pointercancel', pararCirculo)
}
function tecladoCirculo(ev) {
  const d = { ArrowUp: [0, -0.01], ArrowDown: [0, 0.01], ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0] }[ev.key]
  if (!d) return
  ev.preventDefault()
  circulo.value = ev.shiftKey
    ? aplicarCirculo('raio', circulo.value, d[0] || -d[1], 0)
    : aplicarCirculo('mover', circulo.value, d[0], d[1])
}

// ── Quadro do vídeo: quadrado que cabe inteiro na área (o círculo fica sobre a imagem) ──
const area = ref(null)
const tam = reactive({ w: 0, h: 0 })
const estiloQuadro = computed(() => {
  const lado = Math.max(0, Math.min(tam.w, tam.h))
  return lado ? { width: `${lado}px`, height: `${lado}px` } : {}
})
let observador = null

onMounted(() => {
  seriesNumber.value = String(Math.floor(Math.random() * 900) + 100)
  seriesDescription.value = selectedSeries.value?.desc || selectedSeries.value?.seriesDesc || 'Retro'
  recalcImages()
  observador = new ResizeObserver(([e]) => { tam.w = e.contentRect.width; tam.h = e.contentRect.height })
  if (area.value) observador.observe(area.value)
})
onBeforeUnmount(() => {
  pararTimer()
  pararCirculo()
  observador?.disconnect()
  videoPlayer.value?.pause()
})

function handleListExams() { videoPlayer.value?.pause(); emit('back') }
function handleQuit() { videoPlayer.value?.pause(); emit('quit') }
</script>

<style scoped>
.retro-viewer { background: #003366; font-family: Arial, sans-serif; }
.rotulo { color: #aac4e6; white-space: nowrap; }
.destaque { color: #f39c12; }

/* 2. dados do exame */
.dados-exame { justify-content: space-between; }
.linha-dado { display: flex; align-items: center; gap: 8px; min-width: 0; }
.linha-dado .rotulo { flex: 0 0 150px; }
.linha-dado strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.campo { flex: 1; min-width: 0; padding: 4px 8px; background: #1c4e8c; border: 1px solid #3c6eac; color: #fff; border-radius: 3px; font-size: var(--gama-font, 13px); }
.campo-curto { flex: 0 0 70px; text-align: center; }
.campo:disabled { opacity: .5; cursor: not-allowed; }
.numero-serie { min-width: 44px; text-align: center; padding: 3px 8px; background: #0b2c5d; border: 1px solid #3c6eac; border-radius: 3px; }

/* 3. imagem da recon */
.recon-panel { padding: 6px; }
.recon-area { flex: 1 1 0; min-height: 0; display: flex; align-items: center; justify-content: center; background: #000; border-radius: 4px; overflow: hidden; }
.recon-quadro { position: relative; }
.retro-video { width: 100%; height: 100%; object-fit: contain; display: block; }
.retro-video-placeholder { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; background: #001a33; }
.placeholder-icon { font-size: 28px; color: #3c6eac; opacity: .5; }
.placeholder-text { color: #8aa0bd; }
.placeholder-exam { color: #f39c12; font-style: italic; }
.recon-status { flex: 0 0 auto; min-height: 18px; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 12px; color: #cfe0f5; text-align: center; }
.recon-status .ok { color: #9fe3a5; font-weight: bold; }
.recon-status .dica { color: #aac4e6; }
.barra { width: 80%; height: 6px; background: rgba(255,255,255,.15); border-radius: 3px; overflow: hidden; }
.barra-feito { height: 100%; background: #f39c12; transition: width .1s linear; }
.retro-btn-recon { flex: 0 0 auto; align-self: center; min-width: 170px; min-height: 42px; padding: 8px 28px; background: #f39c12; color: #000; border: none; border-radius: 6px; font-weight: bold; font-size: 15px; cursor: pointer; }
.retro-btn-recon:hover:not(:disabled) { background: #e08e0b; }
.retro-btn-recon:disabled { background: #555; color: #999; cursor: not-allowed; }

/* círculo do Graphic Retro */
.circulo { position: absolute; box-sizing: border-box; border: 2px dashed #3fd2ff; border-radius: 50%; background: rgba(63,210,255,.08); cursor: move; touch-action: none; }
.circulo:focus-visible { outline: 2px solid #f39c12; outline-offset: 2px; }
.circulo-centro { position: absolute; left: calc(50% - 4px); top: calc(50% - 4px); width: 8px; height: 8px; border-radius: 50%; background: #3fd2ff; pointer-events: none; }
.circulo-alca { position: absolute; right: -7px; top: calc(50% - 6px); width: 12px; height: 12px; background: #3fd2ff; border: 1px solid #0b2c5d; border-radius: 2px; cursor: ew-resize; touch-action: none; }
@media (pointer: coarse) { .circulo-alca { width: 20px; height: 20px; right: -11px; top: calc(50% - 10px); } }

/* parâmetros */
.retro-params-section { flex-shrink: 0; }
.retro-params-row { display: flex; gap: 6px; align-items: flex-start; }
.retro-table-wrap { flex: 1; overflow-x: auto; overflow-y: hidden; min-width: 0; }
.retro-table-wrap.desligada .retro-table-values .retro-td:not(:first-child) { opacity: .55; }
.th-retro { color: #f39c12; font-weight: bold; }
/* Colunas de largura fixa e iguais nas 3 linhas: o cabeçalho rola junto com os valores. */
.retro-table-preheader, .retro-table-header, .retro-table-values { display: grid; grid-template-columns: repeat(18, 70px); gap: 2px; width: max-content; }
.retro-table-preheader { margin-bottom: 2px; }
.retro-th.vazio { background: transparent; border-color: transparent; }
.retro-axial-tab { grid-column: span 2; display: flex; align-items: flex-end; justify-content: center; background: #0b2c5d; border: 1px solid #3c6eac; border-bottom: none; border-radius: 6px 6px 0 0; padding: 4px; min-height: 62px; }
.retro-axial-img { width: 52px; height: 52px; object-fit: contain; border-radius: 50%; }
.retro-th { background: #0b2c5d; color: #aaa; text-align: center; padding: 4px 2px; border: 1px solid #1a3a6a; line-height: 1.15; display: flex; align-items: center; justify-content: center; min-height: 36px; }
.retro-td { min-width: 0; background: #1c4e8c; border: 1px solid #3c6eac; display: flex; align-items: center; justify-content: center; padding: 2px; min-height: 36px; }
.retro-td .retro-btn-toggle { width: 100%; white-space: normal; line-height: 1.1; padding: 2px 4px; }
.retro-param-input { width: 100%; min-width: 0; box-sizing: border-box; background: transparent; border: none; color: #fff; text-align: center; font-size: var(--gama-font, 13px); padding: 4px 2px; outline: none; font-family: Arial, sans-serif; }
.retro-param-input:focus { background: rgba(255,255,255,.1); border-radius: 2px; }
.retro-param-input:disabled { cursor: not-allowed; }
.retro-param-select { width: 100%; background: transparent; border: none; color: #fff; font-size: var(--gama-font, 13px); text-align: center; cursor: pointer; appearance: none; font-family: Arial, sans-serif; }
.retro-param-select:disabled { cursor: not-allowed; }
.retro-param-select option, .recon-opt-input option { background: #0b2c5d; color: #fff; }
.retro-param-text { color: #e0e0e0; text-align: center; white-space: nowrap; padding: 0 4px; }
.dica-campo { margin: 6px 2px 0; font-size: 12px; color: #aac4e6; }
.dica-campo kbd { padding: 0 4px; border: 1px solid #5c8ebc; border-radius: 3px; background: #0b2c5d; font-family: inherit; }
.aviso-campo { color: #ffb3b3; font-weight: bold; }

/* botões */
.retro-btn-toggle { padding: 5px 10px; background: #1c4e8c; border: 1px solid #3c6eac; color: #fff; border-radius: 3px; cursor: pointer; font-size: var(--gama-font, 13px); transition: background .2s, color .2s; white-space: nowrap; }
.retro-btn-toggle.active { background: #f39c12; color: #000; font-weight: bold; }
.retro-btn-toggle:disabled { opacity: .45; cursor: not-allowed; }
.retro-bottom-bar { display: flex; gap: 8px; align-items: center; flex-shrink: 0; margin-top: auto; }
.retro-btn-quit { padding: 8px 18px; background: #dc3545; color: #fff; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; font-size: var(--gama-font, 13px); }
.retro-btn-quit:hover { background: #c82333; }
.retro-btn-action { padding: 8px 14px; background: #3c6eac; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: var(--gama-font, 13px); font-weight: bold; }
.retro-btn-action:hover { background: #2e5a8e; }

/* modais */
.retro-modal { position: fixed; inset: 0; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 16px; }
.retro-modal-box { background: #0b2c5d; border: 2px solid #f39c12; border-radius: 8px; padding: 20px 24px; width: 400px; max-width: 100%; color: #e8eef7; }
.retro-modal-box h3 { color: #f39c12; font-size: 15px; margin: 0 0 14px; text-align: center; }
.retro-modal-box p { margin: 0 0 10px; line-height: 1.45; }
.retro-modal-box .nota { color: #aac4e6; font-size: 12px; }
.recon-opt-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
.recon-opt-label { color: #aac4e6; white-space: nowrap; }
.recon-opt-input { flex: 0 0 160px; background: #1c4e8c; border: 1px solid #3c6eac; color: #fff; border-radius: 3px; padding: 5px 8px; font-size: var(--gama-font, 13px); text-align: center; }
.retro-modal-acoes { display: flex; justify-content: center; gap: 10px; margin-top: 14px; }
.retro-btn-modal { min-width: 90px; padding: 9px 18px; background: #f39c12; color: #000; border: none; border-radius: 5px; font-weight: bold; cursor: pointer; }
.retro-btn-modal:hover { background: #e08e0b; }
</style>
