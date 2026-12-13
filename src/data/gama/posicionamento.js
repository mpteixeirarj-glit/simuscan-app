// Posicionamento do paciente na mesa (manequim), usado no Scout e na tela de aquisição.
export const POSICOES = ['Supine', 'Left Lateral', 'Prone', 'Right Lateral']

const IMAGENS = {
  'HF-Supine': 'HFsupine.png',
  'HF-Left Lateral': 'HFLeft.png',
  'HF-Prone': 'HFprone.png',
  'HF-Right Lateral': 'HFRight.png',
  'FF-Supine': 'FFsupine.png',
  'FF-Left Lateral': 'FFLeft.png',
  'FF-Prone': 'FFprone.png',
  'FF-Right Lateral': 'FFRight.png'
}

export const rotuloDirecao = (dir) => (dir === 'HF' ? 'Head First' : 'Feet First')
export const imagemPosicao = (dir, posIdx) =>
  import.meta.env.BASE_URL + 'imagens/' + (IMAGENS[`${dir}-${POSICOES[posIdx]}`] || 'HFsupine.png')

// Posição da mesa em mm: "S150.00" = +150 (superior), "I100.00" = -100 (inferior).
export const lerLocal = (txt) => {
  const m = /^([SI])\s*(\d+(?:\.\d+)?)/i.exec(String(txt || '').trim())
  return m ? (m[1].toUpperCase() === 'S' ? 1 : -1) * parseFloat(m[2]) : 0
}
export const formatarLocal = (mm) => `${mm >= 0 ? 'S' : 'I'}${Math.abs(mm).toFixed(2)}`

// Opções de parâmetros do scout (mesmas no Scout e na tela de aquisição).
// Referência anatômica do posicionamento (OM = orbitomeatal).
export const REFERENCIAS = ['OM', 'XY']

export const KV_SCOUT = ['100', '120', '140']
export const PLANOS_SCOUT = ['0', '90', '180']
export const MA_MIN = 10
export const MA_MAX = 600
