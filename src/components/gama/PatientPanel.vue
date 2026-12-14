<template>
  <div class="patient-panel">

    <!-- SUB-VIEW: Patient Information -->
    <div v-if="currentSubView === 'patient'" class="pv-patient">
      <div class="panel-section patient-info">
        <h3>Patient Information</h3>
        <div class="form-group">
          <label>Exam Number:</label>
          <input type="text" :value="form.examNumber" readonly>
        </div>
        <div class="form-group">
          <label>Accession Number:</label>
          <input type="text" v-model="form.accession" @input="validate">
          <span class="tooltip-error" v-if="errors.accession">Apenas números</span>
        </div>
        <div class="form-group">
          <label>Patient ID:</label>
          <input type="text" v-model="form.patientId" @input="validate">
        </div>
        <div class="form-group">
          <label>Patient Name:</label>
          <input type="text" v-model="form.name" @input="validate">
        </div>
        <div class="form-group">
          <label>Birthdate:</label>
          <div class="date-inputs">
            <input type="text" placeholder="Dia" maxlength="2" v-model="form.birthdateDay" @input="onBirthdateChange">
            <input type="text" placeholder="Mês" maxlength="2" v-model="form.birthdateMonth" @input="onBirthdateChange">
            <input type="text" placeholder="Ano" maxlength="4" v-model="form.birthdateYear" @input="onBirthdateChange">
          </div>
        </div>
        <div class="form-row">
          <label>Sex:</label>
          <input type="text" style="max-width:40px" maxlength="1" v-model="form.sex" @input="onSexInput">
          <label>Age:</label>
          <input type="text" :value="form.age" readonly>
          <label class="unit-label">Years</label>
        </div>
        <div class="form-row">
          <label>Weight:</label>
          <input type="text" maxlength="3" v-model="form.weight" @input="validate">
          <label class="unit-label">Kg</label>
          <label>Height:</label>
          <input type="text" maxlength="3" v-model="form.height" @input="validate">
          <label class="unit-label">cm</label>
        </div>
        <div class="form-group"><label>Referring Physician:</label><input type="text" v-model="form.physician" @input="validate"></div>
        <div class="form-group"><label>Radiologist:</label><input type="text" v-model="form.radiologist" @input="validate"></div>
        <div class="form-group"><label>Operator:</label><input type="text" v-model="form.operator" @input="validate"></div>
        <div class="form-group"><label>History:</label><input type="text" v-model="form.history" @input="validate"></div>
        <div class="form-group"><label>Exam Description:</label><input type="text" v-model="form.examDescription" @input="onExamDescInput"></div>
        <div class="form-group">
          <label>Protocol Number:</label>
          <input type="text" :value="selectedProtocol" readonly>
        </div>
        <div class="form-group"><label>Req. Proc. ID:</label><input type="text" v-model="form.reqProcId" @input="validate"></div>
      </div>

      <div class="pv-patient-actions">
        <button class="btn-end" title="End Exam (encerrar exame): fecha o cadastro sem iniciar o exame e volta à tela inicial." @click="$emit('cancel')">End Exam</button>
        <button
          class="btn-protocol-selection"
          :class="{ disabled: !patientInfoFilled }"
          :disabled="!patientInfoFilled"
          @click="openProtocolSelection"
          :title="patientInfoFilled ? 'Selecionar protocolo de aquisição' : 'Preencha Nome, ID e Descrição do Exame primeiro'"
        >
          Protocol Selection
        </button>
      </div>
    </div>

    <!-- SUB-VIEW: Protocol Selection -->
    <div v-else-if="currentSubView === 'protocol'" class="pv-protocol">
      <button class="btn-voltar" title="Patient Information (dados do paciente): volta ao cadastro para conferir ou corrigir os dados." @click="currentSubView = 'patient'">← Patient Information</button>

      <div class="panel-section protocol-selection">
        <div class="protocol-tabs">
          <span class="protocol-title">Protocol Selection</span>
          <button v-for="tab in ['gama','service']" :key="tab" :class="{ active: activeTab === tab }" :title="tab === 'gama' ? 'Gama (protocolos de fábrica): protocolos de exame do equipamento, por região do corpo.' : 'Service (protocolos de serviço): rotinas de manutenção e controle de qualidade; não iniciam exames.'" @click="setTab(tab)">{{ tab.charAt(0).toUpperCase() + tab.slice(1) }}</button>
          <button :class="{ active: activeTab === 'recent' }" title="Most Recent (mais recentes): os últimos protocolos usados neste navegador." @click="setTab('recent')">Most Recent</button>
        </div>
        <div class="protocol-content-area">
          <div class="human-body-diagram">
            <div class="image-control-buttons">
              <button :class="{ active: bodyImg === 'esqueleto' }" title="Mostra a figura do esqueleto para escolher a região do corpo." @click="bodyImg = 'esqueleto'">Esqueleto</button>
              <button :class="{ active: bodyImg === 'marcacao' }" title="Mostra a figura com as regiões do corpo marcadas." @click="bodyImg = 'marcacao'">Marcação</button>
            </div>
            <div class="body-figure">
              <img
                :src="bodyImg === 'esqueleto' ? BASE_URL + 'imagens/esqueleto-simples.png' : BASE_URL + 'imagens/marcacaoesesqueleto.png'"
                alt="Diagrama do Corpo Humano"
              >
              <button
                v-for="r in REGIOES"
                :key="r.area"
                class="body-zone"
                :class="{ active: selectedArea === r.area }"
                :style="{ left: r.x + '%', top: r.y + '%', width: r.w + '%', height: r.h + '%' }"
                :title="r.nome"
                :aria-label="r.nome"
                @click="filterByArea(r.area)"
              ></button>
            </div>
          </div>
          <div class="protocol-right">
          <div class="protocol-list">
            <ul>
              <li v-for="p in visibleProtocols" :key="p" :class="{ selected: selectedProtocol === p }" @click="selectProtocol(p)">{{ p }}</li>
              <li v-if="visibleProtocols.length === 0" class="list-hint">{{ activeTab === 'gama' && !selectedArea ? 'Clique em uma região do corpo' : activeTab === 'recent' ? 'Nenhum protocolo usado ainda' : 'Nenhum protocolo.' }}</li>
            </ul>
          </div>
          <div v-if="activeTab === 'service' && servicoSelecionado" class="service-desc">
            <h4>{{ servicoSelecionado.nome }}</h4>
            <p v-for="(t, i) in servicoSelecionado.descricao" :key="i">{{ t }}</p>
          </div>
          <p v-else-if="activeTab === 'service'" class="service-hint">Clique em um protocolo de serviço para ver a descrição. Protocolos de serviço não iniciam exames: eles são executados pelo Daily Prep e pelo Scanner Util.</p>
          </div>
        </div>
        <div class="panel-buttons">
          <button class="cancel" title="Cancel (cancelar): sai do cadastro sem iniciar o exame." @click="$emit('cancel')">Cancel</button>
          <button :disabled="!isValid" title="OK: confirma o paciente e o protocolo e abre a tela do Scout (topograma)." @click="handleOk">OK</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { PROTOCOLOS_SERVICO } from '@/data/gama/protocolosServico.js'
import { useAuthStore } from '@/stores/auth'
import { useProtocolos, compararNumero } from '@/data/gama/protocolos.js'

const props = defineProps({
  prefill: { type: Object, default: null },
  estado: { type: Object, default: null },
  iniciarEm: { type: String, default: 'patient' }
})
const emit = defineEmits(['cancel', 'ok'])

const BASE_URL = import.meta.env.BASE_URL

const currentSubView = ref(props.iniciarEm)

// Mesma lista do Protocol Manager (com as alterações que o usuário salvou lá).
const protocolos = useProtocolos()
const protocolosDaArea = (area) => protocolos.gama.filter(p => p.regiao === area).sort(compararNumero).map(p => p.name)
const nomesServico = PROTOCOLOS_SERVICO.map(p => p.nome)

// Regiões em % da área visível da figura (faixa central de 28% a 72% da imagem quadrada).
const REGIOES = [
  { area: 'cranio',  nome: 'Crânio',                   x: 37.0, y: 0.8,  w: 27.0, h: 10.6 },
  { area: 'torax',   nome: 'Tórax',                    x: 37.0, y: 21.5, w: 24.8, h: 14.2 },
  { area: 'abd_plv', nome: 'Abdômen / Pelve',          x: 28.2, y: 42.4, w: 45.2, h: 12.9 },
  { area: 'joelhos', nome: 'Membros inferiores',       x: 27.5, y: 66.5, w: 41.1, h: 10.4 },
  { area: 'pes',     nome: 'Pés e tornozelos',         x: 24.1, y: 90.6, w: 53.0, h: 9.4 },
  { area: 'ombros',  nome: 'Ombros e membros superiores', x: 76.4, y: 17.3, w: 16.4, h: 41.4 },
]

const MAX_RECENTES = 10
const chaveRecentes = `simuscan-gama-recentes-${useAuthStore().user?.uid || 'anon'}`
function lerRecentes() {
  try {
    const lista = JSON.parse(localStorage.getItem(chaveRecentes) || '[]')
    return Array.isArray(lista) ? lista.filter(x => typeof x === 'string') : []
  } catch { return [] }
}
const recentes = ref(lerRecentes())
function registrarRecente(nome) {
  recentes.value = [nome, ...recentes.value.filter(n => n !== nome)].slice(0, MAX_RECENTES)
  try { localStorage.setItem(chaveRecentes, JSON.stringify(recentes.value)) } catch { /* navegador sem storage */ }
}


const activeTab = ref('gama')
const bodyImg = ref('esqueleto')
const selectedArea = ref('')
const selectedProtocol = ref('')
const errors = reactive({})

const form = reactive({
  examNumber: String(Math.floor(1000 + Math.random() * 9000)),
  accession: '', patientId: '', name: '',
  birthdateDay: '', birthdateMonth: '', birthdateYear: '',
  age: '', sex: '',
  weight: '', height: '',
  physician: '', radiologist: '', operator: '',
  history: '', examDescription: '', reqProcId: ''
})

const patientInfoFilled = computed(() =>
  form.name.trim().length > 0 &&
  form.patientId.trim().length > 0 &&
  form.examDescription.trim().length > 0
)

function openProtocolSelection() {
  if (!patientInfoFilled.value) return
  currentSubView.value = 'protocol'
}

onMounted(() => {
  if (props.estado) {
    Object.assign(form, props.estado.form)
    selectedProtocol.value = props.estado.selectedProtocol
    activeTab.value = props.estado.activeTab
    selectedArea.value = props.estado.selectedArea
  } else if (props.prefill) {
    const p = props.prefill
    form.accession = p.accession || ''
    form.patientId = p.id || ''
    form.name = p.name || ''
    const [d, m, y] = (p.birthdate || '').split('/')
    form.birthdateDay = d || ''; form.birthdateMonth = m || ''; form.birthdateYear = y || ''
    form.age = String(p.age || '')
    form.sex = p.sex || ''
    form.weight = String(p.weight || '')
    form.height = String(p.height || '')
    form.physician = p.referringPhysician || ''
    form.radiologist = p.radiologist || ''
    form.operator = p.operator || ''
    form.history = p.history || ''
    form.examDescription = p.examDescription || ''
    form.reqProcId = p.reqProcId || ''
    selectedProtocol.value = p.protocol || ''
    form.examNumber = String(Math.floor(1000 + Math.random() * 9000))
  }
  validate()
})

const visibleProtocols = computed(() => {
  if (activeTab.value === 'gama') return selectedArea.value ? protocolosDaArea(selectedArea.value) : []
  if (activeTab.value === 'service') return nomesServico
  // Só os que ainda existem (um protocolo pode ter sido excluído no Protocol Manager).
  const existentes = new Set(protocolos.gama.map(p => p.name))
  return recentes.value.filter(n => existentes.has(n))
})

function setTab(tab) {
  activeTab.value = tab
  selectedProtocol.value = ''
  validate()
}

function filterByArea(area) {
  if (activeTab.value !== 'gama' || selectedArea.value !== area) selectedProtocol.value = ''
  activeTab.value = 'gama'
  selectedArea.value = area
  validate()
}

function selectProtocol(p) {
  selectedProtocol.value = p
  validate()
}

function onBirthdateChange() {
  const { birthdateDay: d, birthdateMonth: m, birthdateYear: y } = form
  if (d && m && y && y.length === 4) {
    const birth = new Date(Number(y), Number(m) - 1, Number(d))
    const now = new Date()
    let age = now.getFullYear() - birth.getFullYear()
    if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--
    form.age = String(age)
  } else {
    form.age = ''
  }
  validate()
}

function onSexInput() {
  form.sex = form.sex.toUpperCase().replace(/[^MF]/g, '')
  validate()
}

function onExamDescInput() {
  validate()
}

function validate() {
  const required = ['accession','patientId','name','birthdateDay','birthdateMonth','birthdateYear','sex','weight','height','physician','radiologist','operator','history','examDescription','reqProcId']
  const allFilled = required.every(k => String(form[k] || '').trim() !== '')
  isValidInner.value = allFilled && !!selectedProtocol.value
}

const isValidInner = ref(false)
const isValid = computed(() => isValidInner.value && activeTab.value !== 'service')
const servicoSelecionado = computed(() => PROTOCOLOS_SERVICO.find(p => p.nome === selectedProtocol.value) || null)

function handleOk() {
  if (!isValid.value) return
  registrarRecente(selectedProtocol.value)
  emit('ok', {
    examNumber: form.examNumber,
    name: form.name,
    id: form.patientId,
    birthdate: `${form.birthdateDay}/${form.birthdateMonth}/${form.birthdateYear}`,
    age: form.age,
    sex: form.sex,
    physician: form.physician,
    protocol: selectedProtocol.value,
    estado: {
      form: { ...form },
      selectedProtocol: selectedProtocol.value,
      activeTab: activeTab.value,
      selectedArea: selectedArea.value
    }
  })
}
</script>

<style scoped>
.patient-panel { background-color: #3b3b3b; border-radius: 8px; box-shadow: 0 0 20px rgba(0,0,0,.5); color: #e0e0e0; position: absolute; inset: 10px; padding: 15px; display: flex; flex-direction: column; }

/* Sub-views */
.pv-patient { display: flex; flex-direction: column; flex: 1; overflow: hidden; }
.pv-protocol { display: flex; flex-direction: column; flex: 1; overflow: hidden; }

.panel-section { flex: 1; padding: 15px; background-color: #4a4a4a; border-radius: 6px; display: flex; flex-direction: column; gap: 10px; box-shadow: inset 0 0 5px rgba(0,0,0,.2); overflow-y: auto; }
.panel-section h3 { color: #f39c12; margin: 0 0 10px; text-align: center; font-size: 1.2em; padding-bottom: 5px; border-bottom: 1px solid rgba(255,255,255,.1); }

.form-group { display: flex; align-items: center; margin-bottom: 5px; flex-wrap: wrap; position: relative; }
.form-row { display: flex; align-items: center; gap: 10px; margin-bottom: 5px; }
.form-group label, .form-row label { font-size: .9em; color: #c0c0c0; }
.form-group label { flex-basis: 140px; padding-right: 10px; white-space: nowrap; text-align: right; }
.form-row label { padding-right: 5px; }
.form-group input, .form-row input, .date-inputs input { padding: 4px 8px; border: 1px solid #666; background-color: #2e2e2e; color: #fff; border-radius: 4px; font-size: .9em; }
.form-group input { flex-grow: 1; min-width: 80px; }
.form-row input { flex-grow: 1; max-width: 70px; }
.form-group input[readonly] { background-color: #3b3b3b; color: #888; cursor: not-allowed; }
.date-inputs { display: flex; gap: 5px; flex-grow: 1; }
.date-inputs input { flex-grow: 1; max-width: 54px; }
.unit-label { flex-basis: 30px !important; }
.tooltip-error { font-size: var(--gama-font, 13px); color: #e74c3c; margin-left: 5px; }

/* Patient view bottom actions */
.pv-patient-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0 4px;
  border-top: 1px solid #3c6eac;
  margin-top: 12px;
  flex-shrink: 0;
}

.btn-end { background-color: #007bff; color: white; padding: 8px 15px; border: none; border-radius: 4px; cursor: pointer; font-size: .9em; }
.btn-end:hover { background-color: #0056b3; }

.btn-protocol-selection {
  padding: 10px 24px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-protocol-selection:hover:not(.disabled) { background: #2980b9; }
.btn-protocol-selection.disabled {
  background: #2a2a2e;
  color: #555;
  cursor: not-allowed;
  border: 1px solid #333;
}

/* Back button in protocol view */
.btn-voltar {
  padding: 6px 14px;
  background: transparent;
  border: 1px solid #3c6eac;
  color: #aaa;
  border-radius: 4px;
  cursor: pointer;
  font-size: var(--gama-font, 13px);
  margin-bottom: 10px;
  transition: all 0.2s;
  flex-shrink: 0;
}
.btn-voltar:hover { background: #0b2c5d; color: white; }

/* Protocol side */
.protocol-selection { flex: 1; display: flex; flex-direction: column; align-items: flex-start; overflow: hidden; }
.protocol-tabs { display: flex; align-items: center; width: 100%; margin-bottom: 10px; gap: 10px; flex-shrink: 0; }
.protocol-title { color: #f39c12; font-size: 1.1em; font-weight: bold; margin-right: 5px; }
.protocol-tabs button { background-color: #666; color: white; border: 1px solid #888; padding: 5px 10px; cursor: pointer; font-size: var(--gama-font, 13px); border-radius: 5px; }
.protocol-tabs button.active { background-color: #f39c12; color: #2e2e2e; border-color: #f39c12; }
.protocol-content-area { display: flex; flex-grow: 1; width: 100%; gap: 15px; align-items: stretch; padding-top: 5px; overflow: hidden; min-height: 0; }
.human-body-diagram { flex-shrink: 0; display: flex; flex-direction: column; min-height: 0; }
.body-figure { position: relative; flex: none; height: calc(100% - 32px); width: auto; aspect-ratio: 44 / 100; background: #000; border-radius: 6px; overflow: hidden; }
.body-figure img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; user-select: none; }
.body-zone { position: absolute; padding: 0; background: transparent; border: 2px solid transparent; border-radius: 8px; cursor: pointer; transition: background .15s, border-color .15s; }
.body-zone:hover { background: rgba(243,156,18,.18); border-color: rgba(243,156,18,.6); }
.body-zone.active { background: rgba(243,156,18,.28); border-color: #f39c12; }
.list-hint { text-align: center; color: #888; cursor: default !important; }
.image-control-buttons { display: flex; gap: 5px; margin-bottom: 10px; }
.image-control-buttons button { background-color: #666; color: white; border: 1px solid #888; padding: 3px 8px; cursor: pointer; font-size: var(--gama-font, 13px); border-radius: 3px; }
.image-control-buttons button.active { background-color: #f39c12; color: #2e2e2e; }
.protocol-right { flex-grow: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 0; }
.service-desc { flex-shrink: 0; max-height: 45%; overflow-y: auto; background: #2e2e2e; border: 1px solid #f39c12; border-radius: 6px; padding: 12px 16px; text-align: left; }
.service-desc h4 { color: #f39c12; margin: 0 0 8px; font-size: 1em; }
.service-desc p { margin: 0 0 8px; font-size: .9em; line-height: 1.5; color: #e0e0e0; }
.service-hint { flex-shrink: 0; margin: 0; font-size: .85em; color: #aaa; text-align: left; }
.protocol-list { flex-grow: 1; min-height: 0; max-height: 100%; overflow-y: auto; border: 1px solid #666; border-radius: 5px; background-color: #2e2e2e; }
.protocol-list ul { list-style: none; padding: 0; margin: 0; }
.protocol-list li { padding: 8px 10px; border-bottom: 1px solid #3b3b3b; font-size: .9em; cursor: pointer; transition: background-color .2s; text-align: right; }
.protocol-list li:hover { background-color: #5c5c5c; }
.protocol-list li.selected { background-color: #007bff; color: white; }
.panel-buttons { align-self: stretch; display: flex; justify-content: flex-end; gap: 15px; margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,.1); flex-shrink: 0; }
.panel-buttons button { background-color: #007bff; color: white; padding: 8px 15px; border: none; border-radius: 5px; cursor: pointer; font-size: .9em; }
.panel-buttons button.cancel { background-color: #dc3545; }
.panel-buttons button:disabled { background-color: #555; cursor: not-allowed; color: #bbb; }
</style>
