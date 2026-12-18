<template>
  <div class="gm-tela scan-root">
    <!-- ══ TOPO: os mesmos 3 retângulos do Scout e do Protocolo do exame ══ -->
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
          <span class="valor-linha">{{ plano.seriesDesc }}</span>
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

      <!-- 3. Topograma (mesmo painel do protocolo do exame) -->
      <PainelTopograma
        :topograma="topograma"
        :imagens="imagensProntas"
        :progresso="progresso"
        :faixas="series"
        v-model:vista="imagemVista"
      />
    </div>

    <!-- ══ SCAN PROGRESS ══ -->
    <section class="caixa progress-panel">
      <div class="progress-esq">
        <div class="progress-botoes">
          <button class="mini" disabled title="Biopsy Rx (planejamento de biópsia): marca o trajeto da agulha; não se aplica ao scout.">Biopsy Rx</button>
          <button class="mini" title="More Info (mais informações): mostra o tempo de cada fase de cada scout (voz, Preset Delay, scan) e o total." @click="infoAberta = true">More Info</button>
        </div>
        <div class="eixo">
          <span class="eixo-rotulo">Seconds</span>
          <div class="eixo-linha"><span class="eixo-0">0</span><span class="eixo-fim">{{ escala }}</span></div>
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
            <tr><th>Number</th><th>Type</th><th>kV</th><th>mA</th><th>Plane</th><th>Start</th><th>End</th><th>Voice</th></tr>
          </thead>
          <tbody>
            <tr v-for="(s, i) in series" :key="s.id" :class="{ atual: i === atual && emAndamento, feito: progresso[i] >= 1 }">
              <td>{{ i + 1 }}</td>
              <td>{{ s.scanType }}</td>
              <td>
                <select v-model="s.kv" :disabled="emAndamento" :aria-label="`kV da série ${i + 1}`">
                  <option v-for="k in opcoesKv(s)" :key="k">{{ k }}</option>
                </select>
              </td>
              <td>
                <input type="number" :value="s.ma" :min="MA_MIN" :max="MA_MAX" step="1" :disabled="emAndamento" :aria-label="`mA da série ${i + 1}`" @change="alterarMa(i, $event)">
              </td>
              <td>
                <select v-model="s.scoutPlane" :disabled="emAndamento" :aria-label="`Plano da série ${i + 1}`">
                  <option v-for="pl in PLANOS_SCOUT" :key="pl">{{ pl }}</option>
                </select>
              </td>
              <td><button class="loc" :disabled="emAndamento" title="Start (início): posição da mesa onde o scout começa (S = superior, I = inferior, em mm). Clique para mudar." @click="abrirLocal(i, 'startLoc')">{{ s.startLoc }}</button></td>
              <td><button class="loc" :disabled="emAndamento" title="End (fim): posição da mesa onde o scout termina (S = superior, I = inferior, em mm). Clique para mudar." @click="abrirLocal(i, 'endLoc')">{{ s.endLoc }}</button></td>
              <td><button class="loc voz" :disabled="emAndamento" :title="vozTitulo(s)" @click="linhaVoz = i">{{ vozCurta(s) }}</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ══ AÇÕES ══ -->
    <div class="acoes">
      <button class="acao" :disabled="emAndamento" title="End Exam (encerrar exame): termina o exame e volta à tela inicial (pede confirmação)." @click="pedirFim">End Exam</button>
      <button class="acao" :disabled="emAndamento || !algumFeito" title="Repeat Series (repetir série): faz de novo o último scout." @click="repetirUltima">Repeat Series</button>
      <button class="acao" disabled title="One More (mais um): acrescenta mais um scout ao grupo. Desativado no simulador.">One More</button>
      <button class="acao" :disabled="emAndamento || !algumFeito" title="Repeat Last Group (repetir último grupo): faz de novo todos os scouts." @click="repetirGrupo">Repeat Last Group</button>
      <button class="acao" :disabled="emAndamento" title="Prior Series (série anterior): volta para a janela anterior, a tela do Scout, mantendo o que já foi feito." @click="voltar">Prior Series</button>
      <button class="acao" :disabled="emAndamento" title="Return (voltar): volta para a tela do Scout, mantendo o que já foi feito." @click="voltar">Return</button>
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
      <button class="acao acao-next" :disabled="emAndamento" title="Next Series (próxima série): pula para o protocolo do exame, mesmo sem terminar o scout." @click="proxima">Next Series</button>
    </div>

    <div class="status">
      <span class="relogio">{{ relogio }}</span>
      <span class="status-msg">{{ msgStatus }}</span>
    </div>

    <!-- ══ MODAIS ══ -->
    <div v-if="aviso" class="modal-fundo" @click.self="aviso = null">
      <div class="modal-caixa modal-aviso" role="alertdialog" aria-labelledby="aviso-titulo">
        <h3 id="aviso-titulo">{{ aviso.titulo }}</h3>
        <p v-for="(t, k) in aviso.textos" :key="k">{{ t }}</p>
        <div class="modal-acoes">
          <button v-if="aviso.acao" class="acao destaque" :title="aviso.acao.rotulo" @click="aviso.acao.fazer">{{ aviso.acao.rotulo }}</button>
          <button class="acao" title="Fecha o aviso." @click="aviso = null">{{ aviso.acao ? 'Cancelar' : 'OK' }}</button>
        </div>
      </div>
    </div>

    <div v-if="local" class="modal-fundo" @click.self="local = null">
      <div class="modal-caixa modal-local" role="dialog" aria-labelledby="local-titulo">
        <h3 id="local-titulo">{{ local.campo === 'startLoc' ? 'Start' : 'End' }} · Série {{ local.linha + 1 }}</h3>
        <div class="local-dirs">
          <button :class="{ ativo: local.dir === 'S' }" title="S (superior): posição acima da referência, em direção à cabeça." @click="local.dir = 'S'">S · Superior</button>
          <button :class="{ ativo: local.dir === 'I' }" title="I (inferior): posição abaixo da referência, em direção aos pés." @click="local.dir = 'I'">I · Inferior</button>
        </div>
        <label class="local-num">
          <span>Posição (mm)</span>
          <input ref="campoNumero" v-model="local.numero" type="text" inputmode="decimal" placeholder="ex.: 150" @input="local.numero = local.numero.replace(/[^\d.,]/g, '')" @keyup.enter="salvarLocal">
        </label>
        <p v-if="local.erro" class="erro">{{ local.erro }}</p>
        <div class="modal-acoes">
          <button class="acao destaque" title="OK: aplica a nova posição." @click="salvarLocal">OK</button>
          <button class="acao" title="Cancel (cancelar): fecha sem mudar a posição." @click="local = null">Cancel</button>
        </div>
      </div>
    </div>

    <div v-if="infoAberta" class="modal-fundo" @click.self="infoAberta = false">
      <div class="modal-caixa" role="dialog" aria-labelledby="info-titulo">
        <h3 id="info-titulo">Scan Information</h3>
        <table class="tabela tabela-info">
          <thead><tr><th>#</th><th>View</th><th>Plane</th><th>kV</th><th>mA</th><th>Start</th><th>End</th><th>Length</th><th>Scan</th><th>Voice Pre / Post</th><th>Pre</th><th>Delay</th><th>Post</th><th>Total</th></tr></thead>
          <tbody>
            <tr v-for="(s, i) in series" :key="s.id">
              <td>{{ i + 1 }}</td><td>{{ vistaDe(i) }}</td><td>{{ s.scoutPlane }}°</td><td>{{ s.kv }}</td><td>{{ s.ma }}</td><td>{{ s.startLoc }}</td><td>{{ s.endLoc }}</td>
              <td>{{ comprimento(s).toFixed(0) }} mm</td><td>{{ duracao(s).toFixed(1) }} s</td><td>{{ vozTitulo(s) }}</td>
              <td>{{ fmt(durVoz(s, 'pre')) }}</td><td>{{ fmt(presetDelay(s)) }}</td><td>{{ fmt(durVoz(s, 'pos')) }}</td><td>{{ fmt(totalSerie(s)) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="modal-nota">Tempo de cada scout = comprimento da varredura ÷ {{ VELOCIDADE_MESA }} mm/s (valor didático). Pre/Post = duração do áudio do comando de voz; Delay = Preset Delay Time do quadro de voz (padrão 3 s). A contagem do Delay Timer soma, para cada série, Pre + Delay + scan + Post, mais {{ INTERVALO_SCOUTS }} s de deslocamento da mesa entre um scout e o próximo.</p>
        <button class="acao" title="Close (fechar): fecha as informações." @click="infoAberta = false">Close</button>
      </div>
    </div>

    <VoiceCommandModal
      v-if="linhaVoz !== null"
      :model-value="series[linhaVoz].voz"
      @update:model-value="v => definirVoz(linhaVoz, v)"
      @close="fecharVoz"
    />

    <ConfirmModal
      :visible="confirmarFim"
      message="Encerrar o exame e voltar à tela inicial?"
      @confirm="encerrar"
      @cancel="confirmarFim = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import '@/assets/css/gama-tela.css'
import ConfirmModal from '@/components/gama/ConfirmModal.vue'
import PainelPosicionamento from '@/components/gama/PainelPosicionamento.vue'
import PainelTopograma from '@/components/gama/PainelTopograma.vue'
import VoiceCommandModal from '@/components/gama/VoiceCommandModal.vue'
import { tocarComando, pararVoz, duracaoComando, nomeComando, IDIOMAS } from '@/data/gama/comandosVoz.js'
import { topogramaDoProtocolo } from '@/data/gama/topogramas.js'
import { MESA_MAX_MM } from '@/data/gama/protocolos.js'
import { KV_SCOUT, PLANOS_SCOUT, MA_MIN, MA_MAX } from '@/data/gama/posicionamento.js'

const props = defineProps({
  patient: { type: Object, default: null },
  plano: { type: Object, required: true }
})
const emit = defineEmits(['end-exam', 'voltar', 'proxima', 'voz-alterada'])

const BASE_URL = import.meta.env.BASE_URL
const VELOCIDADE_MESA = 100
const TICK = 0.1
// Intervalo entre um scout e o próximo (mesa indo para a posição seguinte).
const INTERVALO_SCOUTS = 2.5

const series = ref(props.plano.series.map(s => ({ ...s, voz: s.voz ? { ...s.voz } : null })))
const toggles = ref({ autoStore: false, autoPacs: false, doseReport: false, doseSr: false, ...props.plano.toggles })
const anatRef = ref(props.plano.anatRef ?? (props.plano.toggles?.om ? 'OM' : 'XY'))
const dir = ref(props.plano.dir ?? 'HF')
const posIdx = ref(props.plano.posIdx ?? 0)
const progresso = ref(series.value.map((_, i) => props.plano.progresso?.[i] ?? 0))

// estados: pronto | carregando | pre | exposicao | pos | pausado | concluido
const estado = ref(progresso.value.length && progresso.value.every(p => p >= 1) ? 'concluido' : 'pronto')
const estadoAntesPausa = ref('')
const atual = ref(0)
const infoAberta = ref(false)
const confirmarFim = ref(false)
const aviso = ref(null)
const local = ref(null)
const campoNumero = ref(null)
const linhaVoz = ref(null)
// O topograma acompanha o tamanho do scout: maior que a imagem da região → imagem maior (só neste exame).
const topograma = computed(() => topogramaDoProtocolo(props.patient?.protocol, Math.max(0, ...series.value.map(comprimento))))
const imagemVista = ref(null)

const FASES_ATIVAS = ['pre', 'delay', 'exposicao', 'pos', 'mesa']
const emAndamento = computed(() => ['carregando', ...FASES_ATIVAS, 'pausado'].includes(estado.value))
const concluido = computed(() => estado.value === 'concluido')
const algumFeito = computed(() => progresso.value.some(p => p > 0))
const cabecalho = computed(() => [
  { rotulo: 'Name', valor: props.patient?.name },
  { rotulo: 'ID', valor: props.patient?.id },
  { rotulo: 'Protocol', valor: props.patient?.protocol },
  { rotulo: 'Exam', valor: props.patient?.examNumber },
  { rotulo: 'Series', valor: '1' }
])
const dicaDisparo = computed(() => {
  if (estado.value === 'pausado') return 'Resume (continuar): retoma a aquisição; o comando de voz interrompido é repetido.'
  if (emAndamento.value) return 'Pause (pausar): interrompe a aquisição e o raio X.'
  return 'Start Scan (iniciar aquisição): toca o comando de voz, espera o Preset Delay e liga o raio X de cada scout.'
})
const rotuloDisparo = computed(() => {
  if (estado.value === 'pausado') return 'Resume'
  if (emAndamento.value) return 'Pause'
  return 'Start Scan'
})

// ── parâmetros ──
const loc = (txt) => {
  const m = /^([SI])\s*(\d+(?:\.\d+)?)/i.exec(String(txt || '').trim())
  return m ? (m[1].toUpperCase() === 'S' ? 1 : -1) * parseFloat(m[2]) : 0
}
const comprimento = (s) => Math.abs(loc(s.startLoc) - loc(s.endLoc))
// Mesa de até 1500 mm a 100 mm/s: o scout mais longo leva 15 s.
const duracao = (s) => Math.min(MESA_MAX_MM / VELOCIDADE_MESA, Math.max(1, comprimento(s) / VELOCIDADE_MESA))
const escala = computed(() => Math.max(10, Math.ceil(Math.max(...series.value.map(duracao)))))
const opcoesKv = (s) => (KV_SCOUT.includes(String(s.kv)) ? KV_SCOUT : [String(s.kv), ...KV_SCOUT])
const vistaDe = (i) => (i % 2 === 0 ? 'AP' : 'Perfil')

const vozOk = (s) => !!(s.voz && s.voz.pre && s.voz.pos)
const nomeIdioma = (codigo) => IDIOMAS.find(i => i.codigo === codigo)?.nome || codigo
const vozTitulo = (s) => vozOk(s)
  ? `${nomeComando(s.voz.pre)} / ${nomeComando(s.voz.pos)} · ${nomeIdioma(s.voz.idioma)}`
  : 'Sem comando de voz (opcional): clique para escolher'
const vozCurta = (s) => (vozOk(s) ? `${nomeComando(s.voz.pre)} / ${nomeComando(s.voz.pos)}` : 'Sem voz')

// Duração real dos áudios de voz (lida dos MP3), por idioma e comando.
const duracoesVoz = reactive({})
const chaveVoz = (s, campo) => `${s.voz.idioma}|${s.voz[campo]}`
// Comando de voz é opcional: sem o comando, a fase dele não existe (0 s).
const temComando = (s, campo) => !!(s.voz && s.voz[campo])
const durVoz = (s, campo) => (temComando(s, campo) ? duracoesVoz[chaveVoz(s, campo)] : 0)
// Preset Delay Time (quadro de voz): espera entre o comando Pre e o raio X. Padrão 3 s.
const presetDelay = (s) => { const d = Number(s.voz?.delay); return Number.isFinite(d) && d >= 0 ? d : 3 }
const totalSerie = (s) => {
  const pre = durVoz(s, 'pre'), pos = durVoz(s, 'pos')
  return pre == null || pos == null ? undefined : pre + presetDelay(s) + duracao(s) + pos
}
const fmt = (seg) => (seg == null ? '…' : `${seg.toFixed(1)} s`)
async function carregarDuracoes(lista) {
  await Promise.all(lista.flatMap(s => ['pre', 'pos'].filter(campo => temComando(s, campo)).map(async (campo) => {
    duracoesVoz[chaveVoz(s, campo)] = await duracaoComando(s.voz[campo], s.voz.idioma)
  })))
}
watch(() => series.value.map(s => (s.voz ? `${s.voz.idioma}|${s.voz.pre}|${s.voz.pos}` : '')).join(','), (_, antes) => {
  carregarDuracoes(series.value)
  if (antes !== undefined) emit('voz-alterada', series.value.map(s => (s.voz ? { ...s.voz } : null)))
}, { immediate: true })

function alterarMa(i, ev) {
  const valor = Number(ev.target.value)
  if (!Number.isFinite(valor) || ev.target.value === '' || valor < MA_MIN || valor > MA_MAX) {
    ev.target.value = series.value[i].ma
    mostrarAviso('Valor de mA fora do limite', [`O mA permitido vai de ${MA_MIN} a ${MA_MAX}.`, `A série ${i + 1} continua com ${series.value[i].ma} mA.`])
    return
  }
  series.value[i].ma = String(Math.round(valor))
}

async function abrirLocal(i, campo) {
  const atualTxt = series.value[i][campo]
  const m = /^([SI])\s*(\d+(?:\.\d+)?)/i.exec(String(atualTxt || ''))
  local.value = { linha: i, campo, dir: m ? m[1].toUpperCase() : 'S', numero: m ? String(parseFloat(m[2])) : '', erro: '' }
  await nextTick()
  campoNumero.value?.focus()
}
function salvarLocal() {
  const numero = Number(String(local.value.numero).replace(',', '.'))
  if (local.value.numero === '' || !Number.isFinite(numero) || numero < 0) {
    local.value.erro = 'Digite só números (ex.: 150 ou 150.5).'
    return
  }
  if (numero > MESA_MAX_MM) {
    local.value.erro = `A mesa vai até ${MESA_MAX_MM} mm.`
    return
  }
  series.value[local.value.linha][local.value.campo] = `${local.value.dir}${numero.toFixed(2)}`
  local.value = null
}

// ── topograma ──
const imagensProntas = computed(() => progresso.value.map((p, i) => (p > 0 ? i : -1)).filter(i => i >= 0))

// ── mensagens ──
const proximaPendente = () => progresso.value.findIndex(p => p < 1)
const pendentes = computed(() => series.value.filter((_, i) => progresso.value[i] < 1))
const totalPrevisto = computed(() => {
  const totais = pendentes.value.map(totalSerie)
  if (totais.some(t => t == null)) return undefined
  return totais.reduce((a, b) => a + b, 0) + INTERVALO_SCOUTS * Math.max(0, totais.length - 1)
})
const msgPaciente = computed(() => {
  const s = series.value[atual.value]
  switch (estado.value) {
    case 'pronto': return 'Position the patient at the landmark, then press [Start Scan].'
    case 'carregando': return 'Preparing the voice commands…'
    case 'pre': return `Voice command: "${nomeComando(s.voz.pre)}"`
    case 'delay': return 'Patient must hold the breath and remain still. X-ray starts after the preset delay.'
    case 'exposicao': return 'Patient must hold the breath and remain still.'
    case 'pos': return `Voice command: "${nomeComando(s.voz.pos)}"`
    case 'mesa': return 'Table moving to the next scout position. Patient must remain still.'
    case 'pausado': return 'Scan paused. Press [Resume] to continue.'
    default: return 'Scout acquisition complete. Patient may relax.'
  }
})
const msgScan = computed(() => {
  const s = series.value[atual.value]
  const total = series.value.length
  switch (estado.value) {
    case 'pronto': {
      const prox = series.value[Math.max(0, proximaPendente())]
      return `Prep Delay after [Start Scan] will be ${fmt(durVoz(prox, 'pre') == null ? undefined : durVoz(prox, 'pre') + presetDelay(prox))}. Total scan time: ${fmt(totalPrevisto.value)}`
    }
    case 'carregando': return 'Calculating the scan time…'
    case 'pre': return `Prep Delay — voice command before scout ${atual.value + 1} of ${total}`
    case 'delay': return `Preset Delay (${presetDelay(s).toFixed(1)} s) — X-ray for scout ${atual.value + 1} of ${total} starts next`
    case 'exposicao': return `X-RAY ON — Scout ${atual.value + 1} of ${total} · ${s.kv} kV · ${s.ma} mA · Plane ${s.scoutPlane}`
    case 'pos': return `Scout ${atual.value + 1} of ${total} done — voice command after scan`
    case 'mesa': return `Interscan delay (${INTERVALO_SCOUTS.toFixed(1)} s) — next: scout ${atual.value + 1} of ${total}`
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

// ── máquina de estados ──
// Cada Start Scan monta as fases das séries pendentes: Pre (áudio) → Preset Delay → exposição (scan) → Post (áudio).
// O Delay Timer mostra a soma do que falta de todas as fases, desde o clique até o fim.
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
  if (!f) { encerrarAquisicao(); return }
  const s = series.value[f.serie]
  atual.value = f.serie
  if (f.tipo === 'exposicao') {
    imagemVista.value = f.serie
    tocarRaio()
  } else if (f.tipo === 'mesa' || f.tipo === 'delay') {
    pararRaio()
    vozTerminou = true
  } else {
    pararRaio()
    vozTerminou = false
    esperaVoz = 0
    const id = k
    tocarComando(f.tipo === 'pre' ? s.voz.pre : s.voz.pos, s.voz.idioma).then(() => { if (faseAtual.value === id) vozTerminou = true })
  }
  estado.value = f.tipo
}
function encerrarAquisicao() {
  pararRaio()
  faseAtual.value = -1
  estado.value = 'concluido'
  // Scout completo: abre o protocolo do exame na hora (sem espera).
  proxima()
}
function passo() {
  agora.value = Date.now()
  if (!FASES_ATIVAS.includes(estado.value)) return
  const f = fases.value[faseAtual.value]
  decorrido.value = Math.min(f.dur, decorrido.value + TICK)
  if (f.tipo === 'exposicao') progresso.value[f.serie] = decorrido.value / f.dur
  if (decorrido.value >= f.dur) {
    // A fala real pode demorar um pouco mais que a duração do arquivo: o raio X só entra depois dela.
    if ((f.tipo === 'pre' || f.tipo === 'pos') && !vozTerminou && esperaVoz < TOLERANCIA_VOZ) { esperaVoz += TICK; return }
    if (f.tipo === 'exposicao') progresso.value[f.serie] = 1
    entrarNaFase(faseAtual.value + 1)
  }
}

function mostrarAviso(titulo, textos, acao = null) { aviso.value = { titulo, textos, acao } }

async function iniciarAquisicao() {
  estado.value = 'carregando'
  const lista = series.value.map((s, i) => ({ s, i })).filter(({ i }) => progresso.value[i] < 1)
  await carregarDuracoes(lista.map(x => x.s))
  if (estado.value !== 'carregando') return
  // Entre um scout e o próximo, a mesa leva INTERVALO_SCOUTS segundos para chegar à nova posição.
  fases.value = lista.flatMap(({ s, i }, k) => [
    ...(k > 0 ? [{ tipo: 'mesa', serie: i, dur: INTERVALO_SCOUTS }] : []),
    ...(temComando(s, 'pre') ? [{ tipo: 'pre', serie: i, dur: durVoz(s, 'pre') }] : []),
    ...(presetDelay(s) > 0 ? [{ tipo: 'delay', serie: i, dur: presetDelay(s) }] : []),
    { tipo: 'exposicao', serie: i, dur: duracao(s) },
    ...(temComando(s, 'pos') ? [{ tipo: 'pos', serie: i, dur: durVoz(s, 'pos') }] : [])
  ])
  entrarNaFase(0)
}

function acionarDisparo() {
  if (estado.value === 'pronto') {
    // O comando de voz é opcional: scout sem voz vai direto para o Preset Delay e o raio X.
    if (proximaPendente() !== -1) iniciarAquisicao()
  } else if (estado.value === 'pausado') {
    // Ao retomar, o comando de voz interrompido é repetido do início.
    if (estadoAntesPausa.value === 'exposicao') {
      estado.value = 'exposicao'
      tocarRaio()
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
  }
}
function fecharVoz() { linhaVoz.value = null }
// Como no Scout: o comando da série 1 é replicado nas outras.
function definirVoz(linha, v) {
  if (linha === 0) series.value.forEach(s => { s.voz = v ? { ...v } : null })
  else series.value[linha].voz = v ? { ...v } : null
}

function planoAtual() {
  return {
    ...props.plano,
    toggles: { ...toggles.value },
    anatRef: anatRef.value,
    dir: dir.value,
    posIdx: posIdx.value,
    series: series.value.map(s => ({ ...s, voz: s.voz ? { ...s.voz } : null })),
    progresso: [...progresso.value],
    inicioExame
  }
}

function repetirUltima() {
  const ultima = series.value.length - 1
  progresso.value[ultima] = 0
  atual.value = ultima
  estado.value = 'pronto'
}
function repetirGrupo() {
  progresso.value = series.value.map(() => 0)
  atual.value = 0
  imagemVista.value = null
  estado.value = 'pronto'
}
function voltar() { emit('voltar', planoAtual()) }
function proxima() { emit('proxima', planoAtual()) }
function pedirFim() { confirmarFim.value = true }
function encerrar() { confirmarFim.value = false; emit('end-exam') }

onMounted(() => {
  if (algumFeito.value) imagemVista.value = imagensProntas.value[imagensProntas.value.length - 1]
  timer = setInterval(passo, TICK * 1000)
})
onUnmounted(() => {
  clearInterval(timer)
  pararRaio()
  pararVoz()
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

/* progresso */
.progress-panel { flex: 1 0 auto; min-height: 130px; display: flex; gap: 12px; padding: 6px 10px; }
.progress-esq { flex: 1.3; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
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

.progress-dir { flex: 1.4; min-width: 380px; display: flex; flex-direction: column; gap: 6px; }
.tabela { width: 100%; border-collapse: collapse; }
.tabela th { color: #aac4e6; font-weight: bold; padding: 4px; text-align: center; border-bottom: 1px solid #3c6eac; }
.tabela td { padding: 4px; text-align: center; }
.tabela tr.atual td { background: rgba(243,156,18,.2); }
.tabela tr.feito td { color: #9fe3a5; }
.tabela select, .tabela input { width: 100%; max-width: 76px; padding: 4px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; font-size: var(--gama-font, 13px); text-align: center; }
.tabela select:disabled, .tabela input:disabled { opacity: .6; }
.loc { min-width: 76px; padding: 4px 6px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; font-size: var(--gama-font, 13px); cursor: pointer; }
.loc:hover:not(:disabled) { background: #2a5d9c; }
.loc:disabled { opacity: .6; cursor: not-allowed; }
.loc.voz { min-width: 120px; }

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
.acao-next { align-self: flex-start; margin-top: 2px; }

.status { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; background: rgba(0,0,0,.25); border: 1px solid #3c6eac; border-radius: 4px; padding: 3px 6px; }
.relogio { background: #f5d000; color: #000; font-weight: bold; padding: 1px 14px; border-radius: 2px; font-family: monospace; font-size: 14px; }
.status-msg { color: #cfe0f5; flex: 1; }

/* modais */
.modal-fundo { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; padding: 16px; }
.modal-caixa { background: #0b2c5d; border: 2px solid #f39c12; border-radius: 8px; padding: 18px 20px; max-width: min(900px, 100%); max-height: 90vh; overflow: auto; display: flex; flex-direction: column; gap: 12px; align-items: center; }
.modal-aviso { max-width: 460px; text-align: center; }
.modal-aviso p { margin: 0; line-height: 1.45; }
.modal-acoes { display: flex; gap: 10px; justify-content: center; }
.modal-local { width: 320px; }
.local-dirs { display: flex; gap: 8px; }
.local-dirs button { padding: 8px 14px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 5px; cursor: pointer; font-size: 14px; }
.local-dirs button.ativo { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
.local-num { display: flex; flex-direction: column; gap: 4px; align-items: center; }
.local-num input { width: 140px; padding: 6px; font-size: 16px; text-align: center; border-radius: 4px; border: 1px solid #5c8ebc; }
.erro { margin: 0; color: #ff9f9f; }
.tabela-info td, .tabela-info th { white-space: nowrap; }
.modal-nota { margin: 0; color: #aac4e6; font-size: 12px; text-align: center; }

@media (prefers-reduced-motion: reduce) {
  .disparo.ativo .trefoil { animation: none; }
  .barra-feito { transition: none; }
}
</style>
