<template>
  <div class="page-wrap">
    <nav class="page-nav">
      <div class="page-nav-inner">
        <RouterLink to="/" class="page-nav-logo">
          <img :src="BASE_URL + 'imagens/logopainel.png'" alt="SimuScan" @error="$event.target.style.display='none'">
          <span><span class="p">Simu</span><span class="b">Scan</span></span>
        </RouterLink>
        <RouterLink to="/" class="page-nav-back">← Voltar para o início</RouterLink>
      </div>
    </nav>

    <div class="page-header">
      <div class="page-header-inner">
        <p class="page-eyebrow">Sobre</p>
        <h1 class="page-title">Novidades e versões</h1>
        <p class="page-subtitle">Tudo o que mudou no SimuScan, versão por versão.</p>
      </div>
    </div>

    <main class="legal-main nov-main">
      <div class="nov-atual">
        <span class="nov-atual-rotulo">Versão atual</span>
        <strong class="nov-atual-num">{{ APP_VERSION }}</strong>
        <span class="nov-atual-data">desde {{ dataBR(NOVIDADES[0].data) }}</span>
      </div>

      <p class="nov-aviso">
        <strong>Uso educacional.</strong> O SimuScan é um simulador para estudo de Tomografia Computadorizada.
        Interfaces, pacientes, protocolos e valores são fictícios e simplificados: não substituem a formação
        técnica, a supervisão nem o manual do equipamento real.
      </p>

      <div class="nov-filtros" role="group" aria-label="Filtrar por tipo de mudança">
        <button type="button" :class="{ on: filtro === '' }" @click="filtro = ''">Tudo</button>
        <button v-for="t in TIPOS" :key="t" type="button" :class="['tipo-' + slug(t), { on: filtro === t }]"
                @click="filtro = filtro === t ? '' : t">{{ t }}</button>
      </div>

      <section v-for="(v, i) in lista" :key="v.versao" class="nov-versao" :class="{ atual: v.versao === APP_VERSION }">
        <header class="nov-cab">
          <h2>{{ v.versao }}<span v-if="v.versao === APP_VERSION" class="nov-selo">atual</span></h2>
          <time :datetime="v.data">{{ dataBR(v.data) }}<span v-if="v.antiga" class="nov-antiga" title="Número no formato anterior"> · antes {{ v.antiga }}</span></time>
        </header>
        <p v-if="v.titulo" class="nov-titulo">{{ v.titulo }}</p>
        <ul>
          <li v-for="(it, j) in v.itens" :key="j">
            <span class="nov-tipo" :class="'tipo-' + slug(it.tipo)">{{ it.tipo }}</span>
            <span>{{ it.texto }}</span>
          </li>
        </ul>
      </section>

      <p v-if="!lista.length" class="nov-vazio">Nenhuma mudança do tipo "{{ filtro }}".</p>
    </main>

    <footer class="page-footer-simple">
      © 2026 SimuScan. Simulador educacional — interfaces fictícias para fins de treinamento. — {{ APP_VERSION }}
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { APP_VERSION, NOVIDADES, TIPOS } from '@/version.js'
import '@/assets/css/pages.css'

const BASE_URL = import.meta.env.BASE_URL
const filtro = ref('')

const lista = computed(() => {
  if (!filtro.value) return NOVIDADES
  return NOVIDADES
    .map(v => ({ ...v, itens: v.itens.filter(it => it.tipo === filtro.value) }))
    .filter(v => v.itens.length)
})

function dataBR(iso) {
  const [a, m, d] = String(iso).split('-')
  return d && m && a ? `${d}/${m}/${a}` : iso
}
function slug(t) {
  return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
</script>

<style scoped>
.nov-main { max-width: 760px; }

.nov-atual {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: .4rem .8rem;
  padding: 1rem 1.2rem; margin-bottom: 1.2rem;
  border: 1px solid rgba(52,152,219,.35); border-radius: 10px; background: rgba(52,152,219,.08);
}
.nov-atual-rotulo { font-size: .75rem; letter-spacing: .08em; text-transform: uppercase; opacity: .7; }
.nov-atual-num { font-size: 1.3rem; color: #5eaee0; }
.nov-atual-data { font-size: .85rem; opacity: .6; }

.nov-aviso {
  font-size: .85rem; line-height: 1.6; margin-bottom: 1.6rem; padding: .8rem 1rem;
  border-left: 3px solid #e91e8c; background: rgba(233,30,140,.06); border-radius: 0 8px 8px 0; opacity: .9;
}

.nov-filtros { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: 1.8rem; }
.nov-filtros button {
  font: inherit; font-size: .8rem; padding: .35rem .8rem; border-radius: 999px; cursor: pointer;
  background: transparent; color: inherit; border: 1px solid rgba(255,255,255,.18); opacity: .75;
}
.nov-filtros button.on { opacity: 1; background: rgba(255,255,255,.1); border-color: currentColor; }

.nov-versao { padding: 1.1rem 0 1.3rem; border-top: 1px solid rgba(255,255,255,.07); }
.nov-cab { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
.nov-cab h2 { font-size: 1.05rem; margin: 0; color: #e8e8ec; }
.nov-cab time { font-size: .8rem; opacity: .55; white-space: nowrap; }
.nov-selo {
  margin-left: .5rem; font-size: .65rem; text-transform: uppercase; letter-spacing: .08em; vertical-align: middle;
  padding: .1rem .45rem; border-radius: 4px; background: #e91e8c; color: #fff;
}
.nov-titulo { margin: .25rem 0 .6rem; font-size: .9rem; opacity: .7; }
.nov-versao ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: .5rem; }
.nov-versao li { display: flex; gap: .6rem; align-items: baseline; font-size: .9rem; line-height: 1.5; }

.nov-tipo {
  flex: 0 0 auto; min-width: 5.6rem; text-align: center; font-size: .68rem; font-weight: 600;
  padding: .12rem .4rem; border-radius: 4px; border: 1px solid currentColor;
}
.tipo-simulacao { color: #2ecc71; }
.tipo-conteudo  { color: #f1c40f; }
.tipo-novo      { color: #5eaee0; }
.tipo-correcao  { color: #ff7675; }
.tipo-visual    { color: #c08cff; }

.nov-antiga { opacity: .7; }
.nov-vazio { opacity: .6; font-size: .9rem; }

@media (max-width: 520px) {
  .nov-versao li { flex-direction: column; gap: .2rem; }
  .nov-tipo { min-width: 0; }
}
</style>
