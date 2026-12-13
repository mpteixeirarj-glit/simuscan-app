<template>
  <div class="scan-root">
    <!-- ══ TOPO: 3 retângulos ══ -->
    <div class="scan-top">
      <!-- 1. Paciente, mesa e botões -->
      <section class="caixa info-panel">
        <div class="info-header">
          <span>Name: <strong>{{ patient?.name || '—' }}</strong></span>
          <span>ID: <strong>{{ patient?.id || '—' }}</strong></span>
          <span>Protocol: <strong>{{ patient?.protocol || '—' }}</strong></span>
          <span>Exam: <strong>{{ patient?.examNumber || '—' }}</strong></span>
          <span>Series: <strong>1</strong></span>
        </div>
        <div class="info-body">
          <div class="mesa-box" :class="{ travada: emAndamento }">
            <img :src="imagemMesa" alt="Posicionamento do paciente na mesa">
            <button class="mesa-zona zona-cima" :disabled="emAndamento" title="Girar a posição do paciente" aria-label="Girar a posição do paciente" @click="girarPosicao"></button>
            <button class="mesa-zona zona-baixo" :disabled="emAndamento" title="Girar a posição do paciente" aria-label="Girar a posição do paciente" @click="girarPosicao"></button>
            <button class="mesa-zona zona-esq" :disabled="emAndamento" title="Trocar Head First / Feet First" aria-label="Trocar Head First / Feet First" @click="trocarDirecao"></button>
            <button class="mesa-zona zona-dir" :disabled="emAndamento" title="Trocar Head First / Feet First" aria-label="Trocar Head First / Feet First" @click="trocarDirecao"></button>
          </div>
          <div class="info-campos">
            <div class="campo"><span class="rotulo">Anatomical Reference</span><span class="valor-caixa">{{ toggles.om ? 'OM' : 'XY' }}</span></div>
            <div class="campo"><span class="rotulo">Patient Orientation</span><span class="valor">{{ rotuloDirecao(dir) }}</span></div>
            <div class="campo"><span class="rotulo">Patient Position</span><span class="valor">{{ POSICOES[posIdx] }}</span></div>
          </div>
        </div>
        <div class="info-toggles">
          <button class="tg" disabled title="Copia orientação, posição e referência anatômica da série anterior">Copy Pt.Orient. Pt.Position Anat.Ref.</button>
          <button class="tg" :class="{ ativo: toggles.autoStore }" @click="toggles.autoStore = !toggles.autoStore">Auto Store</button>
          <button class="tg" :class="{ ativo: toggles.autoPacs }" @click="toggles.autoPacs = !toggles.autoPacs">Auto Transfer PACS</button>
          <button class="tg" :class="{ ativo: toggles.doseReport }" @click="toggles.doseReport = !toggles.doseReport">Dose Report Auto Transfer PACS</button>
          <button class="tg" :class="{ ativo: toggles.doseSr }" @click="toggles.doseSr = !toggles.doseSr">Dose SR Report Auto Transfer PACS</button>
        </div>
        <div class="series-desc">
          <span class="rotulo">Series Description</span>
          <span class="valor-linha">{{ plano.seriesDesc }}</span>
        </div>
      </section>

      <!-- 2. Real Time Information -->
      <section class="caixa rt-panel" aria-live="polite">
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
          <div class="rt-caixa timer" :class="{ contando: emAndamento }">{{ emAndamento ? restanteTotal.toFixed(1) : '' }}</div>
        </div>
      </section>

      <!-- 3. Topograma -->
      <section class="caixa topo-panel">
        <div class="topo-abas" v-if="imagensProntas.length > 1">
          <button v-for="i in imagensProntas" :key="i" :class="{ ativo: imagemVista === i }" @click="imagemVista = i">{{ vistaDe(i) }}</button>
        </div>
        <div class="topo-imagem">
          <template v-if="imagemVista !== null">
            <div class="topo-quadro" :class="{ real: temImagemReal(imagemVista) }" :style="{ '--revelado': (revelacao(imagemVista) * 100) + '%' }">
              <img v-if="temImagemReal(imagemVista)" :src="topograma[vistaDe(imagemVista)]" class="topo-img" :alt="`Topograma ${vistaDe(imagemVista)} — ${topograma.nome}`" @error="falhou[vistaDe(imagemVista)] = true">
              <img v-else-if="vistaDe(imagemVista) === 'AP'" :src="BASE_URL + 'imagens/esqueleto-simples.png'" class="topo-img topo-simulado" alt="Topograma AP (simulado)">
              <svg v-else class="topo-img topo-perfil-svg" viewBox="0 0 100 220" role="img" aria-label="Topograma em perfil (simulado)">
                <defs><radialGradient id="osso" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#f0f0f0"/><stop offset="1" stop-color="#9a9a9a"/></radialGradient></defs>
                <path d="M50 6 C66 6 72 18 70 30 C69 38 64 42 60 44 L60 52 C70 56 74 66 72 84 C70 102 66 112 66 124 C66 138 70 150 68 168 C66 186 62 200 60 214 L46 214 C46 196 44 182 44 168 C44 150 40 138 38 124 C36 108 34 92 36 74 C38 60 42 54 46 50 L44 44 C34 40 30 30 32 20 C34 10 40 6 50 6 Z" fill="#5d5d5d"/>
                <path d="M54 52 C58 70 60 88 58 106 C56 120 56 132 58 146" fill="none" stroke="url(#osso)" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 2"/>
                <ellipse cx="50" cy="24" rx="15" ry="17" fill="none" stroke="#e8e8e8" stroke-width="3"/>
                <path d="M46 74 C40 84 40 98 46 108" fill="none" stroke="#bdbdbd" stroke-width="3"/>
                <path d="M52 168 L52 210" stroke="url(#osso)" stroke-width="6" stroke-linecap="round"/>
              </svg>
              <div class="topo-cortina"></div>
            </div>
            <span class="topo-legenda">{{ vistaDe(imagemVista) }}<template v-if="topograma"> · {{ topograma.nome }}</template> · Scout {{ imagemVista + 1 }}<template v-if="!temImagemReal(imagemVista)"> (simulado)</template></span>
          </template>
          <p v-else class="topo-vazio">A imagem do topograma aparece aqui durante o scan.</p>
        </div>
      </section>
    </div>

    <!-- ══ SCAN PROGRESS ══ -->
    <section class="caixa progress-panel">
      <div class="progress-esq">
        <div class="progress-botoes">
          <button class="mini" disabled title="Planejamento de biópsia: não se aplica ao scout">Biopsy Rx</button>
          <button class="mini" @click="infoAberta = true">More Info</button>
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
              <td><button class="loc" :disabled="emAndamento" @click="abrirLocal(i, 'startLoc')">{{ s.startLoc }}</button></td>
              <td><button class="loc" :disabled="emAndamento" @click="abrirLocal(i, 'endLoc')">{{ s.endLoc }}</button></td>
              <td><button class="loc voz" :class="{ falta: !vozOk(s) }" :disabled="emAndamento" :title="vozTitulo(s)" @click="linhaVoz = i">{{ vozCurta(s) }}</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ══ AÇÕES ══ -->
    <div class="acoes">
      <button class="acao" :disabled="emAndamento" @click="pedirFim">End Exam</button>
      <button class="acao" :disabled="emAndamento || !algumFeito" title="Repete a última série do scout" @click="repetirUltima">Repeat Series</button>
      <button class="acao" disabled title="Desativado no simulador">One More</button>
      <button class="acao" :disabled="emAndamento || !algumFeito" title="Repete todas as séries do scout" @click="repetirGrupo">Repeat Last Group</button>
      <button class="acao" :disabled="emAndamento" title="Volta para a tela anterior (Scout)" @click="voltar">Return</button>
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
      <button class="acao acao-next" :disabled="emAndamento" title="Pula o scout e abre a edição do protocolo do exame" @click="proxima">Next Series</button>
    </div>

    <div class="status">
      <span class="relogio">{{ relogio }}</span>
      <span class="status-msg">{{ msgStatus }}</span>
      <button v-if="autoAvanco > 0" class="mini" @click="cancelarAvanco">Ficar nesta tela</button>
    </div>

    <!-- ══ MODAIS ══ -->
    <div v-if="aviso" class="modal-fundo" @click.self="aviso = null">
      <div class="modal-caixa modal-aviso" role="alertdialog" aria-labelledby="aviso-titulo">
        <h3 id="aviso-titulo">{{ aviso.titulo }}</h3>
        <p v-for="(t, k) in aviso.textos" :key="k">{{ t }}</p>
        <div class="modal-acoes">
          <button v-if="aviso.acao" class="acao destaque" @click="aviso.acao.fazer">{{ aviso.acao.rotulo }}</button>
          <button class="acao" @click="aviso = null">{{ aviso.acao ? 'Cancelar' : 'OK' }}</button>
        </div>
      </div>
    </div>

    <div v-if="local" class="modal-fundo" @click.self="local = null">
      <div class="modal-caixa modal-local" role="dialog" aria-labelledby="local-titulo">
        <h3 id="local-titulo">{{ local.campo === 'startLoc' ? 'Start' : 'End' }} · Série {{ local.linha + 1 }}</h3>
        <div class="local-dirs">
          <button :class="{ ativo: local.dir === 'S' }" @click="local.dir = 'S'">S · Superior</button>
          <button :class="{ ativo: local.dir === 'I' }" @click="local.dir = 'I'">I · Inferior</button>
        </div>
        <label class="local-num">
          <span>Posição (mm)</span>
          <input ref="campoNumero" v-model="local.numero" type="text" inputmode="decimal" placeholder="ex.: 150" @input="local.numero = local.numero.replace(/[^\d.,]/g, '')" @keyup.enter="salvarLocal">
        </label>
        <p v-if="local.erro" class="erro">{{ local.erro }}</p>
        <div class="modal-acoes">
          <button class="acao destaque" @click="salvarLocal">OK</button>
          <button class="acao" @click="local = null">Cancel</button>
        </div>
      </div>
    </div>

    <div v-if="infoAberta" class="modal-fundo" @click.self="infoAberta = false">
      <div class="modal-caixa" role="dialog" aria-labelledby="info-titulo">
        <h3 id="info-titulo">Scan Information</h3>
        <table class="tabela tabela-info">
          <thead><tr><th>#</th><th>View</th><th>Plane</th><th>kV</th><th>mA</th><th>Start</th><th>End</th><th>Length</th><th>Scan</th><th>Voice Pre / Post</th><th>Pre</th><th>Post</th><th>Total</th></tr></thead>
          <tbody>
            <tr v-for="(s, i) in series" :key="s.id">
              <td>{{ i + 1 }}</td><td>{{ vistaDe(i) }}</td><td>{{ s.scoutPlane }}°</td><td>{{ s.kv }}</td><td>{{ s.ma }}</td><td>{{ s.startLoc }}</td><td>{{ s.endLoc }}</td>
              <td>{{ comprimento(s).toFixed(0) }} mm</td><td>{{ duracao(s).toFixed(1) }} s</td><td>{{ vozTitulo(s) }}</td>
              <td>{{ fmt(durVoz(s, 'pre')) }}</td><td>{{ fmt(durVoz(s, 'pos')) }}</td><td>{{ fmt(totalSerie(s)) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="modal-nota">Tempo de cada scout = comprimento da varredura ÷ {{ VELOCIDADE_MESA }} mm/s (valor didático). Pre/Post = duração do áudio do comando de voz. A contagem do Delay Timer soma, para cada série, Pre + scan + Post.</p>
        <button class="acao" @click="infoAberta = false">Close</button>
      </div>
    </div>

    <VoiceCommandModal
      v-if="linhaVoz !== null"
      :model-value="series[linhaVoz].voz"
      @update:model-value="v => { series[linhaVoz].voz = v }"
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
import ConfirmModal from '@/components/gama/ConfirmModal.vue'
import VoiceCommandModal from '@/components/gama/VoiceCommandModal.vue'
import { tocarComando, pararVoz, duracaoComando, nomeComando, IDIOMAS } from '@/data/gama/comandosVoz.js'
import { topogramaDoProtocolo } from '@/data/gama/topogramas.js'
import { POSICOES, rotuloDirecao, imagemPosicao, KV_SCOUT, PLANOS_SCOUT, MA_MIN, MA_MAX } from '@/data/gama/posicionamento.js'

const props = defineProps({
  patient: { type: Object, default: null },
  plano: { type: Object, required: true }
})
const emit = defineEmits(['end-exam', 'voltar', 'proxima'])

const BASE_URL = import.meta.env.BASE_URL
const VELOCIDADE_MESA = 100
const TICK = 0.1
const AVANCO_SEGUNDOS = 4

const series = ref(props.plano.series.map(s => ({ ...s, voz: s.voz ? { ...s.voz } : null })))
const toggles = reactive({ ...props.plano.toggles })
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
const autoAvanco = ref(0)
const topograma = topogramaDoProtocolo(props.patient?.protocol)
const falhou = reactive({ AP: false, Perfil: false })
const imagemVista = ref(null)

const emAndamento = computed(() => ['carregando', 'pre', 'exposicao', 'pos', 'pausado'].includes(estado.value))
const concluido = computed(() => estado.value === 'concluido')
const algumFeito = computed(() => progresso.value.some(p => p > 0))
const imagemMesa = computed(() => imagemPosicao(dir.value, posIdx.value))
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
const duracao = (s) => Math.min(10, Math.max(1, comprimento(s) / VELOCIDADE_MESA))
const escala = computed(() => Math.max(10, Math.ceil(Math.max(...series.value.map(duracao)))))
const opcoesKv = (s) => (KV_SCOUT.includes(String(s.kv)) ? KV_SCOUT : [String(s.kv), ...KV_SCOUT])
const vistaDe = (i) => (i % 2 === 0 ? 'AP' : 'Perfil')
const temImagemReal = (i) => !!topograma && !falhou[vistaDe(i)]

const vozOk = (s) => !!(s.voz && s.voz.pre && s.voz.pos)
const nomeIdioma = (codigo) => IDIOMAS.find(i => i.codigo === codigo)?.nome || codigo
const vozTitulo = (s) => vozOk(s)
  ? `${nomeComando(s.voz.pre)} / ${nomeComando(s.voz.pos)} · ${nomeIdioma(s.voz.idioma)}`
  : 'Sem comando de voz: clique para escolher'
const vozCurta = (s) => (vozOk(s) ? `${nomeComando(s.voz.pre)} / ${nomeComando(s.voz.pos)}` : 'Selecionar')

// Duração real dos áudios de voz (lida dos MP3), por idioma e comando.
const duracoesVoz = reactive({})
const chaveVoz = (s, campo) => `${s.voz.idioma}|${s.voz[campo]}`
const durVoz = (s, campo) => (vozOk(s) ? duracoesVoz[chaveVoz(s, campo)] : undefined)
const totalSerie = (s) => {
  const pre = durVoz(s, 'pre'), pos = durVoz(s, 'pos')
  return pre == null || pos == null ? undefined : pre + duracao(s) + pos
}
const fmt = (seg) => (seg == null ? '…' : `${seg.toFixed(1)} s`)
async function carregarDuracoes(lista) {
  await Promise.all(lista.filter(vozOk).flatMap(s => ['pre', 'pos'].map(async (campo) => {
    duracoesVoz[chaveVoz(s, campo)] = await duracaoComando(s.voz[campo], s.voz.idioma)
  })))
}
watch(() => series.value.map(s => (vozOk(s) ? `${s.voz.idioma}|${s.voz.pre}|${s.voz.pos}` : '')).join(','), () => carregarDuracoes(series.value), { immediate: true })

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
  series.value[local.value.linha][local.value.campo] = `${local.value.dir}${numero.toFixed(2)}`
  local.value = null
}

// ── manequim ──
function girarPosicao() { posIdx.value = (posIdx.value + 1) % POSICOES.length }
function trocarDirecao() { dir.value = dir.value === 'HF' ? 'FF' : 'HF' }

// ── topograma ──
const imagensProntas = computed(() => progresso.value.map((p, i) => (p > 0 ? i : -1)).filter(i => i >= 0))
const revelacao = (i) => progresso.value[i] || 0

// ── mensagens ──
const proximaPendente = () => progresso.value.findIndex(p => p < 1)
const pendentes = computed(() => series.value.filter((_, i) => progresso.value[i] < 1))
const totalPrevisto = computed(() => {
  const totais = pendentes.value.map(totalSerie)
  return totais.some(t => t == null) ? undefined : totais.reduce((a, b) => a + b, 0)
})
const msgPaciente = computed(() => {
  const s = series.value[atual.value]
  switch (estado.value) {
    case 'pronto': return 'Position the patient at the landmark, then press [Start Scan].'
    case 'carregando': return 'Preparing the voice commands…'
    case 'pre': return `Voice command: "${nomeComando(s.voz.pre)}"`
    case 'exposicao': return 'Patient must hold the breath and remain still.'
    case 'pos': return `Voice command: "${nomeComando(s.voz.pos)}". Table moving to the next position.`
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
      return vozOk(prox)
        ? `Prep Delay after [Start Scan] will be ${fmt(durVoz(prox, 'pre'))}. Total scan time: ${fmt(totalPrevisto.value)}`
        : 'Select the voice command of each series to calculate the scan time.'
    }
    case 'carregando': return 'Calculating the scan time…'
    case 'pre': return `Prep Delay — voice command before scout ${atual.value + 1} of ${total}`
    case 'exposicao': return `X-RAY ON — Scout ${atual.value + 1} of ${total} · ${s.kv} kV · ${s.ma} mA · Plane ${s.scoutPlane}`
    case 'pos': return `Scout ${atual.value + 1} of ${total} done — voice command after scan`
    case 'pausado': return 'Scan paused'
    default: return 'Scan complete'
  }
})
const msgStatus = computed(() => {
  if (autoAvanco.value > 0) return `Scout complete. Opening the exam protocol in ${autoAvanco.value} s…`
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
// Cada Start Scan monta as fases das séries pendentes: Pre (áudio) → exposição (scan) → Post (áudio).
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
  iniciarAvanco()
}
function passo() {
  agora.value = Date.now()
  if (!['pre', 'exposicao', 'pos'].includes(estado.value)) return
  const f = fases.value[faseAtual.value]
  decorrido.value = Math.min(f.dur, decorrido.value + TICK)
  if (f.tipo === 'exposicao') progresso.value[f.serie] = decorrido.value / f.dur
  if (decorrido.value >= f.dur) {
    // A fala real pode demorar um pouco mais que a duração do arquivo: o raio X só entra depois dela.
    if (f.tipo !== 'exposicao' && !vozTerminou && esperaVoz < TOLERANCIA_VOZ) { esperaVoz += TICK; return }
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
  fases.value = lista.flatMap(({ s, i }) => [
    { tipo: 'pre', serie: i, dur: durVoz(s, 'pre') },
    { tipo: 'exposicao', serie: i, dur: duracao(s) },
    { tipo: 'pos', serie: i, dur: durVoz(s, 'pos') }
  ])
  entrarNaFase(0)
}

function acionarDisparo() {
  if (estado.value === 'pronto') {
    const semVoz = series.value.findIndex(s => !vozOk(s))
    if (semVoz !== -1) {
      mostrarAviso('Selecione o comando de voz', [
        'Antes de iniciar o scan, escolha para cada série o comando de voz Pre (início), o Post (fim) e o idioma.',
        `A série ${semVoz + 1} ainda não tem comando de voz.`
      ], { rotulo: 'Selecionar agora', fazer: () => { aviso.value = null; linhaVoz.value = semVoz } })
      return
    }
    if (proximaPendente() !== -1) iniciarAquisicao()
  } else if (estado.value === 'pausado') {
    // Ao retomar, o comando de voz interrompido é repetido do início.
    if (estadoAntesPausa.value === 'exposicao') {
      estado.value = 'exposicao'
      tocarRaio()
    } else {
      entrarNaFase(faseAtual.value)
    }
  } else if (['pre', 'exposicao', 'pos'].includes(estado.value)) {
    estadoAntesPausa.value = estado.value
    estado.value = 'pausado'
    pararRaio()
    pararVoz()
  }
}
function fecharVoz() { linhaVoz.value = null }

// ── avanço automático para a próxima tela ──
let avancoTimer = null
function iniciarAvanco() {
  autoAvanco.value = AVANCO_SEGUNDOS
  avancoTimer = setInterval(() => {
    autoAvanco.value--
    if (autoAvanco.value <= 0) { cancelarAvanco(); proxima() }
  }, 1000)
}
function cancelarAvanco() {
  clearInterval(avancoTimer)
  avancoTimer = null
  autoAvanco.value = 0
}

function planoAtual() {
  return {
    ...props.plano,
    toggles: { ...toggles },
    dir: dir.value,
    posIdx: posIdx.value,
    series: series.value.map(s => ({ ...s, voz: s.voz ? { ...s.voz } : null })),
    progresso: [...progresso.value],
    inicioExame
  }
}

function repetirUltima() {
  cancelarAvanco()
  const ultima = series.value.length - 1
  progresso.value[ultima] = 0
  atual.value = ultima
  estado.value = 'pronto'
}
function repetirGrupo() {
  cancelarAvanco()
  progresso.value = series.value.map(() => 0)
  atual.value = 0
  imagemVista.value = null
  estado.value = 'pronto'
}
function voltar() { cancelarAvanco(); emit('voltar', planoAtual()) }
function proxima() { cancelarAvanco(); emit('proxima', planoAtual()) }
function pedirFim() { cancelarAvanco(); confirmarFim.value = true }
function encerrar() { confirmarFim.value = false; emit('end-exam') }

onMounted(() => {
  if (algumFeito.value) imagemVista.value = imagensProntas.value[imagensProntas.value.length - 1]
  timer = setInterval(passo, TICK * 1000)
})
onUnmounted(() => {
  clearInterval(timer)
  cancelarAvanco()
  pararRaio()
  pararVoz()
})
</script>

<style scoped>
.scan-root { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 6px; padding: 8px; box-sizing: border-box; color: #e8eef7; font-size: var(--gama-font, 13px); overflow: auto; }
h3 { margin: 0; color: #f39c12; font-size: 15px; }
.caixa { background: rgba(11,44,93,.55); border: 1px solid #3c6eac; border-radius: 6px; }

/* topo: 3 retângulos */
.scan-top { display: flex; gap: 8px; flex: 0 0 auto; }
.info-panel { flex: 1.6; min-width: 0; padding: 6px 10px; display: flex; flex-direction: column; gap: 6px; }
.info-header { display: flex; flex-wrap: wrap; gap: 2px 14px; color: #aac4e6; }
.info-header strong { color: #f39c12; }
.info-body { display: flex; gap: 10px; align-items: stretch; }
.mesa-box { position: relative; flex: 0 0 48%; max-width: 260px; background: #fff; border-radius: 4px; display: flex; align-items: center; justify-content: center; padding: 4px; }
.mesa-box img { width: 100%; max-height: 104px; object-fit: contain; user-select: none; pointer-events: none; }
.mesa-zona { position: absolute; padding: 0; background: transparent; border: none; border-radius: 4px; cursor: pointer; }
.mesa-zona:hover:not(:disabled) { background: rgba(243,156,18,.2); }
.mesa-zona:disabled { cursor: not-allowed; }
.zona-cima { top: 0; left: 20%; right: 20%; height: 25%; }
.zona-baixo { bottom: 0; left: 20%; right: 20%; height: 25%; }
.zona-esq { left: 0; top: 25%; bottom: 25%; width: 20%; }
.zona-dir { right: 0; top: 25%; bottom: 25%; width: 20%; }
.info-campos { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.campo { display: flex; flex-direction: column; gap: 2px; }
.rotulo { color: #aac4e6; }
.valor { font-weight: bold; }
.valor-caixa { align-self: flex-start; min-width: 44px; text-align: center; padding: 3px 10px; background: #1c4e8c; border: 1px solid #5c8ebc; border-radius: 4px; font-weight: bold; }
.info-toggles { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
.tg { min-height: 38px; padding: 3px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 5px; font-size: 12px; line-height: 1.1; cursor: pointer; }
.tg.ativo { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
.tg:disabled { opacity: .55; cursor: not-allowed; }
.series-desc { display: flex; align-items: center; gap: 10px; }
.valor-linha { flex: 1; max-width: 260px; padding: 3px 8px; background: #fff; color: #000; border-radius: 4px; font-weight: bold; }

.rt-panel { flex: 1; min-width: 200px; padding: 6px 10px; display: flex; flex-direction: column; gap: 4px; }
.rt-panel h3 { text-align: center; }
.rt-bloco { display: flex; flex-direction: column; gap: 3px; }
.rt-titulo { text-align: center; color: #aac4e6; }
.rt-caixa { min-height: 36px; padding: 6px 8px; background: #fff; color: #102a50; border-radius: 4px; line-height: 1.3; }
.rt-caixa.alerta { background: #f5d000; color: #000; font-weight: bold; }
.rt-timer { align-items: center; }
.rt-caixa.timer { width: 100px; min-height: 34px; text-align: center; font-size: 20px; font-weight: bold; font-family: monospace; }
.rt-caixa.timer.contando { background: #f39c12; color: #000; }

.topo-panel { flex: 1; min-width: 180px; padding: 6px; display: flex; flex-direction: column; gap: 4px; }
.topo-abas { display: flex; gap: 4px; justify-content: center; }
.topo-abas button { padding: 2px 10px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 4px; cursor: pointer; font-size: 12px; }
.topo-abas button.ativo { background: #f39c12; color: #000; font-weight: bold; }
/* A área tem altura própria (a da linha): a imagem se ajusta a ela e não estica o painel. */
.topo-imagem { position: relative; flex: 1 1 0; min-height: 150px; background: #000; border-radius: 4px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.topo-quadro { position: absolute; top: 4px; bottom: 22px; left: 50%; transform: translateX(-50%); aspect-ratio: 1 / 2; }
.topo-quadro.real { left: 4px; right: 4px; transform: none; aspect-ratio: auto; }
.topo-img { width: 100%; height: 100%; object-fit: contain; display: block; }
.topo-simulado { object-fit: cover; object-position: center; filter: grayscale(1) contrast(1.4) brightness(.95); }
/* A cortina cobre a parte ainda não adquirida: a imagem "desce" conforme o scan avança. */
.topo-cortina { position: absolute; left: 0; right: 0; bottom: 0; top: var(--revelado); background: #000; transition: top .1s linear; }
.topo-legenda { position: absolute; bottom: 3px; left: 0; right: 0; text-align: center; color: #aac4e6; font-size: 12px; }
.topo-vazio { color: #6f87a8; text-align: center; margin: 0; padding: 0 8px; }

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
.loc.voz.falta { border-color: #f39c12; color: #f39c12; }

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

@media (max-width: 1100px) {
  .scan-top { flex-wrap: wrap; }
  .info-panel { flex-basis: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .disparo.ativo .trefoil { animation: none; }
  .barra-feito, .topo-cortina { transition: none; }
}
</style>
