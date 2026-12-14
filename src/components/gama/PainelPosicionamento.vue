<template>
  <section class="gm-caixa painel">
    <div class="painel-cab">
      <span v-for="c in cabecalho" :key="c.rotulo">{{ c.rotulo }}: <strong>{{ c.valor || '—' }}</strong></span>
    </div>

    <div class="painel-corpo">
      <div class="painel-mesa">
        <img :src="imagemPosicao(dir, posIdx)" :alt="`Paciente ${rotuloDirecao(dir)}, ${POSICOES[posIdx]}`">
      </div>
      <div class="painel-campos">
        <label class="campo">
          <span>Anatomical Reference</span>
          <select :value="anatRef" :disabled="travado" @change="$emit('update:anatRef', $event.target.value)">
            <option v-for="r in REFERENCIAS" :key="r">{{ r }}</option>
          </select>
        </label>
        <label class="campo">
          <span>Patient Orientation</span>
          <select :value="dir" :disabled="travado" @change="$emit('update:dir', $event.target.value)">
            <option value="HF">Head First</option>
            <option value="FF">Feet First</option>
          </select>
        </label>
        <label class="campo">
          <span>Patient Position</span>
          <select :value="posIdx" :disabled="travado" @change="$emit('update:posIdx', Number($event.target.value))">
            <option v-for="(p, i) in POSICOES" :key="p" :value="i">{{ p }}</option>
          </select>
        </label>
      </div>
    </div>

    <div class="painel-botoes">
      <button class="tg" disabled title="Copy Pt. Orient. / Pt. Position / Anat. Ref. (copiar orientação, posição e referência anatômica): repete na série os dados de posicionamento da série anterior. Desativado no simulador.">Copy Pt.Orient. Pt.Position Anat.Ref.</button>
      <button
        v-for="b in BOTOES"
        :key="b.chave"
        class="tg"
        :class="{ ativo: toggles[b.chave] }"
        :disabled="travado"
        :aria-pressed="!!toggles[b.chave]"
        :title="b.dica"
        @click="$emit('update:toggles', { ...toggles, [b.chave]: !toggles[b.chave] })"
      >{{ b.rotulo }}</button>
    </div>

    <div class="painel-rodape"><slot name="rodape"></slot></div>
  </section>
</template>

<script setup>
import { POSICOES, rotuloDirecao, imagemPosicao, REFERENCIAS } from '@/data/gama/posicionamento.js'

defineProps({
  cabecalho: { type: Array, default: () => [] },
  dir: { type: String, default: 'HF' },
  posIdx: { type: Number, default: 0 },
  anatRef: { type: String, default: 'XY' },
  toggles: { type: Object, default: () => ({}) },
  travado: { type: Boolean, default: false }
})
defineEmits(['update:dir', 'update:posIdx', 'update:anatRef', 'update:toggles'])

const BOTOES = [
  { chave: 'autoStore', rotulo: 'Auto Store', dica: 'Auto Store (armazenamento automático): guarda as imagens da série no disco do console assim que a reconstrução termina.' },
  { chave: 'autoPacs', rotulo: 'Auto Transfer PACS', dica: 'Auto Transfer PACS (envio automático ao PACS): manda as imagens para o PACS, o arquivo de imagens do hospital, sem precisar enviar à mão.' },
  { chave: 'doseReport', rotulo: 'Dose Report Auto Transfer PACS', dica: 'Dose Report Auto Transfer PACS (envio automático do relatório de dose): manda ao PACS a tela-resumo com CTDIvol e DLP do exame.' },
  { chave: 'doseSr', rotulo: 'Dose SR Report Auto Transfer PACS', dica: 'Dose SR Report Auto Transfer PACS (envio automático do relatório de dose estruturado): manda ao PACS o relatório de dose em formato DICOM SR, que os sistemas conseguem ler e somar.' }
]
</script>

<style scoped>
/* Cabeçalho com altura fixa de 2 linhas: o painel não muda de tamanho entre as telas. */
.painel-cab { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 0 14px; color: #aac4e6; line-height: 18px; flex: 0 0 36px; overflow: hidden; }
.painel-cab strong { color: #f39c12; }
.painel-corpo { flex: 1 1 0; min-height: 0; display: flex; gap: 10px; }
.painel-mesa { flex: 1 1 0; min-width: 0; background: #fff; border-radius: 4px; display: flex; align-items: center; justify-content: center; padding: 4px; }
.painel-mesa img { max-width: 100%; max-height: 100%; object-fit: contain; user-select: none; }
.painel-campos { flex: 0 0 150px; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
.campo { display: flex; flex-direction: column; gap: 2px; color: #aac4e6; }
.campo select { padding: 4px 6px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; font-size: var(--gama-font, 13px); }
.campo select:disabled { opacity: .6; }
.painel-botoes { flex: 0 0 40px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
.tg { min-width: 0; padding: 2px 3px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 5px; font-size: 11px; line-height: 1.1; cursor: pointer; }
.tg.ativo { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
.tg:disabled { opacity: .55; cursor: not-allowed; }
.tg.ativo:disabled { opacity: .8; }
.painel-rodape { flex: 0 0 28px; display: flex; align-items: center; gap: 10px; }
</style>
