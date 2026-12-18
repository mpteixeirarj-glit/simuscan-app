<template>
  <div class="gama-root">
    <div v-if="isMobile && isPortrait" class="rotate-overlay">
      <div class="rotate-content">
        <div class="rotate-icon">
          <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="28" y="8" width="24" height="40" rx="3"
                  stroke="#3498db" stroke-width="2.5" fill="none"/>
            <rect x="32" y="12" width="16" height="28" rx="1"
                  fill="rgba(52,152,219,0.1)"/>
            <circle cx="40" cy="44" r="2" fill="#3498db"/>
            <path d="M16 40 A24 24 0 0 1 64 40"
                  stroke="#e91e8c" stroke-width="2.5"
                  stroke-linecap="round" fill="none"
                  stroke-dasharray="6 3"/>
            <polyline points="60,34 64,40 58,42"
                      stroke="#e91e8c" stroke-width="2.5"
                      stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h2 class="rotate-title">Gire o dispositivo</h2>
        <p class="rotate-desc">O console Gama Healthcare foi projetado para uso em <strong>modo paisagem</strong>.</p>
        <p class="rotate-hint">Gire seu dispositivo horizontalmente para continuar.</p>
        <button class="rotate-btn-back" title="Volta para a tela de escolha do sistema (Gama ou Sigma)." @click="$router.push('/escolha')">← Voltar à escolha de sistema</button>
      </div>
    </div>
    <template v-else>
    <div id="master-container" :class="{ 'viewer-active': state.viewerMode }">
      <!-- TELA DE AQUISIÇÃO -->
      <div class="main" id="screen-acquisition">
        <div class="header" id="header-acq" style="position:relative">
          <svg class="icon" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>
          SIMULADOR DE TC : SISTEMA GAMA HEALTHCARE (MODO DE AQUISIÇÃO)
          <svg class="icon" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>
          <span class="console-version">{{ version }}</span>
          <button class="hdr-view-toggle" @click="toggleViewMode" title="Alternar para modo de Visualização">⇌ Viewer</button>
        </div>

        <div class="screen">
          <InitialPartial v-if="state.panel === 'initial'" />
          <PatientPanel
            v-else-if="state.panel === 'patient'"
            :prefill="state.prefill"
            :estado="state.retornando ? state.patientState : null"
            :iniciar-em="state.retornando ? 'protocol' : 'patient'"
            @cancel="state.panel = 'initial'"
            @ok="onPatientOk"
          />
          <WorklistPanel
            v-else-if="state.panel === 'worklist'"
            @close="state.panel = 'initial'"
            @start-exam="onStartFromWorklist"
          />
          <TopogramaPartial
            v-else-if="state.panel === 'topograma'"
            ref="topoRef"
            :patient="state.currentPatient"
            :inicial="state.retomarTopo ? state.planoScout : null"
            :vozes-salvas="vozesDoProtocolo"
            :padrao-protocolo="ajustesDoProtocolo"
            @voz-alterada="guardarVozes"
            @cancel="encerrarExame"
            @accept="aceitarTopograma"
          />
          <ScanScoutPartial
            v-else-if="state.panel === 'scan_scout'"
            :patient="state.currentPatient"
            :plano="state.planoScout"
            @voz-alterada="guardarVozes"
            @end-exam="encerrarExame"
            @voltar="voltarAoScout"
            @proxima="abrirProtocoloExame"
          />
          <ProtocolManagerFull
            v-else-if="state.panel === 'protocolo_exame'"
            :exame="dadosExame"
            @marcacao="m => { state.marcacao = m }"
            @bolus="v => { state.bolus = v }"
            @voltar="voltarDoProtocoloExame"
            @aceitar="abrirAquisicaoExame"
          />
          <AquisicaoExamePartial
            v-else-if="state.panel === 'aquisicao_exame'"
            :patient="state.currentPatient"
            :plano="state.planoExame"
            @voltar="voltarAoProtocoloExame"
            @end-exam="encerrarExame"
          />
          <DataScreenPartial v-else-if="state.panel === 'data_screen'" @back="state.panel = 'initial'" />
          <ReconManagerPartial v-else-if="state.panel === 'recon_manager'" @back="state.panel = 'initial'" />
          <RetroReconList v-else-if="state.panel === 'retro_recon'" @back="state.panel = 'initial'" @openViewer="state.panel = 'retro_recon_viewer'" />
          <RetroReconViewer v-else-if="state.panel === 'retro_recon_viewer'" @back="state.panel = 'retro_recon'" @quit="state.panel = 'initial'" />
          <CalibracaoDiariaPartial v-else-if="state.panel === 'calibracao_diaria'" @back="state.panel = 'initial'" />
          <ScannerUtilPartial v-else-if="state.panel === 'scanner_util'" @back="state.panel = 'initial'" />
        </div>

        <!-- BARRA PRINCIPAL -->
        <div class="bottom-bar" v-if="barraPrincipal">
          <button @click="novoExame" data-tooltip="Examination (exame): inicia o cadastro de um paciente novo.">Examination</button>
          <button @click="state.panel = 'worklist'" data-tooltip="Patient Schedule (agenda): lista de exames agendados (worklist).">Patient Schedule</button>
          <button @click="router.push({ name: 'protocolos' })" data-tooltip="Protocol Manager (gerenciador de protocolos): vê e edita os protocolos.">Protocol Manager</button>
          <button @click="state.panel = 'data_screen'" data-tooltip="Data Screen (tela de dados): abre as imagens para análise.">Data Screen</button>
          <button @click="state.panel = 'retro_recon'" id="btn-recon-manager" data-tooltip="Retro Recon (reconstrução retroativa): reconstrói de novo séries já feitas.">Retro Recon</button>
          <button @click="state.panel = 'calibracao_diaria'" data-tooltip="Daily Prep (preparo diário): aquecimento do tubo e calibração de ar.">Daily Prep</button>
          <button @click="state.panel = 'scanner_util'" data-tooltip="Scanner Util (utilitários): phantom, calibração de ar e modo de serviço.">Scanner Util</button>
          <button @click="router.push({ name: 'escolha' })" data-tooltip="Return System (voltar ao sistema): volta à escolha entre Gama e Sigma.">Return System</button>
        </div>

        <!-- BARRA TOPOGRAMA -->
        <div class="bottom-bar" id="bottom-bar-topogram" v-else-if="state.panel === 'topograma'" role="toolbar">
          <div class="group-left">
            <button class="btn-cancel" @click="encerrarExame" data-tooltip="Cancel (cancelar): cancela o exame e volta à tela inicial.">Cancel</button>
          </div>
          <div class="group-center">
            <button @click="voltarSelecao" data-tooltip="Return (voltar): volta à seleção de protocolos, mantendo os dados do paciente.">Return</button>
            <button @click="voltarSelecao" data-tooltip="Prior Series (série anterior): volta para a janela anterior, a seleção de protocolos, mantendo os dados do paciente.">Prior Series</button>
            <button data-tooltip="Next Series (próxima série): ainda sem função no simulador.">Next Series</button>
            <button @click="topoNewSeries" data-tooltip="Create New Series (criar série): acrescenta um scout igual ao último (até 4).">Create New Series</button>
            <button @click="topoRepeatSeries" data-tooltip="Repeat Series (repetir série): copia os dados do Scout 1 para os outros.">Repeat Series</button>
            <button @click="topoDeleteSeries" data-tooltip="Delete Series (excluir série): remove o último scout.">Delete Series</button>
            <button class="toggle-btn" :class="{ active: topoAutoTransfer }" @click="topoAutoTransfer = !topoAutoTransfer" data-tooltip="Series Auto Transfer (envio automático): manda as imagens do scout ao PACS.">Series Auto Transfer</button>
          </div>
          <div class="group-right">
            <button class="btn-accept" @click="aceitarTopograma" data-tooltip="Accept (aceitar): confirma os scouts e abre a aquisição.">Accept</button>
          </div>
        </div>
      </div>

      <!-- TELA DE VISUALIZAÇÃO -->
      <div class="main" id="screen-viewer">
        <div class="header" style="background-color: #005f9e; position: relative;">
          <svg class="icon" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>
          SIMULADOR DE TC : SISTEMA GAMA HEALTHCARE (MODO DE VISUALIZAÇÃO)
          <svg class="icon" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>
          <button class="hdr-view-toggle" @click="toggleViewMode" title="Voltar ao modo de Aquisição">⇌ Aquisição</button>
        </div>
        <div class="screen">
          <h1 style="color:white;text-align:center;margin:auto;">Área de Visualização e Edição de Exames</h1>
        </div>
        <div class="bottom-bar"></div>
      </div>
    </div>

    <audio ref="sndIn" :src="BASE_URL + 'sons/swoosh_in.mp3'" preload="auto"></audio>
    <audio ref="sndOut" :src="BASE_URL + 'sons/swoosh_out.mp3'" preload="auto"></audio>
    </template>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { APP_VERSION } from '@/version.js'
import InitialPartial from '@/components/gama/partials/InitialPartial.vue'
import PatientPanel from '@/components/gama/PatientPanel.vue'
import WorklistPanel from '@/components/gama/WorklistPanel.vue'
import TopogramaPartial from '@/components/gama/partials/TopogramaPartial.vue'
import ScanScoutPartial from '@/components/gama/partials/ScanScoutPartial.vue'
import ProtocolManagerFull from '@/components/gama/ProtocolManagerFull.vue'
import AquisicaoExamePartial from '@/components/gama/partials/AquisicaoExamePartial.vue'
import { acharProtocolo, useProtocolos, scoutDoProtocolo, POSICIONAMENTO_PADRAO } from '@/data/gama/protocolos.js'
import DataScreenPartial from '@/components/gama/partials/DataScreenPartial.vue'
import ReconManagerPartial from '@/components/gama/partials/ReconManagerPartial.vue'
import CalibracaoDiariaPartial from '@/components/gama/partials/CalibracaoDiariaPartial.vue'
import ScannerUtilPartial from '@/components/gama/partials/ScannerUtilPartial.vue'
import RetroReconList from '@/components/gama/partials/RetroReconList.vue'
import RetroReconViewer from '@/components/gama/partials/RetroReconViewer.vue'

const router = useRouter()
useProtocolos()
const BASE_URL = import.meta.env.BASE_URL
const version = APP_VERSION

const state = reactive({
  panel: 'initial',
  currentPatient: null,
  prefill: null,
  patientState: null,
  planoScout: null,
  // Séries do exame aceitas no protocolo do exame (aquisição das imagens).
  planoExame: null,
  retomarTopo: false,
  retornando: false,
  viewerMode: false,
  // Comando de voz escolhido no Scout: vale só durante este exame (o protocolo não muda).
  vozProtocolo: null,
  // Marcação do exame sobre o topograma (frações da imagem), feita no protocolo do exame.
  marcacao: null,
  // Bolus Tracking do exame: configuração e linha de monitoramento no topograma.
  bolus: null
})

const topoAutoTransfer = ref(false)
const sndIn = ref(null)
const sndOut = ref(null)

const isPortrait = ref(false)
const isMobile   = ref(false)

function checkOrientation() {
  const w = window.innerWidth
  const h = window.innerHeight
  isMobile.value   = w < 1024
  isPortrait.value = h > w
}

onMounted(() => {
  checkOrientation()
  window.addEventListener('resize', checkOrientation)
  window.addEventListener('orientationchange', checkOrientation)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkOrientation)
  window.removeEventListener('orientationchange', checkOrientation)
})

// Scout, aquisições e protocolo do exame têm os próprios botões: a barra principal some nelas.
const barraPrincipal = computed(() => !['topograma', 'scan_scout', 'protocolo_exame', 'aquisicao_exame'].includes(state.panel))

function toggleViewMode() {
  if (state.viewerMode) sndOut.value?.play()
  else sndIn.value?.play()
  state.viewerMode = !state.viewerMode
}

function novoExame() {
  state.vozProtocolo = null
  state.prefill = null
  state.retornando = false
  state.panel = 'patient'
}

function onPatientOk({ estado, ...patientData }) {
  if (state.vozProtocolo?.protocolo !== patientData.protocol) state.vozProtocolo = null
  state.currentPatient = patientData
  state.patientState = estado
  state.retornando = false
  state.planoScout = null
  state.planoExame = null
  state.marcacao = null
  state.bolus = null
  state.retomarTopo = false
  state.panel = 'topograma'
}

function voltarSelecao() {
  state.retornando = true
  state.panel = 'patient'
}

function onStartFromWorklist(patientData) {
  state.vozProtocolo = null
  state.prefill = patientData
  state.retornando = false
  state.panel = 'patient'
}

// Topogram series manipulation — delegated to TopogramaPartial via a provide/inject or ref
// The topogram component handles its own internal series state
const topoRef = ref(null)
// Ajustes salvos no Protocol Manager para o protocolo do exame (aparecem já no Scout).
const ajustesDoProtocolo = computed(() => {
  // Tudo vem do protocolo (o mesmo do Protocol Manager, com as edições salvas): scout, voz, posição e botões.
  const nome = state.currentPatient?.protocol
  const p = acharProtocolo(nome)
  const { scoutMm, sentido, voz, referencia, nomeReferencia } = scoutDoProtocolo(nome)
  const pos = { ...POSICIONAMENTO_PADRAO(), ...(p ? { dir: p.dir, posIdx: p.posIdx, anatRef: p.anatRef, toggles: p.toggles } : {}) }
  return { scoutMm, sentido, voz, referencia, nomeReferencia, dir: pos.dir ?? 'HF', posIdx: pos.posIdx ?? 0, anatRef: pos.anatRef || 'OM', toggles: { ...POSICIONAMENTO_PADRAO().toggles, ...(pos.toggles || {}) } }
})
const vozesDoProtocolo = computed(() =>
  state.vozProtocolo?.protocolo === state.currentPatient?.protocol ? state.vozProtocolo.vozes : null)
function guardarVozes(vozes) {
  state.vozProtocolo = { protocolo: state.currentPatient?.protocol, vozes }
}
const dadosExame = computed(() => {
  const p = state.planoScout
  return {
    protocolo: state.currentPatient?.protocol,
    paciente: state.currentPatient,
    dir: p?.dir,
    posIdx: p?.posIdx,
    anatRef: p?.anatRef,
    toggles: p?.toggles,
    voz: p?.series?.find(s => s.voz?.pre && s.voz?.pos)?.voz ?? null,
    // Topogramas adquiridos e a marcação do exame feita sobre eles.
    scout: { series: p?.series || [], progresso: p?.progresso || [] },
    marcacao: state.marcacao,
    bolus: state.bolus,
    // Voltando da aquisição do exame: séries e ajustes como estavam no Accept.
    plano: state.planoExame
  }
})
// Fim (ou cancelamento) do exame simulado: tudo o que foi mudado só neste exame volta ao padrão do protocolo.
function encerrarExame() {
  state.vozProtocolo = null
  state.planoScout = null
  state.planoExame = null
  state.marcacao = null
  state.bolus = null
  state.retomarTopo = false
  state.panel = 'initial'
}
function aceitarTopograma() {
  const plano = topoRef.value?.estado()
  if (!plano) return
  state.planoScout = { ...plano, inicioExame: state.planoScout?.inicioExame }
  state.panel = 'scan_scout'
}
function voltarAoScout(plano) {
  state.planoScout = plano
  state.retomarTopo = true
  state.panel = 'topograma'
}
function abrirProtocoloExame(plano) {
  state.planoScout = plano
  state.panel = 'protocolo_exame'
}
function abrirAquisicaoExame(plano) {
  state.planoExame = { ...plano, inicioExame: state.planoScout?.inicioExame }
  state.panel = 'aquisicao_exame'
}
// Prior Series / Cancel no protocolo do exame: volta à aquisição do scout. Com o plano (Prior Series), as edições
// deste exame ficam guardadas e voltam quando o protocolo do exame for aberto de novo.
function voltarDoProtocoloExame(plano) {
  if (plano) state.planoExame = { ...plano, inicioExame: state.planoScout?.inicioExame }
  state.panel = 'scan_scout'
}
function voltarAoProtocoloExame(plano) {
  state.planoExame = plano
  state.panel = 'protocolo_exame'
}
function topoNewSeries() { topoRef.value?.createNewSeries() }
function topoRepeatSeries() { topoRef.value?.repeatSeries() }
function topoDeleteSeries() { topoRef.value?.deleteSeries() }
</script>

<style>
@import '@/assets/css/rotate-overlay.css';

/* Tablet landscape */
@media (max-width: 1023px) and (orientation: landscape) {
  .gama-root .bottom-bar button { font-size: 11px !important; padding: 6px 8px !important; }
  .gama-root .header { font-size: 13px !important; }
  .gama-root .screen { overflow-y: auto; -webkit-overflow-scrolling: touch; }
  .gama-root input, .gama-root select, .gama-root textarea { font-size: 16px !important; }
}

/* Estilos globais do simulador Gama */
.gama-root { --gama-font: 13px; margin: 0; padding: 0; overflow: hidden; height: 100vh; height: 100dvh; }
body:has(.gama-root) { margin: 0; font-family: Arial, sans-serif; background-color: #f0f0f0; height: 100vh; height: 100dvh; overflow: hidden; }

.gama-root #master-container { width: 200%; height: 100%; display: flex; transform: none; transition: transform 0.5s cubic-bezier(0.77, 0, 0.175, 1); }
.gama-root #master-container.viewer-active { transform: translateX(-50%); }
.gama-root .main { width: 50%; height: 100%; flex-shrink: 0; display: flex; flex-direction: column; background: #003366; }
.gama-root .header { background: #cc0000; color: white; text-align: center; padding: 0.5rem; font-weight: bold; font-size: 16px; display: flex; justify-content: center; align-items: center; gap: 5px; }
.gama-root .header .icon { width: 15px; height: 15px; fill: #87CEEB; }
.gama-root .screen { flex-grow: 1; background: linear-gradient(to bottom right, #0b2c5d, #1c4e8c); border: 1px solid #000; margin: 1rem; position: relative; display: flex; overflow: hidden; }
.gama-root #screen-viewer .screen { justify-content: center; align-items: center; }

.gama-root .bottom-bar { display: flex; flex-wrap: wrap; justify-content: center; gap: .8rem; background: #003366; padding: .8rem; }
.gama-root .bottom-bar button { background: #ffffff10; color: white; border: 1px solid #ccc; padding: .7rem 1.2rem; border-radius: 5px; font-size: 13px; cursor: pointer; width: 150px; height: 50px; position: relative; transition: background .3s ease; display: flex; align-items: center; justify-content: center; }
.gama-root .bottom-bar button:hover { background: #ffffff30; }
.gama-root .bottom-bar button::after { content: attr(data-tooltip); position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%) translateY(-5px); background-color: #333; color: #fff; padding: 6px 10px; border-radius: 4px; border: 1px solid #555; font-size: 13px; white-space: normal; width: max-content; max-width: 240px; text-align: center; z-index: 20; opacity: 0; pointer-events: none; transition: opacity .2s ease, transform .2s ease; }
.gama-root .bottom-bar button:hover::after { opacity: 1; transform: translateX(-50%) translateY(-10px); }

.gama-root .btn-disabled { background: #555 !important; color: #999 !important; cursor: not-allowed !important; border-color: #777 !important; }
.gama-root .btn-disabled:hover { background: #555 !important; }

.gama-root #bottom-bar-topogram { margin: 0 12px 12px; border-radius: 6px; border-top: 1px solid rgba(255,255,255,.08); justify-content: space-between; }
.gama-root .group-left, .gama-root .group-center, .gama-root .group-right { display: flex; gap: 10px; }
.gama-root #bottom-bar-topogram button { width: auto; min-width: 116px; padding: .5rem .8rem; height: 44px; border-radius: 8px; }
.gama-root .btn-cancel { background: #dc3545; border-color: #b73a47; }
.gama-root .btn-cancel:hover { background: #c82333; }
.gama-root .btn-accept { background: #f39c12; border-color: #c5860e; }
.gama-root .btn-accept:hover { background: #e08e0b; }

.gama-root .hdr-view-toggle { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,.15); border: 1px solid rgba(255,255,255,.35); color: white; padding: 4px 12px; border-radius: 5px; font-size: var(--gama-font, 13px); font-weight: bold; cursor: pointer; transition: background .2s; }
.gama-root .hdr-view-toggle:hover { background: rgba(255,255,255,.3); }

.gama-root .toggle-btn { background: rgba(0,0,0,.25) !important; border: 1px solid rgba(255,255,255,.2) !important; }
.gama-root .toggle-btn.active { background-color: #f39c12 !important; color: #000 !important; border-color: #f39c12 !important; }

.gama-root .console-version { position: absolute; left: 12px; bottom: 4px; font-size: 10px; color: rgba(255,255,255,0.4); letter-spacing: 1px; }

/* Telas de toque: a dica de "passar o mouse" grudava depois do toque. */
@media (hover: none) {
  .gama-root .bottom-bar button::after { display: none; }
}

/* Celular deitado: cabeçalho e barra compactos, área de trabalho rolável com altura mínima utilizável. */
@media (orientation: landscape) and (max-height: 500px) {
  .gama-root .header { padding: 3px 90px 3px 8px; font-size: 12px !important; gap: 4px; }
  .gama-root .header .icon { width: 10px; height: 10px; }
  .gama-root .hdr-view-toggle { right: 6px; padding: 2px 8px; font-size: 11px; }
  .gama-root .console-version { display: none; }
  .gama-root .screen { flex: 1 1 0; margin: 4px 6px; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; }
  .gama-root #screen-acquisition .screen > * { min-height: 440px; flex-shrink: 0; }
  .gama-root .bottom-bar { flex-shrink: 0; flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden; justify-content: flex-start; gap: 6px; padding: 4px 6px; }
  .gama-root .series-grid input, .gama-root .series-grid select { font-size: 13px !important; }
  .gama-root .bottom-bar button { flex: 1 0 auto; width: auto; height: 34px; padding: 4px 10px !important; font-size: 12px !important; }
  .gama-root #bottom-bar-topogram { margin: 0 6px 4px; }
  .gama-root #bottom-bar-topogram button { min-width: 0; height: 34px; padding: 4px 8px !important; }
  .gama-root .group-left, .gama-root .group-center, .gama-root .group-right { gap: 6px; flex-shrink: 0; }
}
</style>
