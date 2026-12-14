<template>
  <div class="gm-tela">
    <!-- ══ Linha superior: os mesmos 3 retângulos do Scan e do Protocolo do exame ══ -->
    <div class="gm-linha-superior">
      <PainelPosicionamento
        :cabecalho="cabecalho"
        v-model:dir="patientDir"
        v-model:pos-idx="patientPosIdx"
        v-model:anat-ref="anatRef"
        v-model:toggles="toggles"
      >
        <template #rodape>
          <label for="seriesDesc" class="rodape-rotulo">Series Description</label>
          <input id="seriesDesc" class="rodape-campo" type="text" v-model="seriesDesc">
        </template>
      </PainelPosicionamento>

      <section class="gm-caixa">
        <h3 class="gm-caixa-titulo">Dados do Paciente</h3>
        <div class="dados" v-if="patient">
          <div class="dado"><span>Paciente</span><strong>{{ patient.name }}</strong></div>
          <div class="dado"><span>ID</span><strong>{{ patient.id }}</strong></div>
          <div class="dado"><span>Nascimento</span><strong>{{ patient.birthdate }}</strong></div>
          <div class="dado"><span>Idade</span><strong>{{ patient.age }}</strong></div>
          <div class="dado"><span>Sexo</span><strong>{{ patient.sex }}</strong></div>
          <div class="dado"><span>Médico</span><strong>{{ patient.physician }}</strong></div>
          <div class="dado"><span>Protocolo</span><strong>{{ patient.protocol }}</strong></div>
        </div>
      </section>

      <section class="gm-caixa voz-painel" :class="{ pendente: faltaVoz }" aria-live="polite">
        <h3 class="gm-caixa-titulo">Voice Command</h3>
        <p v-if="faltaVoz" class="voz-alerta" role="alert">⚠ Selecione o comando de voz de cada scout antes de aceitar.</p>
        <p v-else class="voz-ok">✓ Comando de voz definido. Ele fica salvo enquanto este protocolo estiver selecionado.</p>
        <ul class="voz-lista">
          <li v-for="(row, ri) in seriesData" :key="row.id" :class="{ falta: !vozOk(row) }">
            <span class="voz-num">Scout {{ ri + 1 }}</span>
            <span class="voz-desc">{{ vozOk(row) ? `${nomeComando(row.voz.pre)} / ${nomeComando(row.voz.pos)}` : 'Não selecionado' }}</span>
            <button class="voz-btn" :title="`${vozOk(row) ? 'Alterar' : 'Selecionar'} o comando de voz do Scout ${ri + 1}${ri === 0 ? ' (vale também para os outros scouts)' : ''}.`" @click="linhaVoz = ri">{{ vozOk(row) ? 'Alterar' : 'Selecionar' }}</button>
          </li>
        </ul>
        <p v-if="seriesData.length > 1" class="voz-dica">O comando escolhido no Scout 1 vale também para os outros scouts.</p>
      </section>
    </div>

    <div class="series-grid-wrap">
      <table class="series-grid">
        <tbody>
          <tr>
            <td class="grid-header scout">Scout Number</td>
            <td class="grid-header">Scan Type</td>
            <td class="grid-header">Start Loc.</td>
            <td class="grid-header">End Loc.</td>
            <td class="grid-header">kV</td>
            <td class="grid-header">mA</td>
            <td class="grid-header">Scout Plane</td>
            <td class="grid-header">Voice</td>
            <td class="grid-header">Lights</td>
            <td class="grid-header">WW/WL</td>
          </tr>
          <tr v-for="(row, ri) in seriesData" :key="row.id">
            <td><input type="text" :value="ri + 1" readonly></td>
            <td><input type="text" v-model="row.scanType"></td>
            <td><input type="text" v-model="row.startLoc"></td>
            <td><input type="text" v-model="row.endLoc"></td>
            <td>
              <select v-model="row.kv">
                <option v-for="k in KV_SCOUT" :key="k">{{ k }}</option>
              </select>
            </td>
            <td><input type="text" v-model="row.ma"></td>
            <td>
              <select v-model="row.scoutPlane">
                <option v-for="pl in PLANOS_SCOUT" :key="pl">{{ pl }}</option>
              </select>
            </td>
            <td>
              <button class="voice-btn" :class="{ ativo: vozOk(row), falta: !vozOk(row) }" :title="tituloVoz(row)" @click="linhaVoz = ri">
                <template v-if="vozOk(row)">
                  <span>{{ abrevia(row.voz.pre) }}</span><span>{{ abrevia(row.voz.pos) }}</span>
                </template>
                <template v-else>Selecionar</template>
              </button>
            </td>
            <td><select v-model="row.lights"><option value="S">S</option><option value="N">N</option></select></td>
            <td><input type="text" v-model="row.wwwl"></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="alertaVoz !== null" class="modal-fundo" @click.self="alertaVoz = null">
      <div class="modal-caixa" role="alertdialog" aria-labelledby="alerta-voz-titulo">
        <h3 id="alerta-voz-titulo">Selecione o comando de voz</h3>
        <p>Antes de seguir para a aquisição, escolha para cada scout o comando de voz Pre (início), o Post (fim) e o idioma.</p>
        <p>O Scout {{ alertaVoz + 1 }} ainda não tem comando de voz.</p>
        <div class="modal-acoes">
          <button class="modal-btn destaque" title="Abre o quadro de comando de voz do scout que está faltando." @click="linhaVoz = alertaVoz; alertaVoz = null">Selecionar agora</button>
          <button class="modal-btn" title="Fecha o aviso sem escolher." @click="alertaVoz = null">Cancelar</button>
        </div>
      </div>
    </div>

    <VoiceCommandModal
      v-if="linhaVoz !== null"
      :model-value="seriesData[linhaVoz].voz"
      @update:model-value="v => definirVoz(linhaVoz, v)"
      @close="linhaVoz = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import '@/assets/css/gama-tela.css'
import PainelPosicionamento from '@/components/gama/PainelPosicionamento.vue'
import VoiceCommandModal from '@/components/gama/VoiceCommandModal.vue'
import { nomeComando } from '@/data/gama/comandosVoz.js'
import { KV_SCOUT, PLANOS_SCOUT } from '@/data/gama/posicionamento.js'

const props = defineProps({
  patient: { type: Object, default: null },
  inicial: { type: Object, default: null },
  // Comandos de voz já escolhidos para este protocolo (um por scout), mantidos pelo console.
  vozesSalvas: { type: Array, default: null },
  // Ajustes salvos no Protocol Manager para este protocolo (posicionamento, botões, voz).
  padraoProtocolo: { type: Object, default: null }
})
const emit = defineEmits(['cancel', 'accept', 'voz-alterada'])

const ini = props.inicial
const pp = props.padraoProtocolo || {}
const seriesDesc = ref(ini?.seriesDesc ?? 'SCOUT')
const toggles = ref({ autoStore: false, autoPacs: false, doseReport: false, doseSr: false, ...(ini ? ini.toggles : pp.toggles) })
const anatRef = ref(ini?.anatRef ?? (ini ? (ini.toggles?.om ? 'OM' : 'XY') : (pp.anatRef || 'XY')))
const patientDir = ref(ini?.dir ?? pp.dir ?? 'HF')
const patientPosIdx = ref(ini?.posIdx ?? pp.posIdx ?? 0)

const cabecalho = computed(() => [
  { rotulo: 'Name', valor: props.patient?.name },
  { rotulo: 'ID', valor: props.patient?.id },
  { rotulo: 'Protocol', valor: props.patient?.protocol },
  { rotulo: 'Exam', valor: props.patient?.examNumber },
  { rotulo: 'Series', valor: '1' }
])

let _rowId = 0
const copiaVoz = (v) => (v ? { ...v } : null)
const defaultRow = () => ({ id: ++_rowId, scanType: 'Scout', startLoc: 'S150.00', endLoc: 'I100.00', kv: '120', ma: '10', scoutPlane: '90', voz: null, lights: 'N', wwwl: '400/50' })

const seriesData = ref(ini?.series?.length
  ? ini.series.map(r => ({ ...r, id: ++_rowId, voz: copiaVoz(r.voz) }))
  : [defaultRow(), defaultRow()])
if (!ini?.series?.length) {
  seriesData.value[1].scoutPlane = '0'
  // Mesmo protocolo de antes: reaproveita os comandos de voz já escolhidos.
  // Sem escolha nesta sessão: usa a voz salva no Protocol Manager, se houver.
  const vozProtocolo = pp.voz?.pre && pp.voz?.pos ? [pp.voz] : []
  const salvas = props.vozesSalvas?.length ? props.vozesSalvas : vozProtocolo
  seriesData.value.forEach((r, i) => { r.voz = copiaVoz(salvas[i] ?? salvas[salvas.length - 1]) })
}

function createNewSeries() {
  if (seriesData.value.length >= 4) return
  const last = seriesData.value[seriesData.value.length - 1]
  seriesData.value.push({ ...last, id: ++_rowId, voz: copiaVoz(last.voz) })
}

function repeatSeries() {
  if (seriesData.value.length < 2) return
  const src = { ...seriesData.value[0] }
  for (let i = 1; i < seriesData.value.length; i++) {
    Object.assign(seriesData.value[i], src, { id: seriesData.value[i].id, voz: copiaVoz(src.voz) })
  }
}

function deleteSeries() {
  if (seriesData.value.length <= 1) return
  seriesData.value.pop()
}

// ── comando de voz ──
const linhaVoz = ref(null)
const alertaVoz = ref(null)
const ABREV = { inspiration: 'Insp', expiration: 'Exp', breathe: 'Brth', freeApnea: 'Free', holdBreath: 'Hold' }
const vozOk = (row) => !!(row.voz && row.voz.pre && row.voz.pos)
const abrevia = (chave) => ABREV[chave] || '—'
const tituloVoz = (row) => vozOk(row)
  ? `Pre: ${nomeComando(row.voz.pre)} · Post: ${nomeComando(row.voz.pos)} (clique para alterar)`
  : 'Sem comando de voz (clique para selecionar)'
const faltaVoz = computed(() => seriesData.value.some(r => !vozOk(r)))

// O comando escolhido no Scout 1 é replicado nos outros scouts; os demais podem ser trocados um a um depois.
function definirVoz(linha, v) {
  if (linha === 0) seriesData.value.forEach(r => { r.voz = copiaVoz(v) })
  else seriesData.value[linha].voz = copiaVoz(v)
}

watch(() => seriesData.value.map(r => r.voz), (vozes) => emit('voz-alterada', vozes.map(copiaVoz)), { deep: true })

/** Abre o alerta se algum scout está sem comando de voz. Retorna true quando está tudo definido. */
function verificarVoz() {
  const i = seriesData.value.findIndex(r => !vozOk(r))
  if (i === -1) return true
  alertaVoz.value = i
  return false
}

function estado() {
  return {
    seriesDesc: seriesDesc.value,
    toggles: { ...toggles.value },
    anatRef: anatRef.value,
    dir: patientDir.value,
    posIdx: patientPosIdx.value,
    series: seriesData.value.map(r => ({ ...r, voz: copiaVoz(r.voz) }))
  }
}

defineExpose({ createNewSeries, repeatSeries, deleteSeries, estado, verificarVoz })
</script>

<style scoped>
.rodape-rotulo { white-space: nowrap; color: #aac4e6; }
.rodape-campo { flex: 1; max-width: 260px; height: 26px; border-radius: 4px; border: 1px solid #ddd; background: #fff; color: #000; padding: 3px 8px; font-size: var(--gama-font, 13px); font-weight: bold; box-sizing: border-box; outline: none; }
.rodape-campo:focus { outline: 2px solid #f39c12; }

/* Dados do paciente */
.dados { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; justify-content: space-evenly; }
.dado { display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid rgba(255,255,255,.06); white-space: nowrap; }
.dado span { color: #aac4e6; flex-shrink: 0; }
.dado strong { color: #f39c12; overflow: hidden; text-overflow: ellipsis; min-width: 0; text-align: right; }

/* Comando de voz */
.voz-painel.pendente { border-color: #f39c12; box-shadow: inset 0 0 0 1px rgba(243,156,18,.5); }
.voz-alerta { margin: 0; padding: 6px 8px; background: #f39c12; color: #000; font-weight: bold; border-radius: 4px; text-align: center; line-height: 1.3; }
.voz-ok { margin: 0; padding: 6px 8px; background: rgba(79,195,120,.18); color: #9fe3a5; border-radius: 4px; text-align: center; line-height: 1.3; }
.voz-lista { list-style: none; margin: 0; padding: 0; flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
.voz-lista li { display: flex; align-items: center; gap: 6px; padding: 3px 4px; border-radius: 4px; background: rgba(255,255,255,.05); }
.voz-lista li.falta .voz-desc { color: #f39c12; }
.voz-num { font-weight: bold; white-space: nowrap; }
.voz-desc { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.voz-btn { padding: 3px 10px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; font-size: 12px; cursor: pointer; white-space: nowrap; }
.voz-btn:hover { background: #2a5d9c; }
.voz-lista li.falta .voz-btn { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
.voz-dica { margin: 0; color: #aac4e6; font-size: 12px; text-align: center; }

/* Grade das séries: espaço para 4 scouts (máximo), sem mexer nos retângulos de cima. */
.series-grid-wrap { flex-shrink: 0; overflow: auto; min-height: calc(5 * 48px + 4px); }
.series-grid { border-collapse: separate; border-spacing: 4px; margin: 0 auto; }
.series-grid td { width: 68px; height: 40px; padding: 2px 6px; text-align: center; vertical-align: middle; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.18); border-radius: 8px; color: #fff; font-size: var(--gama-font, 13px); }
.series-grid td.scout { white-space: nowrap; font-weight: bold; }
.series-grid input, .series-grid select { appearance: none; -webkit-appearance: none; width: 100%; height: 26px; background-color: transparent; border: none; color: white; text-align: center; font-size: var(--gama-font, 13px); font-family: Arial, sans-serif; padding: 3px 4px; min-width: 40px; }
.series-grid input:focus, .series-grid select:focus { outline: 1px solid #f39c12; background-color: #2e2e2e; }
.voice-btn { width: 100%; min-height: 36px; background: transparent; border: none; color: #fff; font-size: var(--gama-font, 13px); font-family: Arial, sans-serif; cursor: pointer; border-radius: 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; line-height: 1.1; }
.voice-btn:hover { background: rgba(243,156,18,.2); }
.voice-btn.ativo { color: #f39c12; font-weight: bold; }
.voice-btn.falta { color: #f39c12; text-decoration: underline; }
.grid-header { font-weight: bold; color: #f39c12; font-size: var(--gama-font, 13px); text-align: center; vertical-align: middle; padding: 4px 6px; white-space: nowrap; }

/* Alerta */
.modal-fundo { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; padding: 16px; }
.modal-caixa { max-width: 460px; background: #0b2c5d; border: 2px solid #f39c12; border-radius: 8px; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px; text-align: center; color: #e8eef7; }
.modal-caixa h3 { margin: 0; color: #f39c12; }
.modal-caixa p { margin: 0; line-height: 1.45; }
.modal-acoes { display: flex; gap: 10px; justify-content: center; }
.modal-btn { min-width: 84px; min-height: 40px; padding: 6px 12px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 6px; font-size: var(--gama-font, 13px); cursor: pointer; }
.modal-btn.destaque { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
</style>
