// Imagens de topograma (scout) por região, enviadas pelo dono para imagens/ (AP e perfil).
// O protocolo do exame ("2.2 TORAX ROTINA") escolhe a região pelo número; sem número, por palavra-chave.
// Membros superiores (6.x) ainda não têm imagens: a tela usa o topograma simulado.

const REGIOES = {
  cranio:      { nome: 'Crânio',               ap: 'cranio-ap.png',       perfil: 'cranio-perfil.png' },
  cervical:    { nome: 'Coluna cervical',      ap: 'cervical-ap.png',     perfil: 'cervical-perfil.png' },
  torax:       { nome: 'Tórax',                ap: 'torax-ap.png',        perfil: 'torax-perfil.png' },
  txAbdPlv:    { nome: 'Tórax, abdome e pelve', ap: 'tx.abd.plv-ap.png',  perfil: 'tx.abd.plv-perfil.png' },
  abdplv:      { nome: 'Abdome e pelve',       ap: 'abdplv-ap.png',       perfil: 'abdplv-perfil.png' },
  pelveBacia:  { nome: 'Pelve e bacia',        ap: 'pelve-bacia-ap.png',  perfil: 'pelve-bacia-perfil.png' },
  joelhos:     { nome: 'Joelhos',              ap: 'joelhos-ap.png',      perfil: 'joelhos-perfil.png' },
  coxa:        { nome: 'Coxa',                 ap: 'coxa-ap.png',         perfil: 'coxa-perfil.png' },
  perna:       { nome: 'Pernas',               ap: 'perna.png',           perfil: 'perna-perfil.png' },
  tornozeloPe: { nome: 'Tornozelo e pé',       ap: 'tornozelo-pe-ap.png', perfil: 'tornozelo-pe-perfil.png' }
}

const POR_NUMERO = {
  '1.1': 'cranio', '1.2': 'cranio', '1.3': 'cranio', '1.4': 'cranio', '1.5': 'cranio', '1.6': 'cranio',
  '2.1': 'cervical', '2.2': 'torax', '2.3': 'torax', '2.4': 'torax', '2.5': 'torax', '2.6': 'txAbdPlv',
  '3.1': 'abdplv', '3.2': 'abdplv', '3.3': 'abdplv', '3.4': 'pelveBacia', '3.5': 'txAbdPlv',
  '4.1': 'joelhos', '4.2': 'joelhos', '4.3': 'coxa', '4.4': 'perna', '4.5': 'coxa',
  '5.1': 'tornozeloPe', '5.2': 'tornozeloPe'
}

// Ordem importa: o mais específico primeiro.
const POR_PALAVRA = [
  [/TX\.?\s*ABD|TORAX.*ABD.*PELVE|AORTA TOTAL|CORPO INTEIRO/, 'txAbdPlv'],
  [/CERVICAL|PESCOCO/, 'cervical'],
  [/CRANIO|FACE|ORBITA|MASTOIDE|ATM|HIPOFISE|OUVIDO/, 'cranio'],
  [/PELVE\s*\/\s*BACIA|BACIA|QUADRIL/, 'pelveBacia'],
  [/ABD|PELVE|LOMBAR|UROGRAFIA|ENTEROGRAFIA|COLONOGRAFIA/, 'abdplv'],
  [/TORAX|DORSAL|TORACICA|TEP|CORONARIA|CALCIO/, 'torax'],
  [/TORNOZELO|\bPE\b/, 'tornozeloPe'],
  [/JOELHO|TAGT/, 'joelhos'],
  [/PERNA/, 'perna'],
  [/COXA|MMII|EXTREMIDADES INF/, 'coxa']
]

const normalizar = (txt) => String(txt || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()

export function topogramaDoProtocolo(protocolo) {
  const texto = normalizar(protocolo)
  const numero = /^\s*(\d+\.\d+)/.exec(texto)?.[1]
  const chave = (numero && POR_NUMERO[numero]) || POR_PALAVRA.find(([re]) => re.test(texto))?.[1]
  const regiao = chave && REGIOES[chave]
  if (!regiao) return null
  const base = import.meta.env.BASE_URL + 'imagens/'
  return { nome: regiao.nome, AP: base + regiao.ap, Perfil: base + regiao.perfil }
}
