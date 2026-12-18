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
          <div class="rt-caixa timer" :class="{ contando: mostrarTimer }">{{ mostrarTimer ? restanteTotal.toFixed(1) : '' }}</div>
        </div>
      </section>

      <!-- 3. Imagens axiais: nada antes do Start Scan; no raio X, os dados brutos; depois, as reconstruções -->
      <section class="gm-caixa video-panel">
        <div class="video-cab">
          <h3 class="gm-caixa-titulo">Axial Images</h3>
          <div v-if="telasProntas.length && !emAndamento" class="video-abas" role="tablist" aria-label="Reconstruções prontas">
            <button
              v-for="t in telasProntas"
              :key="t.id"
              role="tab"
              :aria-selected="tela?.id === t.id"
              :class="{ ativo: tela?.id === t.id }"
              :title="`Série ${t.serie}, ${t.rotulo} (${t.nome}): mostra uma imagem desta reconstrução.`"
              @click="verReconstrucao(t)"
            >S{{ t.serie }} {{ t.rotulo }}</button>
          </div>
        </div>
        <div class="video-area">
          <video
            v-show="visivel && tela?.url && !videoErro"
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
          <div v-if="visivel && (!tela?.url || videoErro)" class="video-vazio">
            <strong>Vídeo em produção</strong>
            <span>{{ tela?.nome || 'Este protocolo ainda não tem vídeo de cortes axiais.' }}</span>
          </div>
          <p v-else-if="!visivel" class="video-vazio">{{ textoEspera }}</p>
          <span v-if="estado === 'exposicao'" class="video-xray" aria-hidden="true">X-RAY</span>
          <span v-if="visivel && tela" class="video-legenda">S{{ tela.serie }} · {{ tela.rotulo }}</span>
        </div>
        <!-- Mesma lógica do Retro Recon: barra de porcentagem e número de imagens logo abaixo do vídeo. -->
        <div class="video-recon" aria-live="polite">
          <template v-if="barra">
            <div class="barra-recon"><div class="barra-recon-feito" :class="{ raio: barra.raio }" :style="{ width: (barra.pct * 100) + '%' }"></div></div>
            <span>{{ barra.texto }}</span>
          </template>
          <span v-else class="video-recon-vazio">{{ textoBarra }}</span>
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
            <tr><th>Series</th><th>Description</th><th>Scan Type</th><th>Start</th><th>End</th><th>Thick</th><th>kV</th><th>mA</th><th>Time(s)</th><th>Recon</th><th>Voice</th></tr>
          </thead>
          <tbody>
            <tr v-for="(a, i) in aquisicoes" :key="a.id" :class="{ atual: i === atual && (emAndamento || estado === 'pronto'), feito: serieCompleta(i) }">
              <td>{{ numeroSerie(i) }}</td>
              <td class="desc">{{ descricao(a) }}</td>
              <td>{{ a.scanType }}</td>
              <td>{{ a.start }}</td>
              <td>{{ a.end }}</td>
              <td>{{ a.thick }}</td>
              <td>{{ a.kv }}</td>
              <td>{{ a.ma }}</td>
              <td>{{ fmtNum(exposicao(i)) }}</td>
              <td :title="reconsDe(i).map(r => r.rotulo).join(', ')">{{ estadoRecon(i) }}</td>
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
      <button class="acao" :disabled="emAndamento" title="Prior Series (série anterior): volta para a janela anterior, o protocolo do exame, com as séries como estão." @click="voltar">Prior Series</button>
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
          <thead><tr><th>Series</th><th>Description</th><th>Start</th><th>End</th><th>Length</th><th>Voice Pre / Post</th><th>Pre</th><th>Prep Group</th><th>Delay</th><th>Exposure</th><th>Post</th><th>Recons</th></tr></thead>
          <tbody>
            <tr v-for="(a, i) in aquisicoes" :key="a.id">
              <td>{{ numeroSerie(i) }}</td><td>{{ descricao(a) }}</td><td>{{ a.start }}</td><td>{{ a.end }}</td>
              <td>{{ comprimento(a).toFixed(0) }} mm</td><td>{{ vozTitulo }}</td>
              <td>{{ grupoDe(i)[0] === i ? fmt(durVoz('pre')) : '—' }}</td><td>{{ fmt(itemDe(i).inicio) }}{{ itemDe(i).minimo ? ' (mín)' : '' }}</td><td>{{ fmt(esperaAntes(i)) }}</td><td>{{ fmt(exposicao(i)) }}</td><td>{{ grupoDe(i)[grupoDe(i).length - 1] === i ? fmt(durVoz('pos')) : '—' }}</td><td>{{ reconsDe(i).map(r => `${r.rotulo} ${fmt(durRecon(r))}`).join(' · ') || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p class="modal-nota">
          Exposure = duração do vídeo de dados brutos (sem vídeo: comprimento ÷ {{ VELOCIDADE_ESTIMADA.toFixed(1) }} mm/s, estimativa didática).
          As reconstruções começam {{ ESPERA_RECON }} s depois do fim do raio X, uma depois da outra, com {{ INTERVALO_RECON }} s entre elas; cada uma dura o tempo do seu vídeo.
          <template v-if="grupos.some(g => g.length > 1)">Várias fases: a sem contraste tem o seu Start; as fases com contraste vêm juntas no Start seguinte, cada uma no seu Prep Group.</template>
          Prep Group = tempo do Start Scan (início da injeção) até o raio X da série; nunca menos que o mínimo: comando de voz + delay mínimo ({{ presetDelay.toFixed(1) }} s, o Preset Delay) na 1ª série do Start, e fim do raio X anterior + delay mínimo nas seguintes.
          Delay = espera entre o fim da voz (ou do raio X anterior) e o raio X da série.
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
import { fasesDoProtocolo, rawdataDoProtocolo, duracaoVideo, infoVideo, tempoEstimado, gruposDeFases, VELOCIDADE_ESTIMADA, MAX_RECONS, FASE_SEM_CONTRASTE, prepPadraoDaFase } from '@/data/gama/videos.js'

const props = defineProps({
  patient: { type: Object, default: null },
  plano: { type: Object, required: true }
})
const emit = defineEmits(['end-exam', 'voltar'])

const BASE_URL = import.meta.env.BASE_URL
const TICK = 0.1
// Com Auto Scan, a mesa leva este tempo para ir ao início da série seguinte.
const INTERVALO_SERIES = 2.5
// Reconstruções: começam 3 s depois do fim do raio X e têm 1,5 s entre uma e outra.
const ESPERA_RECON = 3
const INTERVALO_RECON = 1.5
// Protocolo sem vídeo de reconstrução: uma reconstrução simulada com este tempo.
const RECON_SEM_VIDEO = 3

// ── séries do exame ──
// Cada fase de contraste do protocolo é uma série, com as reconstruções escolhidas no protocolo (Recons, até 3 por fase).
// Exames com várias fases: a fase sem contraste é um Start; as fases com contraste vêm juntas no Start seguinte.
const protocolo = props.plano.protocolo || props.patient?.protocol
const fases = fasesDoProtocolo(protocolo)
const rawdata = rawdataDoProtocolo(protocolo)
function montarAquisicoes() {
  const series = props.plano.series?.length ? props.plano.series : [{}]
  const n = Math.max(series.length, fases.length)
  return Array.from({ length: n }, (_, i) => ({
    ...series[Math.min(i, series.length - 1)],
    id: i,
    grupo: fases.length ? fases[Math.min(i, fases.length - 1)] : null
  }))
}
const aquisicoes = ref(montarAquisicoes())
// Grupos de séries que rodam num mesmo Start Scan.
const grupos = (() => {
  const n = aquisicoes.value.length
  if (fases.length < 2) return aquisicoes.value.map((_, i) => [i])
  const g = gruposDeFases(fases)
  for (let i = fases.length; i < n; i++) g.push([i])
  return g
})()
const grupoDe = (i) => grupos.find(g => g.includes(i)) || [i]
// Prep Group da série (protocolo do exame): tempo do Start Scan até o raio X da fase; null = automático (mínimo).
const prepDe = (i) => {
  const fase = aquisicoes.value[i]?.grupo?.fase
  const chave = fase || '_'
  const salvo = props.plano.prepGroups?.[chave]
  if (salvo != null && Number.isFinite(Number(salvo))) return Number(salvo)
  return fases.length > 1 || fase ? prepPadraoDaFase(fase) : null
}
const rotuloRecon = (v, g) => (g.videos.length > 1 || fases.length === 1 ? v.janela : v.fase.split(' / ')[0])
const reconsDe = (i) => {
  const a = aquisicoes.value[i]
  if (!a?.grupo) return [{ chave: 'sem-video', rotulo: 'Recon 1', nome: 'Reconstrução sem vídeo', url: '' }]
  let lista = a.grupo.videos.slice(0, MAX_RECONS)
  if (props.plano.recons?.length) {
    const escolhidas = lista.filter(v => props.plano.recons.includes(v.chave))
    if (escolhidas.length) lista = escolhidas
  }
  return lista.map(v => ({ chave: v.chave, rotulo: rotuloRecon(v, a.grupo), janela: v.janela, nome: v.nome, url: v.url, duracao: v.duracao }))
}

const toggles = ref({ autoStore: true, autoPacs: false, doseReport: false, doseSr: false, ...props.plano.toggles })
const anatRef = ref(props.plano.anatRef ?? 'OM')
const dir = ref(props.plano.dir ?? 'HF')
const posIdx = ref(props.plano.posIdx ?? 0)
// progresso = raio X (dados brutos) de cada série; reconFeitas = quantas reconstruções de cada série terminaram.
const progresso = ref(aquisicoes.value.map(() => 0))
const reconFeitas = ref(aquisicoes.value.map(() => 0))
const reconPct = ref(0)

// estados: pronto | carregando | pre | delay | exposicao | pos | espera | recon | intervalo | mesa | pausado | concluido
const estado = ref('pronto')
const estadoAntesPausa = ref('')
const atual = ref(0)
const infoAberta = ref(false)
const confirmarFim = ref(false)

const FASES_ATIVAS = ['pre', 'delay', 'exposicao', 'pos', 'espera', 'recon', 'intervalo', 'mesa']
const FASES_SCAN = ['pre', 'delay', 'exposicao', 'pos']
const emAndamento = computed(() => ['carregando', ...FASES_ATIVAS, 'pausado'].includes(estado.value))
const concluido = computed(() => estado.value === 'concluido')
const serieCompleta = (i) => progresso.value[i] >= 1 && reconFeitas.value[i] >= reconsDe(i).length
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
  return `${a.grupo.fase} · ${reconsDe(a.id).map(r => r.janela).join(' / ')}`
}
const dicaDisparo = computed(() => {
  if (estado.value === 'pausado') return 'Resume (continuar): retoma a aquisição ou a reconstrução; o comando de voz interrompido é repetido.'
  if (emAndamento.value) return 'Pause (pausar): interrompe o raio X, a reconstrução e os cortes axiais.'
  return 'Start Scan (iniciar aquisição): toca o comando de voz, espera o Preset Delay e liga o raio X (dados brutos); depois as reconstruções aparecem uma a uma.'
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
// Número de imagens da reconstrução: o No. Img do protocolo; sem ele, comprimento ÷ intervalo.
const numeroImagens = (a) => {
  const n = Number(a?.noImg)
  if (Number.isFinite(n) && n > 0) return Math.round(n)
  return Math.max(1, Math.round(comprimento(a) / (Number(a?.interval) || 1.25)) + 1)
}

// Raio X = duração do vídeo de dados brutos (lida do arquivo); sem o vídeo, estimativa pelo comprimento.
const raw = reactive({ ok: false, duracao: 0, lido: false })
const exposicao = (i) => (raw.ok ? raw.duracao : tempoEstimado(comprimento(aquisicoes.value[i])))
const duracoesRecon = reactive({})
const durRecon = (r) => (r.chave === 'sem-video' ? RECON_SEM_VIDEO : (duracoesRecon[r.chave] ?? r.duracao))
const escala = computed(() => Math.max(5, Math.ceil(Math.max(...aquisicoes.value.map((_, i) => exposicao(i))))))
async function carregarDuracoesVideo() {
  const chaves = [...new Set(aquisicoes.value.flatMap((_, i) => reconsDe(i).map(r => r.chave)).filter(c => c !== 'sem-video'))]
  await Promise.all([
    infoVideo(rawdata?.url).then(info => Object.assign(raw, info, { lido: true })),
    ...chaves.map(async (c) => { duracoesRecon[c] = await duracaoVideo(c) })
  ])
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
// Delay mínimo = Preset Delay Time (Voice Lights Timer, padrão 3 s): depois do comando de voz e entre uma fase e outra.
const presetDelay = computed(() => { const d = Number(voz.value.delay); return Number.isFinite(d) && d >= 0 ? d : 3 })
// Cronograma de um Start: cada série entra no seu Prep Group (contado do Start Scan = início da injeção), mas nunca
// antes do mínimo: 1ª série = voz + delay mínimo; as outras = fim do raio X anterior + delay mínimo.
function cronograma(g) {
  const v = durVoz('pre') || 0
  let fimAnterior = v
  return g.map((i, k) => {
    const minimo = fimAnterior + presetDelay.value
    const alvo = prepDe(i)
    const inicio = Math.max(alvo ?? 0, minimo)
    const item = { i, inicio, atraso: inicio - fimAnterior, minimo: alvo == null || alvo < minimo, primeira: k === 0 }
    fimAnterior = inicio + exposicao(i)
    return item
  })
}
const itemDe = (i) => cronograma(grupoDe(i)).find(x => x.i === i)
const esperaAntes = (i) => itemDe(i).atraso
const totalGrupo = (g) => {
  const pre = durVoz('pre'), pos = durVoz('pos')
  if (pre == null || pos == null) return undefined
  const c = cronograma(g)
  const ult = c[c.length - 1]
  return ult.inicio + exposicao(ult.i) + pos
}
const fmt = (seg) => (seg == null ? '…' : `${seg.toFixed(1)} s`)
const fmtNum = (seg) => (seg == null ? '…' : seg.toFixed(2))

// ── mensagens ──
const pendentes = () => progresso.value.map((p, i) => (p < 1 ? i : -1)).filter(i => i >= 0)
const gruposPendentes = () => grupos.map(g => g.filter(i => !serieCompleta(i))).filter(g => g.length)
const totalPrevisto = computed(() => {
  const todos = gruposPendentes()
  const lista = props.plano.autoScan ? todos : todos.slice(0, 1)
  const totais = lista.map(totalGrupo)
  if (totais.some(t => t == null)) return undefined
  return totais.reduce((a, b) => a + b, 0) + INTERVALO_SERIES * Math.max(0, totais.length - 1)
})
const posicaoMesa = computed(() => {
  const a = aquisicoes.value[atual.value]
  return formatarLocal(loc(a.start) + (loc(a.end) - loc(a.start)) * progresso.value[atual.value])
})
const faseCorrente = computed(() => fases_.value[faseAtual.value] || null)
const estadoVisivel = computed(() => (estado.value === 'pausado' ? estadoAntesPausa.value : estado.value))
// Com comando de voz, o paciente segura a respiração; sem ele, só fica parado.
const ficar = computed(() => (temComando('pre') ? 'Patient must hold the breath and remain still.' : 'Patient must remain still.'))
const msgPaciente = computed(() => {
  switch (estado.value) {
    case 'pronto': return ultimaFeita.value < 0
      ? 'Check the contrast and the patient position, then press [Start Scan].'
      : `Series ${numeroSerie(atual.value)} ready. Press [Start Scan] to continue.`
    case 'carregando': return 'Preparing the scan…'
    case 'pre': return `Voice command: "${nomeComando(voz.value.pre)}"`
    case 'delay': return faseCorrente.value?.entreFases ? `${ficar.value} Next contrast phase starts after the delay.` : `${ficar.value} X-ray starts after the delay.`
    case 'exposicao': return ficar.value
    case 'pos': return `Voice command: "${nomeComando(voz.value.pos)}"`
    case 'espera': case 'recon': case 'intervalo': return 'Scan done. Images are being reconstructed.'
    case 'mesa': return 'Table moving to the next series start position. Patient must remain still.'
    case 'pausado': return 'Paused. Press [Resume] to continue.'
    default: return 'Exam acquisition complete. Patient may relax.'
  }
})
const seriesDoGrupo = computed(() => {
  const g = grupoDe(atual.value)
  return g.length > 1 ? `Series ${numeroSerie(g[0])}–${numeroSerie(g[g.length - 1])}` : `Series ${numeroSerie(g[0])}`
})
const msgScan = computed(() => {
  const a = aquisicoes.value[atual.value]
  const total = aquisicoes.value.length
  const n = `${numeroSerie(atual.value)} (${atual.value + 1} of ${total})`
  const f = faseCorrente.value
  switch (estado.value) {
    case 'pronto': {
      const pre = durVoz('pre')
      const fasesTxt = grupoDe(atual.value).length > 1 ? ` · ${grupoDe(atual.value).length} phases` : ''
      return `Prep Delay after [Start Scan] will be ${fmt(pre == null ? undefined : itemDe(atual.value).inicio)}. Total scan time: ${fmt(totalPrevisto.value)}${fasesTxt}`
    }
    case 'carregando': return 'Calculating the scan time…'
    case 'pre': return `Prep Delay — voice command before series ${n}`
    case 'delay': return f?.entreFases
      ? `Prep Group ${f.inicio.toFixed(1)} s${f.minimo ? ' (minimum delay)' : ''} — X-ray for series ${n} (${a.grupo?.fase || ''}) starts next`
      : `Prep Group ${(f?.inicio ?? 0).toFixed(1)} s${f?.minimo ? ' (minimum)' : ''} — X-ray for series ${n} starts next`
    case 'exposicao': return `X-RAY ON — Series ${n} · ${a.scanType} · ${a.kv} kV · ${a.ma} mA · Table ${posicaoMesa.value}`
    case 'pos': return `${seriesDoGrupo.value} scanned — voice command after scan`
    case 'espera': return `${seriesDoGrupo.value} scanned — reconstruction starts in ${Math.max(0, f.dur - decorrido.value).toFixed(1)} s`
    case 'recon': return `Reconstructing series ${numeroSerie(atual.value)} — Recon ${f.recon + 1} of ${reconsDe(atual.value).length} (${f.r.rotulo})`
    case 'intervalo': return `Next recon in ${Math.max(0, f.dur - decorrido.value).toFixed(1)} s`
    case 'mesa': return `Interscan delay (${INTERVALO_SERIES.toFixed(1)} s) — next: series ${n}`
    case 'pausado': return 'Paused'
    default: return 'Scan and recon complete'
  }
})
const msgStatus = computed(() => {
  if (estado.value === 'exposicao') return 'Exposure in progress'
  if (['espera', 'recon', 'intervalo'].includes(estado.value)) return 'Reconstruction in progress'
  if (concluido.value) return `Exam complete: ${aquisicoes.value.length} series acquired and reconstructed. Press [End Exam] to finish.`
  if (emAndamento.value) return 'Scanning'
  return 'Ready to scan'
})
const estadoRecon = (i) => {
  const total = reconsDe(i).length
  const feitas = reconFeitas.value[i]
  if (feitas >= total) return `✓ ${total}`
  if (i === atual.value && ['recon', 'intervalo', 'espera'].includes(estadoVisivel.value)) {
    return `${feitas + 1}/${total} · ${Math.round(reconPct.value * 100)}%`
  }
  return progresso.value[i] >= 1 ? `${feitas}/${total}` : '—'
}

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

// ── vídeo ──
// Como o topograma no scout, nada aparece antes do Start Scan: o vídeo só fica visível a partir do raio X.
// No raio X roda o vídeo de dados brutos; depois, cada reconstrução roda no seu tempo. O botão de "play" é o Start Scan.
const videoEl = ref(null)
const tela = ref(null)
const videoErro = ref(false)
const visivel = ref(false)
const telaRaw = (i) => ({
  id: `${i}-raw`,
  serie: numeroSerie(i),
  rotulo: 'Raw data',
  // Arquivo ainda não publicado: fica sem url e a tela mostra "Vídeo em produção".
  url: rawdata && !(raw.lido && !raw.ok) ? rawdata.url : '',
  nome: rawdata ? `Dados brutos (${rawdata.arquivo})` : 'Este protocolo ainda não tem vídeo de dados brutos.'
})
const telaRecon = (i, k) => {
  const r = reconsDe(i)[k]
  return { id: `${i}-${r.chave}`, serie: numeroSerie(i), url: r.url, nome: r.nome, rotulo: r.rotulo, k }
}
const telasProntas = computed(() => aquisicoes.value.flatMap((_, i) =>
  reconsDe(i).slice(0, reconFeitas.value[i]).map((_, k) => telaRecon(i, k)).filter(t => t.url)))
async function carregarTela(t, momento = 0) {
  if (tela.value?.url !== t?.url) videoErro.value = false
  tela.value = t
  await nextTick()
  const v = videoEl.value
  if (!v || !t?.url) return
  const posicionar = () => { try { v.currentTime = momento === 'meio' ? (v.duration || 0) / 2 : momento } catch { /* sem dados ainda */ } }
  if (v.readyState >= 1) posicionar()
  else v.addEventListener('loadedmetadata', posicionar, { once: true })
  if (['exposicao', 'recon'].includes(estado.value)) v.play().catch(() => {})
  else v.pause()
}
// Depois do exame, as abas mostram uma imagem (o meio da série) de cada reconstrução pronta.
function verReconstrucao(t) {
  visivel.value = true
  carregarTela(t, 'meio')
}
const textoEspera = computed(() => {
  if (['pre', 'delay', 'carregando'].includes(estadoVisivel.value)) return 'Aguardando o raio X…'
  return 'As imagens axiais aparecem aqui depois do [Start Scan].'
})

// Barra abaixo do vídeo (igual ao Retro Recon): porcentagem e número de imagens.
const barra = computed(() => {
  const f = faseCorrente.value
  const ev = estadoVisivel.value
  if (!f || !emAndamento.value) return null
  const a = aquisicoes.value[f.serie]
  if (ev === 'exposicao') {
    const pct = progresso.value[f.serie]
    return { pct, raio: true, texto: `Aquisição (dados brutos)… ${Math.round(pct * 100)}% · Table ${posicaoMesa.value}` }
  }
  if (ev === 'recon') {
    const total = numeroImagens(a)
    const img = Math.max(1, Math.round(reconPct.value * total))
    return { pct: reconPct.value, raio: false, texto: `Recon ${f.recon + 1} de ${reconsDe(f.serie).length} (${f.r.rotulo}): ${Math.round(reconPct.value * 100)}% · imagem ${img} de ${total}` }
  }
  if (ev === 'delay') {
    const fase = a.grupo && fases.length > 1 ? ` (${a.grupo.fase})` : ''
    return { pct: decorrido.value / f.dur, raio: false, texto: `Raio X da série ${numeroSerie(f.serie)}${fase} em ${Math.max(0, f.dur - decorrido.value).toFixed(1)} s · Prep Group ${f.inicio.toFixed(1)} s${f.minimo ? ' (mínimo)' : ''}` }
  }
  if (ev === 'espera' || ev === 'intervalo') {
    return { pct: 0, raio: false, texto: `${ev === 'espera' ? 'Reconstrução' : 'Próxima reconstrução'} em ${Math.max(0, f.dur - decorrido.value).toFixed(1)} s` }
  }
  return null
})
const textoBarra = computed(() => {
  if (!emAndamento.value && (concluido.value || telasProntas.value.length)) {
    const i = Math.max(0, ultimaFeita.value)
    return `✓ Recon finalizada: série ${numeroSerie(i)}, ${reconsDe(i).length} reconstrução(ões) de ${numeroImagens(aquisicoes.value[i])} imagens`
  }
  return 'Recon: aguardando a aquisição'
})

// ── máquina de estados ──
// Série: Pre (voz) → Delay (Preset Delay, + Prep Group na 1ª) → raio X (dados brutos) → Post (voz)
//        → reconstruções (começam 3 s após o raio X; 1,5 s entre elas).
// Com Auto Scan, todas as séries pendentes seguem, com o deslocamento da mesa entre elas; sem ele, uma por vez.
let timer = null
const fases_ = ref([])
const faseAtual = ref(-1)
const decorrido = ref(0)
// O raio X (dados brutos) só começa quando o comando de voz termina de verdade.
const TOLERANCIA_VOZ = 8
let vozTerminou = true
let esperaVoz = 0
// Delay Timer: só o que falta até o fim do raio X e da voz (a reconstrução não conta).
const restanteTotal = computed(() => {
  if (faseAtual.value < 0) return 0
  let soma = 0
  for (let k = faseAtual.value; k < fases_.value.length; k++) {
    const f = fases_.value[k]
    if (!FASES_SCAN.includes(f.tipo)) { if (k === faseAtual.value) continue; else break }
    soma += k === faseAtual.value ? Math.max(0, f.dur - decorrido.value) : f.dur
  }
  return soma
})
const mostrarTimer = computed(() => emAndamento.value && FASES_SCAN.includes(estadoVisivel.value))

function entrarNaFase(k) {
  faseAtual.value = k
  decorrido.value = 0
  const f = fases_.value[k]
  if (!f) { terminarGrupo(); return }
  atual.value = f.serie
  estado.value = f.tipo
  if (f.tipo === 'pre' || (f.tipo === 'delay' && !f.entreFases) || f.tipo === 'mesa') {
    // Antes do raio X a tela fica vazia; o vídeo de dados brutos já vai carregando escondido.
    // Entre fases com contraste, a última imagem da fase anterior continua na tela.
    visivel.value = false
    const t = telaRaw(f.serie)
    if (tela.value?.id !== t.id) carregarTela(t)
  }
  if (f.tipo === 'exposicao') {
    tocarRaio()
    visivel.value = true
    carregarTela(telaRaw(f.serie))
  } else {
    pararRaio()
  }
  if (f.tipo === 'recon') {
    reconPct.value = 0
    visivel.value = true
    carregarTela(telaRecon(f.serie, f.recon))
  }
  if (f.tipo === 'pre' || f.tipo === 'pos') {
    vozTerminou = false
    esperaVoz = 0
    const id = k
    tocarComando(f.tipo === 'pre' ? voz.value.pre : voz.value.pos, voz.value.idioma).then(() => { if (faseAtual.value === id) vozTerminou = true })
  } else {
    vozTerminou = true
  }
}
function terminarGrupo() {
  pararRaio()
  faseAtual.value = -1
  const prox = aquisicoes.value.findIndex((_, i) => !serieCompleta(i))
  if (prox === -1) { estado.value = 'concluido'; return }
  atual.value = prox
  estado.value = 'pronto'
}
function sincronizarVideo(alvo) {
  const v = videoEl.value
  if (v && !videoErro.value && v.readyState >= 2 && Math.abs(v.currentTime - alvo) > 0.35) {
    try { v.currentTime = Math.min(alvo, v.duration || alvo) } catch { /* ignora */ }
  }
}
function passo() {
  agora.value = Date.now()
  if (!FASES_ATIVAS.includes(estado.value)) return
  const f = fases_.value[faseAtual.value]
  decorrido.value = Math.min(f.dur, decorrido.value + TICK)
  // Os cortes acompanham o tempo (corrige se o vídeo atrasar ou adiantar).
  if (f.tipo === 'exposicao') {
    progresso.value[f.serie] = decorrido.value / f.dur
    sincronizarVideo(decorrido.value)
  } else if (f.tipo === 'recon') {
    reconPct.value = decorrido.value / f.dur
    sincronizarVideo(decorrido.value)
  }
  if (decorrido.value >= f.dur) {
    // A fala real pode demorar um pouco mais que a duração do arquivo: espera por ela.
    if ((f.tipo === 'pre' || f.tipo === 'pos') && !vozTerminou && esperaVoz < TOLERANCIA_VOZ) { esperaVoz += TICK; return }
    if (f.tipo === 'exposicao') progresso.value[f.serie] = 1
    if (f.tipo === 'recon') { reconPct.value = 1; reconFeitas.value[f.serie] = f.recon + 1 }
    entrarNaFase(faseAtual.value + 1)
  }
}

// Um Start: Pre (voz) → para cada série do grupo, espera + raio X (dados brutos), em sequência → Post (voz)
// → 3 s → as reconstruções de cada série, uma depois da outra, com 1,5 s entre elas.
function fasesDoGrupo(g) {
  const pos = temComando('pos') ? durVoz('pos') : 0
  const ultima = g[g.length - 1]
  const recons = g.flatMap(i => reconsDe(i).map((r, k) => ({ i, r, k })))
  return [
    ...(temComando('pre') ? [{ tipo: 'pre', serie: g[0], dur: durVoz('pre') }] : []),
    ...cronograma(g).flatMap((c, k) => [
      ...(c.atraso > 0 ? [{ tipo: 'delay', serie: c.i, dur: c.atraso, entreFases: k > 0, inicio: c.inicio, minimo: c.minimo }] : []),
      { tipo: 'exposicao', serie: c.i, dur: exposicao(c.i) }
    ]),
    ...(pos ? [{ tipo: 'pos', serie: ultima, dur: pos }] : []),
    // A reconstrução começa 3 s depois do fim do raio X (o comando Post conta dentro desses 3 s).
    ...(ESPERA_RECON - pos > 0 ? [{ tipo: 'espera', serie: g[0], dur: ESPERA_RECON - pos }] : []),
    ...recons.flatMap((x, n) => [
      ...(n > 0 ? [{ tipo: 'intervalo', serie: x.i, dur: INTERVALO_RECON }] : []),
      { tipo: 'recon', serie: x.i, recon: x.k, r: x.r, dur: durRecon(x.r) }
    ])
  ]
}
async function iniciarAquisicao() {
  estado.value = 'carregando'
  await Promise.all([carregarDuracoesVoz(), carregarDuracoesVideo()])
  if (estado.value !== 'carregando') return
  const todos = gruposPendentes()
  const lista = props.plano.autoScan ? todos : todos.slice(0, 1)
  lista.flat().forEach(i => { progresso.value[i] = 0; reconFeitas.value[i] = 0 })
  fases_.value = lista.flatMap((g, k) => [
    ...(k > 0 ? [{ tipo: 'mesa', serie: g[0], dur: INTERVALO_SERIES }] : []),
    ...fasesDoGrupo(g)
  ])
  entrarNaFase(0)
}

function acionarDisparo() {
  if (estado.value === 'pronto') {
    if (aquisicoes.value.some((_, i) => !serieCompleta(i))) iniciarAquisicao()
  } else if (estado.value === 'pausado') {
    // Ao retomar, o comando de voz interrompido é repetido do início.
    const antes = estadoAntesPausa.value
    if (antes === 'pre' || antes === 'pos') {
      entrarNaFase(faseAtual.value)
    } else {
      estado.value = antes
      if (antes === 'exposicao') tocarRaio()
      if (antes === 'exposicao' || antes === 'recon') videoEl.value?.play().catch(() => {})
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

function limparTela() {
  visivel.value = false
  tela.value = null
  videoEl.value?.pause()
}
function repetirUltima() {
  const i = ultimaFeita.value
  progresso.value[i] = 0
  reconFeitas.value[i] = 0
  atual.value = i
  limparTela()
  estado.value = 'pronto'
}
function repetirGrupo() {
  progresso.value = aquisicoes.value.map(() => 0)
  reconFeitas.value = aquisicoes.value.map(() => 0)
  atual.value = 0
  limparTela()
  estado.value = 'pronto'
}
function voltar() {
  emit('voltar', { ...props.plano, toggles: { ...toggles.value }, anatRef: anatRef.value, dir: dir.value, posIdx: posIdx.value, inicioExame })
}
function encerrar() { confirmarFim.value = false; emit('end-exam') }

onMounted(() => {
  carregarDuracoesVoz()
  carregarDuracoesVideo()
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
.video-recon { flex: 0 0 auto; min-height: 30px; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 12px; color: #cfe0f5; text-align: center; }
.video-recon-vazio { color: #8fa6c6; }
.barra-recon { width: 90%; height: 6px; background: rgba(255,255,255,.15); border-radius: 3px; overflow: hidden; }
.barra-recon-feito { height: 100%; background: #f39c12; transition: width .1s linear; }
.barra-recon-feito.raio { background: #f5d000; }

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
  .barra-feito, .barra-recon-feito { transition: none; }
}
</style>
