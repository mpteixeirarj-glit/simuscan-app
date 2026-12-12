// Comandos de voz (Voice Command) do Gama: idiomas, comandos e frases faladas.
// As frases são conteúdo técnico: revisar com o dono antes de mudar.
// Para usar gravações próprias no futuro, basta trocar `falarComando` por um <audio> com mp3 por idioma/comando.

export const IDIOMAS = [
  { codigo: 'de-DE', nome: 'Alemão' },
  { codigo: 'zh-CN', nome: 'Chinês' },
  { codigo: 'es-ES', nome: 'Espanhol' },
  { codigo: 'es-MX', nome: 'Espanhol mexicano' },
  { codigo: 'fr-FR', nome: 'Francês' },
  { codigo: 'en-US', nome: 'Inglês' },
  { codigo: 'it-IT', nome: 'Italiano' },
  { codigo: 'ja-JP', nome: 'Japonês' },
  { codigo: 'ko-KR', nome: 'Coreano' },
  { codigo: 'pt-PT', nome: 'Português de Portugal' },
  { codigo: 'pt-BR', nome: 'Português BR' },
  { codigo: 'ru-RU', nome: 'Russo' }
]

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

// Gravações próprias ficam no repositório simuscan-assets: audio/<pasta>/<arquivo>.mp3.
// Idiomas listados aqui tocam a gravação; os demais usam a voz do navegador.
// Ao subir os áudios de outro idioma, basta acrescentar a pasta dele aqui.
const BASE_AUDIO = 'https://raw.githubusercontent.com/mpteixeirarj-glit/simuscan-assets/main/audio/'
export const PASTA_AUDIO = { 'pt-BR': 'pt-br' }
const ARQUIVO_AUDIO = { inspiration: 'inspiration', expiration: 'expiration', breathe: 'breathe', freeApnea: 'free-apnea', holdBreath: 'hold-breath' }

export const urlAudio = (chave, idioma) =>
  PASTA_AUDIO[idioma] && ARQUIVO_AUDIO[chave] ? `${BASE_AUDIO}${PASTA_AUDIO[idioma]}/${ARQUIVO_AUDIO[chave]}.mp3` : ''

let audioAtual = null

export function pararVoz() {
  if (audioAtual) { audioAtual.pause(); audioAtual = null }
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
}

// Fala o comando no idioma pedido. Retorna '' se deu certo ou a mensagem de erro para mostrar.
export function falarComando(chave, idioma) {
  const url = urlAudio(chave, idioma)
  if (url) {
    pararVoz()
    const audio = new Audio(url)
    audioAtual = audio
    // Sem internet ou arquivo indisponível: cai para a voz do navegador.
    audio.play().catch(() => { if (audioAtual === audio) { audioAtual = null; falarSintetizado(chave, idioma) } })
    return ''
  }
  return falarSintetizado(chave, idioma)
}

function falarSintetizado(chave, idioma) {
  const texto = FRASES[idioma]?.[chave]
  if (!texto) return 'Comando sem frase cadastrada.'
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  if (!synth || typeof window.SpeechSynthesisUtterance === 'undefined') return 'Seu navegador não tem leitura de voz.'
  const vozes = synth.getVoices()
  const alvo = idioma.toLowerCase()
  const voz = vozes.find(v => v.lang.replace('_', '-').toLowerCase() === alvo)
    || vozes.find(v => v.lang.toLowerCase().startsWith(alvo.slice(0, 2)))
  if (vozes.length && !voz) return 'Seu navegador não tem voz para este idioma.'
  synth.cancel()
  const fala = new window.SpeechSynthesisUtterance(texto)
  fala.lang = idioma
  if (voz) fala.voice = voz
  synth.speak(fala)
  return ''
}
