<template>
  <Teleport to="body">
    <div class="vc-overlay" @click.self="cancelar">
      <div class="vc-box" role="dialog" aria-labelledby="vc-titulo">
        <div class="vc-titulo-linha">
          <h3 id="vc-titulo">Voice Command &amp; Breathing Lights Selection</h3>
          <button class="vc-ajuda" title="Como escolher os comandos" aria-label="Ajuda" @click="instrucaoAberta = true">?</button>
        </div>

        <div class="vc-linha">
          <label class="vc-campo">
            <span>Language:</span>
            <select v-model="local.idioma">
              <option v-for="i in IDIOMAS" :key="i.codigo" :value="i.codigo">{{ i.nome }}</option>
            </select>
          </label>
          <div class="vc-campo">
            <span>Preset Delay Time:</span>
            <div class="vc-incremento">
              <button aria-label="Diminuir o Preset Delay" title="Diminui 1 s do Preset Delay Time (espera antes do raio X)." @click="local.delay = Math.max(0, Number(local.delay) - 1)">-</button>
              <CampoEnter v-model="local.delay" rotulo="Preset Delay Time (s)" :validar="validarDelay" />
              <button aria-label="Aumentar o Preset Delay" title="Aumenta 1 s do Preset Delay Time (espera antes do raio X)." @click="local.delay = Math.min(20, Number(local.delay) + 1)">+</button>
            </div>
          </div>
        </div>

        <div class="vc-comandos">
          <button
            v-for="c in COMANDOS"
            :key="c.chave"
            class="vc-comando"
            :title="`${c.nome} (${FRASES['pt-BR'][c.chave]}): clique para usar como comando ${slot === 'pre' ? 'Pre (início)' : 'Post (fim)'}.`"
            :class="{ 'is-pre': local.pre === c.chave, 'is-pos': local.pos === c.chave }"
            @click="escolher(c.chave)"
          >
            {{ c.nome }}
            <span v-if="local.pre === c.chave" class="vc-tag vc-tag-pre">PRE</span>
            <span v-if="local.pos === c.chave" class="vc-tag vc-tag-pos">POST</span>
          </button>
        </div>

        <div class="vc-slots">
          <button class="vc-slot" :class="{ ativo: slot === 'pre' }" title="Pre (antes): o próximo comando clicado será o falado antes do raio X, para iniciar o exame." @click="slot = 'pre'">Pre</button>
          <button class="vc-slot" :class="{ ativo: slot === 'pos' }" title="Post (depois): o próximo comando clicado será o falado ao fim da aquisição, para liberar o paciente." @click="slot = 'pos'">Post</button>
          <span class="vc-slot-dica">Escolhendo: <strong>{{ slot === 'pre' ? 'Pre (início do exame)' : 'Post (fim do exame)' }}</strong></span>
        </div>

        <div class="vc-resumo">
          <div class="vc-resumo-linha">
            <span class="vc-resumo-rotulo">Pre:</span>
            <span class="vc-resumo-valor">{{ local.pre ? nomeComando(local.pre) : '—' }}</span>
            <span class="vc-resumo-frase">{{ local.pre ? FRASES[local.idioma][local.pre] : '' }}</span>
            <button class="vc-play" :disabled="!local.pre" title="Ouvir o comando Pre" aria-label="Ouvir o comando Pre" @click="tocar(local.pre)">▶</button>
          </div>
          <div class="vc-resumo-linha">
            <span class="vc-resumo-rotulo">Post:</span>
            <span class="vc-resumo-valor">{{ local.pos ? nomeComando(local.pos) : '—' }}</span>
            <span class="vc-resumo-frase">{{ local.pos ? FRASES[local.idioma][local.pos] : '' }}</span>
            <button class="vc-play" :disabled="!local.pos" title="Ouvir o comando Post" aria-label="Ouvir o comando Post" @click="tocar(local.pos)">▶</button>
          </div>
          <p v-if="avisoAudio" class="vc-aviso">{{ avisoAudio }}</p>
        </div>

        <div class="vc-linha vc-toggles">
          <button class="vc-toggle" :class="{ ativo: local.autoVoice }" title="Voice Command (comando de voz): liga a fala automática dos comandos Pre e Post durante a aquisição." @click="local.autoVoice = !local.autoVoice">Voice Command</button>
          <button class="vc-toggle" :class="{ ativo: local.breathingLight }" title="Breathing Light (luz de respiração): acende no gantry a luz que mostra ao paciente quando prender e soltar o ar." @click="local.breathingLight = !local.breathingLight">Breathing Light</button>
          <button class="vc-toggle" :class="{ ativo: local.timer }" title="Timer (contador): mostra ao paciente, no gantry, a contagem regressiva do tempo de apneia." @click="local.timer = !local.timer">Timer</button>
        </div>

        <div class="vc-acoes">
          <button class="vc-ok" title="OK: aplica os comandos de voz e as opções escolhidas." @click="confirmar">OK</button>
          <button class="vc-cancelar" title="Cancel (cancelar): fecha sem mudar o comando de voz." @click="cancelar">Cancel</button>
        </div>

        <div v-if="instrucaoAberta" class="vc-instrucao" role="dialog" aria-labelledby="vc-instrucao-titulo">
          <div class="vc-instrucao-box">
            <h4 id="vc-instrucao-titulo">Como configurar o comando de voz</h4>
            <p>Escolha <strong>dois comandos de apneia</strong>:</p>
            <ul>
              <li><strong>Pre</strong>: falado antes do disparo, para <strong>iniciar</strong> o exame (ex.: <em>Inspiration</em>, "Inspire fundo e prenda a respiração").</li>
              <li><strong>Post</strong>: falado ao fim da aquisição, para <strong>finalizar</strong> o exame e liberar o paciente (ex.: <em>Breathe</em>, "Pode respirar").</li>
            </ul>
            <p><strong>Como selecionar:</strong></p>
            <ol>
              <li>Clique em <strong>Pre</strong> e depois no comando de início.</li>
              <li>Clique em <strong>Post</strong> e depois no comando de fim.</li>
              <li>A caixa acima dos botões Voice Command mostra a escolha. Use <strong>▶</strong> para ouvir.</li>
            </ol>
            <p>O áudio sai no idioma escolhido em <strong>Language</strong>. Trocou o idioma? O ▶ passa a falar no novo idioma.</p>
            <button class="vc-ok" title="Fecha a explicação." @click="fecharInstrucao">Entendi</button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref, onMounted, onUnmounted } from 'vue'
import { IDIOMAS, COMANDOS, FRASES, nomeComando, configVozPadrao, falarComando, pararVoz } from '@/data/gama/comandosVoz.js'
import CampoEnter from '@/components/gama/CampoEnter.vue'
// Preset Delay Time: segundos de espera antes do raio X (topograma e exame). Padrão 3 s.
function validarDelay(t) {
  const n = Number(String(t).trim().replace(',', '.'))
  if (String(t).trim() === '' || !Number.isFinite(n)) return { erro: 'digite um número de segundos' }
  if (n < 0 || n > 20) return { erro: 'use de 0 a 20 s' }
  return { valor: n }
}

const props = defineProps({ modelValue: { type: Object, default: null } })
const emit = defineEmits(['update:modelValue', 'close'])

const CHAVE_INSTRUCAO = 'simuscan-voz-instrucao-vista'

const local = reactive({ ...configVozPadrao(), ...(props.modelValue || {}) })
const slot = ref(local.pre && !local.pos ? 'pos' : 'pre')
const avisoAudio = ref('')
const instrucaoAberta = ref(false)

onMounted(() => {
  try { instrucaoAberta.value = !localStorage.getItem(CHAVE_INSTRUCAO) } catch { instrucaoAberta.value = true }
  window.speechSynthesis?.getVoices()
})
onUnmounted(() => { pararVoz() })

function fecharInstrucao() {
  instrucaoAberta.value = false
  try { localStorage.setItem(CHAVE_INSTRUCAO, '1') } catch { /* navegador sem storage */ }
}

function escolher(chave) {
  if (slot.value === 'pre') {
    local.pre = chave
    if (!local.pos) slot.value = 'pos'
  } else {
    local.pos = chave
  }
}

function tocar(chave) {
  avisoAudio.value = falarComando(chave, local.idioma)
}

function confirmar() {
  emit('update:modelValue', { ...local })
  emit('close')
}

function cancelar() {
  emit('close')
}
</script>

<style scoped>
.vc-overlay { position: fixed; inset: 0; z-index: 2000; background: rgba(0,0,0,.7); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: Arial, sans-serif; }
.vc-box { position: relative; background: #0b2c5d; color: #fff; border: 2px solid #f39c12; border-radius: 8px; padding: 22px 26px; width: min(640px, 100%); max-height: 92vh; overflow-y: auto; box-shadow: 0 4px 20px rgba(0,0,0,.5); font-size: 14px; }
.vc-titulo-linha { display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 16px; }
.vc-titulo-linha h3 { color: #f39c12; margin: 0; font-size: 18px; }
.vc-ajuda { width: 28px; height: 28px; border-radius: 50%; border: 1px solid #f39c12; background: transparent; color: #f39c12; font-weight: bold; cursor: pointer; }
.vc-ajuda:hover { background: #f39c12; color: #000; }

.vc-linha { display: flex; gap: 16px; align-items: center; justify-content: space-between; flex-wrap: wrap; margin-bottom: 14px; }
.vc-campo { display: flex; align-items: center; gap: 8px; }
.vc-campo select { background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 4px; padding: 5px 8px; font-size: 14px; }
.vc-incremento { display: flex; align-items: center; gap: 4px; }
.vc-incremento button { width: 28px; height: 28px; background: #3c6eac; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; cursor: pointer; }
.vc-incremento input { width: 56px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 4px; padding: 4px; text-align: center; font-size: 14px; }

.vc-comandos { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px; }
.vc-comando { position: relative; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 5px; padding: 10px; font-size: 14px; cursor: pointer; text-align: center; }
.vc-comando:hover { background: #2a5d9c; }
.vc-comando.is-pre { border-color: #f39c12; background: rgba(243,156,18,.25); }
.vc-comando.is-pos { border-color: #2ecc71; background: rgba(46,204,113,.2); }
.vc-tag { margin-left: 6px; font-size: 10px; font-weight: bold; padding: 1px 6px; border-radius: 8px; vertical-align: middle; }
.vc-tag-pre { background: #f39c12; color: #000; }
.vc-tag-pos { background: #2ecc71; color: #000; }

.vc-slots { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
.vc-slot { min-width: 90px; padding: 8px 14px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 5px; font-weight: bold; cursor: pointer; }
.vc-slot.ativo { background: #f39c12; color: #000; border-color: #f39c12; }
.vc-slot:nth-child(2).ativo { background: #2ecc71; border-color: #2ecc71; }
.vc-slot-dica { font-size: 13px; color: #ccc; }

.vc-resumo { background: rgba(0,0,0,.25); border: 1px solid #3c6eac; border-radius: 6px; padding: 10px 12px; margin-bottom: 14px; }
.vc-resumo-linha { display: grid; grid-template-columns: 48px 110px 1fr 36px; align-items: center; gap: 8px; padding: 4px 0; text-align: left; }
.vc-resumo-rotulo { color: #f39c12; font-weight: bold; }
.vc-resumo-valor { font-weight: bold; }
.vc-resumo-frase { color: #ccc; font-size: 13px; font-style: italic; }
.vc-play { width: 32px; height: 32px; border-radius: 50%; border: none; background: #f39c12; color: #000; font-size: 14px; cursor: pointer; }
.vc-play:disabled { background: #555; color: #999; cursor: not-allowed; }
.vc-aviso { margin: 6px 0 0; font-size: 13px; color: #ff9f9f; text-align: left; }

.vc-toggles { justify-content: center; }
.vc-toggle { padding: 8px 16px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 5px; cursor: pointer; font-size: 14px; }
.vc-toggle.ativo { background: #f39c12; color: #000; font-weight: bold; }

.vc-acoes { display: flex; justify-content: center; gap: 10px; }
.vc-ok, .vc-cancelar { background: #f39c12; color: #000; border: none; padding: 10px 22px; border-radius: 5px; font-weight: bold; cursor: pointer; font-size: 14px; }
.vc-cancelar { background: #3c6eac; color: #fff; }

.vc-instrucao { position: absolute; inset: 0; background: rgba(0,20,45,.92); display: flex; align-items: center; justify-content: center; padding: 16px; border-radius: 6px; }
.vc-instrucao-box { background: #0b2c5d; border: 1px solid #f39c12; border-radius: 8px; padding: 18px 22px; text-align: left; line-height: 1.5; max-height: 100%; overflow-y: auto; }
.vc-instrucao-box h4 { color: #f39c12; margin: 0 0 10px; font-size: 16px; }
.vc-instrucao-box p { margin: 0 0 8px; }
.vc-instrucao-box ul, .vc-instrucao-box ol { margin: 0 0 10px 20px; padding: 0; }
.vc-instrucao-box li { margin-bottom: 4px; }
.vc-instrucao-box .vc-ok { display: block; margin: 12px auto 0; }
</style>
