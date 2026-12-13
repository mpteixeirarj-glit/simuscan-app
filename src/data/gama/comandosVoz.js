// Comandos de voz (Voice Command) do Gama: idiomas, comandos e frases faladas.
// As frases são conteúdo técnico: revisar com o dono antes de mudar.
// Cada idioma toca as gravações do repositório simuscan-assets; a voz do navegador é só o plano B.

// `pasta`: onde ficam as gravações no repositório simuscan-assets (audio/<pasta>/<comando>.mp3).
// `lang`: idioma usado pela voz do navegador quando a gravação não carrega (padrão: o próprio código).
export const IDIOMAS = [
  { codigo: 'de-DE', nome: 'Alemão', pasta: 'de' },
  { codigo: 'zh-CN', nome: 'Chinês', pasta: 'zh' },
  { codigo: 'es-ES', nome: 'Espanhol', pasta: 'es' },
  { codigo: 'es-MX', nome: 'Espanhol mexicano', pasta: 'es-mx' },
  { codigo: 'fr-FR', nome: 'Francês', pasta: 'fr' },
  { codigo: 'en-US', nome: 'Inglês (voz feminina)', pasta: 'en-female' },
  { codigo: 'en-US-m', nome: 'Inglês (voz masculina)', pasta: 'en-male', lang: 'en-US' },
  { codigo: 'it-IT', nome: 'Italiano', pasta: 'it' },
  { codigo: 'ja-JP', nome: 'Japonês', pasta: 'ja' },
  { codigo: 'ko-KR', nome: 'Coreano', pasta: 'ko' },
  { codigo: 'pt-PT', nome: 'Português de Portugal', pasta: 'pt' },
  { codigo: 'pt-BR', nome: 'Português BR', pasta: 'pt-br' },
  { codigo: 'ru-RU', nome: 'Russo', pasta: 'ru' }
]

const idiomaInfo = (codigo) => IDIOMAS.find(i => i.codigo === codigo)

export const COMANDOS = [
  { chave: 'inspiration', nome: 'Inspiration' },
  { chave: 'expiration', nome: 'Expiration' },
  { chave: 'breathe', nome: 'Breathe' },
  { chave: 'freeApnea', nome: 'Free apnea' },
  { chave: 'holdBreath', nome: 'Hold breath' }
]

export const FRASES = {
  'de-DE': { inspiration: 'Tief einatmen und die Luft anhalten.', expiration: 'Ausatmen und die Luft anhalten.', breathe: 'Sie können jetzt wieder atmen.', freeApnea: 'Bitte ganz normal weiteratmen.', holdBreath: 'Bitte die Luft anhalten.' },
  'zh-CN': { inspiration: '请深吸气，然后屏住呼吸。', expiration: '请呼气，然后屏住呼吸。', breathe: '现在可以呼吸了。', freeApnea: '请正常呼吸。', holdBreath: '请屏住呼吸。' },
  'es-ES': { inspiration: 'Inspire profundamente y contenga la respiración.', expiration: 'Expulse el aire y contenga la respiración.', breathe: 'Ya puede respirar.', freeApnea: 'Respire con normalidad.', holdBreath: 'Contenga la respiración.' },
  'es-MX': { inspiration: 'Tome aire profundo y aguante la respiración.', expiration: 'Saque el aire y aguante la respiración.', breathe: 'Ya puede respirar.', freeApnea: 'Respire normalmente.', holdBreath: 'Aguante la respiración.' },
  'fr-FR': { inspiration: 'Inspirez profondément et retenez votre respiration.', expiration: 'Expirez et retenez votre respiration.', breathe: 'Vous pouvez respirer.', freeApnea: 'Respirez normalement.', holdBreath: 'Retenez votre respiration.' },
  'en-US': { inspiration: 'Breathe in and hold your breath.', expiration: 'Breathe out and hold your breath.', breathe: 'You can breathe now.', freeApnea: 'Breathe normally.', holdBreath: 'Hold your breath.' },
  'en-US-m': { inspiration: 'Breathe in and hold your breath.', expiration: 'Breathe out and hold your breath.', breathe: 'You can breathe now.', freeApnea: 'Breathe normally.', holdBreath: 'Hold your breath.' },
  'it-IT': { inspiration: 'Inspiri profondamente e trattenga il respiro.', expiration: 'Espiri e trattenga il respiro.', breathe: 'Ora può respirare.', freeApnea: 'Respiri normalmente.', holdBreath: 'Trattenga il respiro.' },
  'ja-JP': { inspiration: '大きく息を吸って、止めてください。', expiration: '息を吐いて、止めてください。', breathe: '楽にしてください。', freeApnea: '普通に呼吸してください。', holdBreath: '息を止めてください。' },
  'ko-KR': { inspiration: '숨을 크게 들이마신 후 멈추세요.', expiration: '숨을 내쉰 후 멈추세요.', breathe: '이제 숨을 쉬셔도 됩니다.', freeApnea: '편하게 숨을 쉬세요.', holdBreath: '숨을 참으세요.' },
  'pt-PT': { inspiration: 'Inspire fundo e sustenha a respiração.', expiration: 'Expire e sustenha a respiração.', breathe: 'Já pode respirar.', freeApnea: 'Respire normalmente.', holdBreath: 'Sustenha a respiração.' },
  'pt-BR': { inspiration: 'Inspire fundo e prenda a respiração.', expiration: 'Solte o ar e prenda a respiração.', breathe: 'Pode respirar.', freeApnea: 'Respire normalmente.', holdBreath: 'Prenda a respiração.' },
  'ru-RU': { inspiration: 'Сделайте глубокий вдох и задержите дыхание.', expiration: 'Выдохните и задержите дыхание.', breathe: 'Можете дышать.', freeApnea: 'Дышите спокойно.', holdBreath: 'Задержите дыхание.' }
}

export const nomeComando = (chave) => COMANDOS.find(c => c.chave === chave)?.nome || ''

export const configVozPadrao = () => ({
  idioma: 'pt-BR', pre: '', pos: '', delay: 5,
  autoVoice: true, breathingLight: true, timer: true
})

// Gravações do repositório simuscan-assets, tocadas via raw.githubusercontent.com (audio/mpeg, CORS liberado).
const BASE_AUDIO = 'https://raw.githubusercontent.com/mpteixeirarj-glit/simuscan-assets/main/audio/'
const ARQUIVO_AUDIO = { inspiration: 'inspiration', expiration: 'expiration', breathe: 'breathe', freeApnea: 'free-apnea', holdBreath: 'hold-breath' }
const LIMITE_FALA_MS = 8000

export const urlAudio = (chave, idioma) => {
  const pasta = idiomaInfo(idioma)?.pasta
  return pasta && ARQUIVO_AUDIO[chave] ? `${BASE_AUDIO}${pasta}/${ARQUIVO_AUDIO[chave]}.mp3` : ''
}

let audioAtual = null
let finalizarAtual = null

export function pararVoz() {
  if (audioAtual) { audioAtual.pause(); audioAtual = null }
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
  if (finalizarAtual) { const f = finalizarAtual; finalizarAtual = null; f() }
}

// Toca o comando (gravação; se falhar, voz do navegador) e resolve quando a fala termina.
// Resolve com '' ou com a mensagem de erro para mostrar.
export function tocarComando(chave, idioma) {
  pararVoz()
  return new Promise((resolve) => {
    let fim = false
    const limite = setTimeout(() => terminar(''), LIMITE_FALA_MS)
    function terminar(msg) {
      if (fim) return
      fim = true
      clearTimeout(limite)
      if (finalizarAtual === liberar) finalizarAtual = null
      resolve(msg)
    }
    const liberar = () => terminar('')
    finalizarAtual = liberar

    const sintetizar = () => {
      const erro = falarSintetizado(chave, idioma, () => terminar(''))
      if (erro) terminar(erro)
    }
    const url = urlAudio(chave, idioma)
    if (!url) return sintetizar()
    const audio = new Audio(url)
    audioAtual = audio
    audio.addEventListener('ended', () => { if (audioAtual === audio) audioAtual = null; terminar('') })
    // Sem internet ou arquivo indisponível: cai para a voz do navegador.
    audio.play().catch(() => { if (audioAtual === audio) { audioAtual = null; sintetizar() } })
  })
}

// Duração (s) do comando no idioma: lida do próprio MP3; sem gravação ou se não carregar, estimativa da voz do navegador.
const cacheDuracao = new Map()
const estimarFala = (chave, idioma) => Math.max(1.5, (FRASES[idioma]?.[chave] || '').length / 12)

export function duracaoComando(chave, idioma) {
  const url = urlAudio(chave, idioma)
  const chaveCache = `${idioma}|${chave}`
  if (cacheDuracao.has(chaveCache)) return cacheDuracao.get(chaveCache)
  const promessa = new Promise((resolve) => {
    if (!url || typeof Audio === 'undefined') return resolve(estimarFala(chave, idioma))
    const audio = new Audio()
    const limite = setTimeout(() => resolve(estimarFala(chave, idioma)), 5000)
    audio.preload = 'metadata'
    audio.addEventListener('loadedmetadata', () => {
      clearTimeout(limite)
      resolve(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : estimarFala(chave, idioma))
    }, { once: true })
    audio.addEventListener('error', () => { clearTimeout(limite); resolve(estimarFala(chave, idioma)) }, { once: true })
    audio.src = url
  })
  cacheDuracao.set(chaveCache, promessa)
  return promessa
}

// Versão "dispara e esquece" (botão ▶): retorna '' ou a mensagem de erro imediata.
export function falarComando(chave, idioma) {
  if (!urlAudio(chave, idioma) && !FRASES[idioma]?.[chave]) return 'Comando sem frase cadastrada.'
  tocarComando(chave, idioma)
  return ''
}

function falarSintetizado(chave, idioma, aoTerminar) {
  const texto = FRASES[idioma]?.[chave]
  if (!texto) return 'Comando sem frase cadastrada.'
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  if (!synth || typeof window.SpeechSynthesisUtterance === 'undefined') return 'Seu navegador não tem leitura de voz.'
  const lang = idiomaInfo(idioma)?.lang || idioma
  const vozes = synth.getVoices()
  const alvo = lang.toLowerCase()
  const voz = vozes.find(v => v.lang.replace('_', '-').toLowerCase() === alvo)
    || vozes.find(v => v.lang.toLowerCase().startsWith(alvo.slice(0, 2)))
  if (vozes.length && !voz) return 'Seu navegador não tem voz para este idioma.'
  const fala = new window.SpeechSynthesisUtterance(texto)
  fala.lang = lang
  if (voz) fala.voice = voz
  if (aoTerminar) { fala.onend = aoTerminar; fala.onerror = aoTerminar }
  synth.speak(fala)
  return ''
}
