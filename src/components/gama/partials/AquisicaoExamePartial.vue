<template>
  <div class="gm-tela aq-root">
    <!-- ══ TOPO: os mesmos 3 retângulos do Scout, da aquisição do scout e do protocolo do exame ══ -->
    <div class="gm-linha-superior">
      <!-- 1. Paciente, mesa e botões -->
      <PainelPosicionamento
        :cabecalho="cabecalho"
        v-model:dir="dir"
        v-model:pos-idx="posIdx"
        v-model:anat-ref="anatRef"
        v-model:toggles="toggles"
        :travado="emAndamento"
      >
        <template #rodape>
          <span class="rotulo">Series Description</span>
          <span class="valor-linha">{{ descricao(aquisicoes[atual]) }}</span>
        </template>
      </PainelPosicionamento>

      <!-- 2. Real Time Information -->
      <section class="gm-caixa rt-panel" aria-live="polite">
        <h3 class="gm-caixa-titulo">Real Time Information</h3>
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
          <div class="rt-caixa timer" :class="{ contando: emAndamento }">{{ emAndamento ? restanteTotal.toFixed(1) : '' }}</div>
        </div>
      </section>

      <!-- 3. Imagens axiais: o vídeo do exame roda durante a exposição -->
      <section class="gm-caixa video-panel">
        <div class="video-cab">
          <h3 class="gm-caixa-titulo">Axial Images</h3>
          <div v-if="telasProntas.length" class="video-abas" role="tablist" aria-label="Séries adquiridas">
            <button
              v-for="t in telasProntas"
              :key="t.id"
              role="tab"
              :aria-selected="tela?.id === t.id"
              :class="{ ativo: tela?.id === t.id }"
              :disabled="emAndamento"
              :title="`Série ${t.serie} · ${t.janela} (${t.fase}): mostra de novo os cortes axiais desta série nesta janela.`"
              @click="mostrarTela(t)"
            >S{{ t.serie }} {{ t.rotulo }}</button>
          </div>
        </div>
        <div class="video-area">
          <video
            v-show="tela && !videoErro"
            ref="videoEl"
            class="video"
            :src="tela?.url || undefined"
            muted
            playsinline
            preload="auto"
            disablepictureinpicture
            @error="videoErro = !!tela?.url"
            @loadeddata="videoErro = false"
          ></video>
          <div v-if="tela && videoErro" class="video-vazio">
            <strong>Vídeo em produção</strong>
            <span>{{ tela.nome }}</span>
          </div>
          <div v-else-if="semVideo" class="video-vazio">
            <strong>Vídeo em produção</strong>
            <span>Este protocolo ainda não tem vídeo de cortes axiais. O tempo de exposição é estimado pelo comprimento do exame.</span>
          </div>
          <p v-else-if="!tela" class="video-vazio">As imagens axiais aparecem aqui durante a exposição.</p>
          <span v-if="tela" class="video-legenda">S{{ tela.serie }} · {{ tela.janela }} · {{ tela.fase }}</span>
          <span v-if="estado === 'exposicao'" class="video-xray" aria-hidden="true">X-RAY</span>
          <button
            v-if="tela && !videoErro && !emAndamento"
            class="video-replay"
            title="Replay (rever): mostra de novo os cortes axiais desta série, do primeiro ao último."
            aria-label="Replay (rever) os cortes axiais"
            @click="mostrarTela(tela)"
          >▶</button>
        </div>
      </section>
    </div>

    <!-- ══ SCAN PROGRESS ══ -->
    <section class="caixa progress-panel">
      <div class="progress-esq">
        <div class="progress-botoes">
          <button class="mini" disabled title="Biopsy Rx (planejamento de biópsia): marca o trajeto da agulha. Desativado no simulador.">Biopsy Rx</button>
          <button class="mini" title="More Info (mais informações): mostra o tempo de cada fase de cada série (voz, Preset Delay, Prep Group, exposição) e o total." @click="infoAberta = true">More Info</button>
        </div>
        <div class="eixo">
          <span class="eixo-rotulo">Seconds</span>
          <div class="eixo-linha"><span class="eixo-0">0</span><span class="eixo-fim">{{ escala }}</span></div>
        </div>
        <div class="barras">
          <div v-for="(a, i) in aquisicoes" :key="a.id" class="barra-trilho" :class="{ atual: i === atual && emAndamento }">
            <div class="barra-plano" :style="{ width: (exposicao(i) / escala * 100) + '%' }"></div>
            <div class="barra-feito" :style="{ width: (exposicao(i) * progresso[i] / escala * 100) + '%' }" :class="{ raio: i === atual && estado === 'exposicao' }"></div>
          </div>
        </div>
      </div>
      <div class="progress-dir">
        <h3>Scan Progress</h3>
        <table class="tabela">
          <thead>
            <tr><th>Series</th><th>Description</th><th>Scan Type</th><th>Start</th><th>End</th><th>Thick</th><th>kV</th><th>mA</th><th>Time(s)</th><th>Voice</th></tr>
          </thead>
          <tbody>
            <tr v-for="(a, i) in aquisicoes" :key="a.id" :class="{ atual: i === atual && (emAndamento || estado === 'pronto'), feito: progresso[i] >= 1 }">
              <td>{{ numeroSerie(i) }}</td>
              <td class="desc">{{ descricao(a) }}</td>
              <td>{{ a.scanType }}</td>
              <td>{{ a.start }}</td>
              <td>{{ a.end }}</td>
              <td>{{ a.thick }}</td>
              <td>{{ a.kv }}</td>
              <td>{{ a.ma }}</td>
              <td>{{ fmtNum(exposicao(i)) }}</td>
              <td>{{ vozCurta }}</td>
            </tr>
          </tbody>
        </table>
        <p class="nota-param">Parâmetros do protocolo do exame. Para mudar, use <strong>Return</strong> e edite no protocolo.</p>
      </div>
    </section>

    <!-- ══ AÇÕES ══ -->
    <div class="acoes">
      <button class="acao" :class="{ destaque: concluido }" :disabled="emAndamento" title="End Exam (encerrar exame): termina o exame e volta à tela inicial (pede confirmação)." @click="confirmarFim = true">End Exam</button>
      <button class="acao" :disabled="emAndamento || ultimaFeita < 0" title="Repeat Series (repetir série): faz de novo a última série adquirida." @click="repetirUltima">Repeat Series</button>
      <button class="acao" disabled title="One More (mais uma): acrescenta mais uma série ao grupo. Desativado no simulador.">One More</button>
      <button class="acao" :disabled="emAndamento || ultimaFeita < 0" title="Repeat Last Group (repetir último grupo): faz de novo todas as séries do exame." @click="repetirGrupo">Repeat Last Group</button>
      <button class="acao" :disabled="emAndamento" title="Return (voltar): volta para o protocolo do exame, com as séries como estão, para mudar parâmetros." @click="voltar">Return</button>
      <div class="disparo-wrap">
        <button
          class="disparo"
          :class="{ ativo: estado === 'exposicao', pausado: estado === 'pausado' }"
          :disabled="concluido"
          :aria-label="rotuloDisparo"
          :title="dicaDisparo"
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
    </div>

    <div class="status">
      <span class="relogio">{{ relogio }}</span>
      <span class="status-msg">{{ msgStatus }}</span>
    </div>

    <!-- ══ MODAIS ══ -->
    <div v-if="infoAberta" class="modal-fundo" @click.self="infoAberta = false">
      <div class="modal-caixa" role="dialog" aria-labelledby="info-exame-titulo">
        <h3 id="info-exame-titulo">Scan Information</h3>
        <table class="tabela tabela-info">
          <thead><tr><th>Series</th><th>Description</th><th>Start</th><th>End</th><th>Length</th><th>Voice Pre / Post</th><th>Pre</th><th>Delay</th><th>Exposure</th><th>Post</th><th>Total</th></tr></thead>
          <tbody>
            <tr v-for="(a, i) in aquisicoes" :key="a.id">
              <td>{{ numeroSerie(i) }}</td><td>{{ descricao(a) }}</td><td>{{ a.start }}</td><td>{{ a.end }}</td>
              <td>{{ comprimento(a).toFixed(0) }} mm</td><td>{{ vozTitulo }}</td>
              <td>{{ fmt(durVoz('pre')) }}</td><td>{{ fmt(espera(i)) }}</td><td>{{ fmt(exposicao(i)) }}</td><td>{{ fmt(durVoz('pos')) }}</td><td>{{ fmt(totalSerie(i)) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="modal-nota">
          Exposure = duração do vídeo de cortes axiais da série (sem vídeo: comprimento ÷ {{ VELOCIDADE_ESTIMADA.toFixed(1) }} mm/s, estimativa didática).
          Delay = Preset Delay Time do Voice Lights Timer ({{ presetDelay.toFixed(1) }} s){{ prepGroup ? ` + Prep Group (${prepGroup.toFixed(1)} s) na 1ª série` : '' }}.
          Pre/Post = duração do áudio do comando de voz.
          {{ plano.autoScan ? `Auto Scan ligado: as séries seguem sozinhas, com ${INTERVALO_SERIES} s de deslocamento da mesa entre elas.` : 'Auto Scan desligado: cada série espera um novo [Start Scan].' }}
        </p>
        <button class="acao" title="Close (fechar): fecha as informações." @click="infoAberta = false">Close</button>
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
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import '@/assets/css/gama-tela.css'
import ConfirmModal from '@/components/gama/ConfirmModal.vue'
import PainelPosicionamento from '@/components/gama/PainelPosicionamento.vue'
import { tocarComando, pararVoz, duracaoComando, nomeComando, IDIOMAS } from '@/data/gama/comandosVoz.js'
import { videosDoProtocolo, duracaoVideo } from '@/data/gama/videos.js'

const props = defineProps({
  patient: { type: Object, default: null },
  plano: { type: Object, required: true }
})
const emit = defineEmits(['end-exam', 'voltar'])

const BASE_URL = import.meta.env.BASE_URL
const TICK = 0.1
// Com Auto Scan, a mesa leva este tempo para ir ao início da série seguinte.
const INTERVALO_SERIES = 2.5
// Sem vídeo: helicoidal com cobertura de 40 mm, pitch 0,984 e rotação de 0,6 s ≈ 65,6 mm/s.
const VELOCIDADE_ESTIMADA = 40 * 0.984 / 0.6

// ── séries do exame ──
// Cada fase de contraste do vídeo do protocolo é uma aquisição; as janelas da mesma fase (ex.: mediastino e
// pulmão) são reconstruções da mesma aquisição. Séries do protocolo além das fases repetem a última fase;
// fases além das séries repetem os parâmetros da última série.
function montarAquisicoes() {
  const grupos = []
  for (const v of videosDoProtocolo(props.plano.protocolo || props.patient?.protocol)) {
    let g = grupos.find(x => x.fase === v.fase)
    if (!g) grupos.push(g = { fase: v.fase, videos: [] })
    g.videos.push(v)
  }
  const series = props.plano.series?.length ? props.plano.series : [{}]
  const n = Math.max(series.length, grupos.length)
  return Array.from({ length: n }, (_, i) => ({
    ...series[Math.min(i, series.length - 1)],
    id: i,
    grupo: grupos.length ? grupos[Math.min(i, grupos.length - 1)] : null
  }))
}
const aquisicoes = ref(montarAquisicoes())
const semVideo = computed(() => !aquisicoes.value.some(a => a.grupo))

const toggles = ref({ autoStore: true, autoPacs: false, doseReport: false, doseSr: false, ...props.plano.toggles })
const anatRef = ref(props.plano.anatRef ?? 'OM')
const dir = ref(props.plano.dir ?? 'HF')
const posIdx = ref(props.plano.posIdx ?? 0)
const progresso = ref(aquisicoes.value.map((_, i) => props.plano.progresso?.[i] ?? 0))

// estados: pronto | carregando | pre | delay | exposicao | pos | mesa | pausado | concluido
const estado = ref(progresso.value.every(p => p >= 1) ? 'concluido' : 'pronto')
const estadoAntesPausa = ref('')
const atual = ref(Math.max(0, progresso.value.findIndex(p => p < 1)))
const infoAberta = ref(false)
const confirmarFim = ref(false)

const FASES_ATIVAS = ['pre', 'delay', 'exposicao', 'pos', 'mesa']
const emAndamento = computed(() => ['carregando', ...FASES_ATIVAS, 'pausado'].includes(estado.value))
const concluido = computed(() => estado.value === 'concluido')
const ultimaFeita = computed(() => progresso.value.reduce((u, p, i) => (p > 0 ? i : u), -1))
// O scout é a série 1; as séries do exame começam na 2.
const numeroSerie = (i) => i + 2
const cabecalho = computed(() => [
  { rotulo: 'Name', valor: props.patient?.name },
  { rotulo: 'ID', valor: props.patient?.id },
  { rotulo: 'Protocol', valor: props.patient?.protocol },
  { rotulo: 'Exam', valor: props.patient?.examNumber },
  { rotulo: 'Series', valor: String(numeroSerie(atual.value)) }
])
const descricao = (a) => {
  if (!a) return ''
  if (!a.grupo) return `${a.scanType || 'Helical'} · sem vídeo`
  return `${a.grupo.fase} · ${a.grupo.videos.map(v => v.janela).join(' / ')}`
}
const dicaDisparo = computed(() => {
  if (estado.value === 'pausado') return 'Resume (continuar): retoma a aquisição; o comando de voz interrompido é repetido.'
  if (emAndamento.value) return 'Pause (pausar): interrompe a aquisição, o raio X e os cortes axiais.'
  return 'Start Scan (iniciar aquisição): toca o comando de voz, espera o Preset Delay e liga o raio X da série; os cortes axiais aparecem durante a exposição.'
})
const rotuloDisparo = computed(() => {
  if (estado.value === 'pausado') return 'Resume'
  if (emAndamento.value) return 'Pause'
  return 'Start Scan'
})

// ── parâmetros e tempos ──
const loc = (txt) => {
  const m = /^([SI])\s*(\d+(?:\.\d+)?)/i.exec(String(txt || '').trim())
  return m ? (m[1].toUpperCase() === 'S' ? 1 : -1) * parseFloat(m[2]) : 0
}
const comprimento = (a) => Math.abs(loc(a.start) - loc(a.end))
const formatarLocal = (mm) => `${mm >= 0 ? 'S' : 'I'}${Math.abs(mm).toFixed(1)}`

// Tempo de exposição de cada série = duração do vídeo (lida do arquivo); sem vídeo, estimativa pelo comprimento.
const duracoes = reactive({})
const exposicao = (i) => {
  const a = aquisicoes.value[i]
  if (a?.grupo) return duracoes[a.grupo.videos[0].chave] ?? a.grupo.videos[0].duracao
  return Math.max(2, comprimento(a) / VELOCIDADE_ESTIMADA)
}
const escala = computed(() => Math.max(5, Math.ceil(Math.max(...aquisicoes.value.map((_, i) => exposicao(i))))))
async function carregarDuracoesVideo() {
  const chaves = [...new Set(aquisicoes.value.filter(a => a.grupo).map(a => a.grupo.videos[0].chave))]
  await Promise.all(chaves.map(async (c) => { duracoes[c] = await duracaoVideo(c) }))
}

const voz = computed(() => props.plano.voz || {})
const nomeIdioma = (codigo) => IDIOMAS.find(i => i.codigo === codigo)?.nome || codigo
// Comando de voz é opcional: sem ele (ou com Voice Command desligado), a fase não existe.
const temComando = (campo) => voz.value.autoVoice !== false && !!voz.value[campo]
const vozCurta = computed(() => (temComando('pre') || temComando('pos'))
  ? [voz.value.pre, voz.value.pos].filter(Boolean).map(nomeComando).join(' / ')
  : 'Sem voz')
const vozTitulo = computed(() => (vozCurta.value === 'Sem voz' ? 'Sem comando de voz' : `${vozCurta.value} · ${nomeIdioma(voz.value.idioma)}`))
const duracoesVoz = reactive({})
const durVoz = (campo) => (temComando(campo) ? duracoesVoz[campo] : 0)
async function carregarDuracoesVoz() {
  await Promise.all(['pre', 'pos'].filter(temComando).map(async (campo) => {
    duracoesVoz[campo] = await duracaoComando(voz.value[campo], voz.value.idioma)
  }))
}
// Preset Delay Time (Voice Lights Timer, padrão 3 s) antes de cada série; Prep Group antes da primeira.
const presetDelay = computed(() => { const d = Number(voz.value.delay); return Number.isFinite(d) && d >= 0 ? d : 3 })
const prepGroup = computed(() => Math.max(0, Number(props.plano.prepGroup) || 0))
const espera = (i) => presetDelay.value + (i === 0 ? prepGroup.value : 0)
const totalSerie = (i) => {
  const pre = durVoz('pre'), pos = durVoz('pos')
  return pre == null || pos == null ? undefined : pre + espera(i) + exposicao(i) + pos
}
const fmt = (seg) => (seg == null ? '…' : `${seg.toFixed(1)} s`)
const fmtNum = (seg) => (seg == null ? '…' : seg.toFixed(2))

// ── mensagens ──
const pendentes = () => progresso.value.map((p, i) => (p < 1 ? i : -1)).filter(i => i >= 0)
const totalPrevisto = computed(() => {
  const lista = props.plano.autoScan ? pendentes() : pendentes().slice(0, 1)
  const totais = lista.map(totalSerie)
  if (totais.some(t => t == null)) return undefined
  return totais.reduce((a, b) => a + b, 0) + INTERVALO_SERIES * Math.max(0, totais.length - 1)
})
const posicaoMesa = computed(() => {
  const a = aquisicoes.value[atual.value]
  return formatarLocal(loc(a.start) + (loc(a.end) - loc(a.start)) * progresso.value[atual.value])
})
// Com comando de voz, o paciente segura a respiração; sem ele, só fica parado.
const ficar = computed(() => (temComando('pre') ? 'Patient must hold the breath and remain still.' : 'Patient must remain still.'))
const msgPaciente = computed(() => {
  switch (estado.value) {
    case 'pronto': return ultimaFeita.value < 0
      ? 'Check the contrast and the patient position, then press [Start Scan].'
      : `Series ${numeroSerie(atual.value)} ready. Press [Start Scan] to continue.`
    case 'carregando': return 'Preparing the scan…'
    case 'pre': return `Voice command: "${nomeComando(voz.value.pre)}"`
    case 'delay': return `${ficar.value} X-ray starts after the delay.`
    case 'exposicao': return ficar.value
    case 'pos': return `Voice command: "${nomeComando(voz.value.pos)}"`
    case 'mesa': return 'Table moving to the next series start position. Patient must remain still.'
    case 'pausado': return 'Scan paused. Press [Resume] to continue.'
    default: return 'Exam acquisition complete. Patient may relax.'
  }
})
const msgScan = computed(() => {
  const a = aquisicoes.value[atual.value]
  const total = aquisicoes.value.length
  const n = `${numeroSerie(atual.value)} (${atual.value + 1} of ${total})`
  switch (estado.value) {
    case 'pronto': {
      const pre = durVoz('pre')
      return `Prep Delay after [Start Scan] will be ${fmt(pre == null ? undefined : pre + espera(atual.value))}. Total scan time: ${fmt(totalPrevisto.value)}`
    }
    case 'carregando': return 'Calculating the scan time…'
    case 'pre': return `Prep Delay — voice command before series ${n}`
    case 'delay': return `Delay (${espera(atual.value).toFixed(1)} s) — X-ray for series ${n} starts next`
    case 'exposicao': return `X-RAY ON — Series ${n} · ${a.scanType} · ${a.kv} kV · ${a.ma} mA · Table ${posicaoMesa.value}`
    case 'pos': return `Series ${n} done — voice command after scan`
    case 'mesa': return `Interscan delay (${INTERVALO_SERIES.toFixed(1)} s) — next: series ${n}`
    case 'pausado': return 'Scan paused'
    default: return 'Scan complete'
  }
})
const msgStatus = computed(() => {
  if (estado.value === 'exposicao') return 'Exposure in progress'
  if (concluido.value) return `Exam complete: ${aquisicoes.value.length} series acquired. Press [End Exam] to finish.`
  if (emAndamento.value) return 'Scanning'
  return 'Ready to scan'
})

// ── relógio do exame ──
const inicioExame = props.plano.inicioExame ?? Date.now()
const agora = ref(Date.now())
const relogio = computed(() => {
  const seg = Math.floor((agora.value - inicioExame) / 1000)
  return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`
})

// ── som de raio X ──
let somRaio = null
function tocarRaio() {
  pararRaio()
  somRaio = new Audio(BASE_URL + 'sons/rx_exposicao.mp3')
  somRaio.loop = true
  somRaio.play().catch(() => {})
}
function pararRaio() { if (somRaio) { somRaio.pause(); somRaio = null } }

// ── vídeo axial ──
// Durante a exposição roda a 1ª janela da fase; depois, cada janela adquirida vira uma aba para rever.
const videoEl = ref(null)
const tela = ref(null)
const videoErro = ref(false)
// Aba: a janela quando a fase tem mais de uma (Mediastino / Pulmão); senão, a fase (Portal, Tardia…).
const telaDe = (i, v) => {
  const varias = (aquisicoes.value[i]?.grupo?.videos.length || 0) > 1
  return { id: `${i}-${v.chave}`, serie: numeroSerie(i), url: v.url, nome: v.nome, janela: v.janela, fase: v.fase, rotulo: varias ? v.janela : v.fase.split(' / ')[0] }
}
const telasProntas = computed(() => aquisicoes.value.flatMap((a, i) =>
  (progresso.value[i] >= 1 && a.grupo ? a.grupo.videos.map(v => telaDe(i, v)) : [])))
async function carregarTela(t) {
  if (tela.value?.url !== t?.url) videoErro.value = false
  tela.value = t
  await nextTick()
  const v = videoEl.value
  if (!v) return
  try { v.currentTime = 0 } catch { /* vídeo ainda sem dados */ }
  // Se a exposição já começou (sem voz e sem delay), o vídeo entra rodando.
  if (estado.value === 'exposicao') v.play().catch(() => {})
  else v.pause()
}
async function mostrarTela(t) {
  await carregarTela(t)
  videoEl.value?.play().catch(() => {})
}
function videoDaSerie(i) {
  const g = aquisicoes.value[i]?.grupo
  return g ? telaDe(i, g.videos[0]) : null
}

// ── máquina de estados ──
// Cada Start Scan monta as fases: Pre (voz) → Delay (Preset Delay, + Prep Group na 1ª) → exposição (vídeo) → Post (voz).
// Com Auto Scan, todas as séries pendentes seguem, com o deslocamento da mesa entre elas; sem ele, uma por vez.
let timer = null
const fases = ref([])
const faseAtual = ref(-1)
const decorrido = ref(0)
const TOLERANCIA_VOZ = 1
let vozTerminou = true
let esperaVoz = 0
const restanteTotal = computed(() => {
  if (faseAtual.value < 0) return 0
  return fases.value.slice(faseAtual.value).reduce((soma, f, k) => soma + (k === 0 ? Math.max(0, f.dur - decorrido.value) : f.dur), 0)
})

function entrarNaFase(k) {
  faseAtual.value = k
  decorrido.value = 0
  const f = fases.value[k]
  if (!f) { terminarGrupo(); return }
  // O vídeo da série é carregado antes da exposição (parado no primeiro corte).
  if (k === 0 || fases.value[k - 1].serie !== f.serie) {
    const t = videoDaSerie(f.serie)
    if (t) carregarTela(t)
    else tela.value = null
  }
  atual.value = f.serie
  if (f.tipo === 'exposicao') {
    tocarRaio()
    videoEl.value?.play().catch(() => {})
  } else if (f.tipo === 'mesa' || f.tipo === 'delay') {
    pararRaio()
    vozTerminou = true
  } else {
    pararRaio()
    vozTerminou = false
    esperaVoz = 0
    const id = k
    tocarComando(f.tipo === 'pre' ? voz.value.pre : voz.value.pos, voz.value.idioma).then(() => { if (faseAtual.value === id) vozTerminou = true })
  }
  estado.value = f.tipo
}
function terminarGrupo() {
  pararRaio()
  faseAtual.value = -1
  const prox = progresso.value.findIndex(p => p < 1)
  if (prox === -1) { estado.value = 'concluido'; return }
  atual.value = prox
  estado.value = 'pronto'
}
function passo() {
  agora.value = Date.now()
  if (!FASES_ATIVAS.includes(estado.value)) return
  const f = fases.value[faseAtual.value]
  decorrido.value = Math.min(f.dur, decorrido.value + TICK)
  if (f.tipo === 'exposicao') {
    progresso.value[f.serie] = decorrido.value / f.dur
    // Os cortes acompanham o tempo da exposição (corrige se o vídeo atrasar ou adiantar).
    const v = videoEl.value
    if (v && !videoErro.value && v.readyState >= 2 && Math.abs(v.currentTime - decorrido.value) > 0.35) {
      try { v.currentTime = Math.min(decorrido.value, v.duration || decorrido.value) } catch { /* ignora */ }
    }
  }
  if (decorrido.value >= f.dur) {
    // A fala real pode demorar um pouco mais que a duração do arquivo: o raio X só entra depois dela.
    if ((f.tipo === 'pre' || f.tipo === 'pos') && !vozTerminou && esperaVoz < TOLERANCIA_VOZ) { esperaVoz += TICK; return }
    if (f.tipo === 'exposicao') progresso.value[f.serie] = 1
    entrarNaFase(faseAtual.value + 1)
  }
}

async function iniciarAquisicao() {
  estado.value = 'carregando'
  await Promise.all([carregarDuracoesVoz(), carregarDuracoesVideo()])
  if (estado.value !== 'carregando') return
  const todas = pendentes()
  const lista = props.plano.autoScan ? todas : todas.slice(0, 1)
  fases.value = lista.flatMap((i, k) => [
    ...(k > 0 ? [{ tipo: 'mesa', serie: i, dur: INTERVALO_SERIES }] : []),
    ...(temComando('pre') ? [{ tipo: 'pre', serie: i, dur: durVoz('pre') }] : []),
    ...(espera(i) > 0 ? [{ tipo: 'delay', serie: i, dur: espera(i) }] : []),
    { tipo: 'exposicao', serie: i, dur: exposicao(i) },
    ...(temComando('pos') ? [{ tipo: 'pos', serie: i, dur: durVoz('pos') }] : [])
  ])
  entrarNaFase(0)
}

function acionarDisparo() {
  if (estado.value === 'pronto') {
    if (pendentes().length) iniciarAquisicao()
  } else if (estado.value === 'pausado') {
    // Ao retomar, o comando de voz interrompido é repetido do início.
    if (estadoAntesPausa.value === 'exposicao') {
      estado.value = 'exposicao'
      tocarRaio()
      videoEl.value?.play().catch(() => {})
    } else if (estadoAntesPausa.value === 'mesa' || estadoAntesPausa.value === 'delay') {
      estado.value = estadoAntesPausa.value
    } else {
      entrarNaFase(faseAtual.value)
    }
  } else if (FASES_ATIVAS.includes(estado.value)) {
    estadoAntesPausa.value = estado.value
    estado.value = 'pausado'
    pararRaio()
    pararVoz()
    videoEl.value?.pause()
  } else if (estado.value === 'carregando') {
    estado.value = 'pronto'
  }
}

function repetirUltima() {
  const i = ultimaFeita.value
  progresso.value[i] = 0
  atual.value = i
  estado.value = 'pronto'
}
function repetirGrupo() {
  progresso.value = aquisicoes.value.map(() => 0)
  atual.value = 0
  tela.value = null
  estado.value = 'pronto'
}
function voltar() {
  emit('voltar', { ...props.plano, toggles: { ...toggles.value }, anatRef: anatRef.value, dir: dir.value, posIdx: posIdx.value, inicioExame })
}
function encerrar() { confirmarFim.value = false; emit('end-exam') }

onMounted(() => {
  carregarDuracoesVoz()
  carregarDuracoesVideo()
  const prontas = telasProntas.value
  if (prontas.length) carregarTela(prontas[prontas.length - 1])
  else { const t = videoDaSerie(atual.value); if (t) carregarTela(t) }
  timer = setInterval(passo, TICK * 1000)
})
onUnmounted(() => {
  clearInterval(timer)
  pararRaio()
  pararVoz()
  videoEl.value?.pause()
})
</script>

<style scoped>
h3 { margin: 0; color: #f39c12; font-size: 15px; }
.caixa { background: rgba(11,44,93,.55); border: 1px solid #3c6eac; border-radius: 6px; }
.rotulo { color: #aac4e6; white-space: nowrap; }
.valor-linha { flex: 1; max-width: 260px; padding: 3px 8px; background: #fff; color: #000; border-radius: 4px; font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.rt-panel { justify-content: space-between; }
.rt-bloco { display: flex; flex-direction: column; gap: 3px; }
.rt-titulo { text-align: center; color: #aac4e6; }
.rt-caixa { min-height: 36px; padding: 6px 8px; background: #fff; color: #102a50; border-radius: 4px; line-height: 1.3; }
.rt-caixa.alerta { background: #f5d000; color: #000; font-weight: bold; }
.rt-timer { align-items: center; }
.rt-caixa.timer { width: 100px; min-height: 34px; box-sizing: border-box; text-align: center; font-size: 20px; font-weight: bold; font-family: monospace; }
.rt-caixa.timer.contando { background: #f39c12; color: #000; }

/* vídeo axial (no lugar do topograma) */
.video-panel { padding: 6px; }
.video-cab { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
.video-abas { display: flex; gap: 4px; justify-content: center; flex-wrap: wrap; }
.video-abas button { padding: 2px 8px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 4px; cursor: pointer; font-size: 12px; }
.video-abas button.ativo { background: #f39c12; color: #000; font-weight: bold; }
.video-abas button:disabled { opacity: .5; cursor: not-allowed; }
.video-area { position: relative; flex: 1 1 0; min-height: 0; background: #000; border-radius: 4px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.video { width: 100%; height: 100%; object-fit: contain; display: block; }
.video-vazio { display: flex; flex-direction: column; gap: 6px; align-items: center; margin: 0; padding: 0 12px; color: #8fa6c6; text-align: center; line-height: 1.4; }
.video-vazio strong { color: #f39c12; font-size: 15px; }
.video-legenda { position: absolute; bottom: 3px; left: 0; right: 0; text-align: center; color: #aac4e6; font-size: 12px; pointer-events: none; text-shadow: 0 0 3px #000; }
.video-xray { position: absolute; top: 6px; left: 6px; padding: 1px 6px; background: #f5d000; color: #000; font-weight: bold; font-size: 11px; border-radius: 3px; animation: pisca .6s steps(2, start) infinite; }
.video-replay { position: absolute; top: 6px; right: 6px; width: 32px; height: 32px; padding: 0; background: rgba(28,78,140,.85); color: #fff; border: 1px solid #5c8ebc; border-radius: 50%; cursor: pointer; font-size: 14px; }
.video-replay:hover { background: #2a5d9c; }

/* progresso */
.progress-panel { flex: 1 0 auto; min-height: 130px; display: flex; gap: 12px; padding: 6px 10px; }
.progress-esq { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.progress-botoes { display: flex; gap: 6px; align-items: flex-start; }
.mini { padding: 3px 12px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; font-size: var(--gama-font, 13px); cursor: pointer; }
.mini:disabled { opacity: .5; cursor: not-allowed; }
.eixo-rotulo { color: #aac4e6; }
.eixo-linha { position: relative; height: 16px; border-bottom: 2px solid #aac4e6; }
.eixo-0, .eixo-fim { position: absolute; bottom: -18px; font-size: 12px; color: #aac4e6; }
.eixo-0 { left: 0; }
.eixo-fim { right: 0; }
.barras { display: flex; flex-direction: column; gap: 14px; margin-top: 16px; }
.barra-trilho { position: relative; height: 16px; }
.barra-plano { position: absolute; inset: 0 auto 0 0; background: rgba(255,255,255,.18); border-radius: 3px; }
.barra-feito { position: absolute; inset: 0 auto 0 0; background: #4fc3f7; border-radius: 3px; transition: width .1s linear; }
.barra-feito.raio { background: #f5d000; }
.barra-trilho.atual .barra-plano { outline: 1px solid #f39c12; }

.progress-dir { flex: 1.8; min-width: 420px; display: flex; flex-direction: column; gap: 6px; overflow-x: auto; }
.tabela { width: 100%; border-collapse: collapse; }
.tabela th { color: #aac4e6; font-weight: bold; padding: 4px; text-align: center; border-bottom: 1px solid #3c6eac; white-space: nowrap; }
.tabela td { padding: 4px; text-align: center; white-space: nowrap; }
.tabela td.desc { white-space: normal; min-width: 140px; }
.tabela tr.atual td { background: rgba(243,156,18,.2); }
.tabela tr.feito td { color: #9fe3a5; }
.nota-param { margin: 0; color: #aac4e6; font-size: 12px; }

/* ações */
.acoes { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 0 0 auto; }
.acao { min-width: 84px; min-height: 44px; padding: 6px 10px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 6px; font-size: var(--gama-font, 13px); cursor: pointer; }
.acao:hover:not(:disabled) { background: #2a5d9c; }
.acao:disabled { opacity: .45; cursor: not-allowed; }
.acao.destaque { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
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
.status-msg { color: #cfe0f5; flex: 1; }

/* modais */
.modal-fundo { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; padding: 16px; }
.modal-caixa { background: #0b2c5d; border: 2px solid #f39c12; border-radius: 8px; padding: 18px 20px; max-width: min(1000px, 100%); max-height: 90vh; overflow: auto; display: flex; flex-direction: column; gap: 12px; align-items: center; }
.tabela-info td, .tabela-info th { white-space: nowrap; }
.modal-nota { margin: 0; color: #aac4e6; font-size: 12px; text-align: center; line-height: 1.45; }

@media (max-width: 900px) {
  .progress-panel { flex-direction: column; }
  .progress-dir { min-width: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .disparo.ativo .trefoil, .video-xray { animation: none; }
  .barra-feito { transition: none; }
}
</style>
