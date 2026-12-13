<template>
  <input
    ref="campo"
    class="campo-enter"
    :class="{ pendente: pendente && !erro, erro: !!erro }"
    type="text"
    :value="rascunho"
    :aria-label="rotulo"
    :aria-invalid="!!erro"
    :title="erro || (pendente ? 'Tecle Enter para aceitar (Esc desfaz)' : `${rotulo}: digite e tecle Enter para aceitar`)"
    @focus="rascunho = String(modelValue ?? '')"
    @input="digitar"
    @keydown.enter.prevent="aceitar"
    @keydown.esc.prevent="desfazer"
    @blur="desfazer"
  >
</template>

<script setup>
// Caixa editável do console: a edição só vale depois do Enter (como no equipamento).
// Esc ou sair do campo sem Enter desfaz. `validar(texto)` devolve { valor } ou { erro }.
import { ref, computed, watch } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  rotulo: { type: String, default: 'Campo' },
  validar: { type: Function, default: (t) => ({ valor: t.trim() }) }
})
const emit = defineEmits(['update:modelValue', 'erro'])

const campo = ref(null)
const rascunho = ref(String(props.modelValue ?? ''))
const erro = ref('')
const pendente = computed(() => rascunho.value !== String(props.modelValue ?? ''))
watch(() => props.modelValue, (v) => { if (document.activeElement !== campo.value) rascunho.value = String(v ?? '') })

function digitar(ev) { rascunho.value = ev.target.value; erro.value = '' }
function aceitar() {
  const r = props.validar(rascunho.value)
  if (r.erro) {
    erro.value = r.erro
    emit('erro', `${props.rotulo}: ${r.erro}`)
    return
  }
  erro.value = ''
  rascunho.value = String(r.valor)
  emit('update:modelValue', r.valor)
  emit('erro', '')
}
function desfazer() {
  rascunho.value = String(props.modelValue ?? '')
  erro.value = ''
}
</script>

<style scoped>
.campo-enter.pendente { outline: 2px dashed #f39c12 !important; outline-offset: -2px; }
.campo-enter.erro { outline: 2px solid #ff6b6b !important; outline-offset: -2px; background: rgba(255,107,107,.18) !important; }
</style>
