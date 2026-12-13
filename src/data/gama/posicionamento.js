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

// Opções de parâmetros do scout (mesmas no Scout e na tela de aquisição).
// Referência anatômica do posicionamento (OM = orbitomeatal).
export const REFERENCIAS = ['OM', 'XY']

export const KV_SCOUT = ['100', '120', '140']
export const PLANOS_SCOUT = ['0', '90', '180']
export const MA_MIN = 10
export const MA_MAX = 600
