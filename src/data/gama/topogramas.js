// Imagens de topograma (scout) por região, enviadas pelo dono para imagens/ (AP e perfil).
// Cada protocolo da lista única (protocolos.js) diz a sua região de topograma; para nomes fora da
// lista (ex.: protocolos de usuário), a região sai por palavra-chave.
// Cotovelos (6.3) usam a imagem do antebraço, que mostra a articulação, até haver uma imagem própria.
import { acharProtocolo } from '@/data/gama/protocolos.js'

// Região do topograma por região do corpo, para protocolos novos criados no Protocol Manager.
export const TOPOGRAMA_DA_AREA = { cranio: 'cranio', torax: 'torax', abd_plv: 'abdplv', joelhos: 'mmii', pes: 'tornozeloPe', ombros: 'braco' }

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
  tornozeloPe: { nome: 'Tornozelo e pé',       ap: 'tornozelo-pe-ap.png', perfil: 'tornozelo-pe-perfil.png' },
  mmii:        { nome: 'Membros inferiores',   ap: 'mmii-ap.png',         perfil: 'mmii-perfil.png' },
  ombros:      { nome: 'Ombros',               ap: 'ombros-ap.png',       perfil: 'ombros-perfil.png' },
  braco:       { nome: 'Braço',                ap: 'braco-ap.png',        perfil: 'braco-perfil.png' },
  antebraco:   { nome: 'Antebraço',            ap: 'antibraco-ap.png',    perfil: 'antibraco-perfil.png' },
  mao:         { nome: 'Mão',                  ap: 'mão-ap.png',          perfil: 'mão-perfil.png' },
  punho:       { nome: 'Punho',                ap: 'punho-ap.png',        perfil: 'punho-perfil.png' }
}

// Ordem importa: o mais específico primeiro.
const POR_PALAVRA = [
  [/TX\.?\s*ABD|TORAX.*ABD.*PELVE|AORTA TOTAL|CORPO INTEIRO|DORSAL|TORACICA|BIOPSIA/, 'txAbdPlv'],
  [/DENSIDADE OSSEA|DENSITOMETRIA/, 'abdplv'],
  [/OMBRO/, 'ombros'],
  [/ANTEBRACO|COTOVELO/, 'antebraco'],
  [/\bMAOS?\b/, 'mao'],
  [/PUNHO/, 'punho'],
  [/BRACO|EXTREMIDADES SUP/, 'braco'],
  [/MMII|MEMBROS INF|EXTREMIDADES INF/, 'mmii'],
  [/CERVICAL|PESCOCO/, 'cervical'],
  [/CRANIO|FACE|ORBITA|MASTOIDE|ATM|HIPOFISE|OUVIDO/, 'cranio'],
  [/PELVE\s*\/\s*BACIA|BACIA|QUADRIL|^PELVE$/, 'pelveBacia'],
  [/ABD|PELVE|LOMBAR|UROGRAFIA|ENTEROGRAFIA|COLONOGRAFIA/, 'abdplv'],
  [/TORAX|TEP|CORONARIA|CALCIO/, 'torax'],
  [/TORNOZELO|\bPE\b/, 'tornozeloPe'],
  [/JOELHO|TAGT/, 'joelhos'],
  [/PERNA/, 'perna'],
  [/COXA/, 'coxa']
]

const normalizar = (txt) => String(txt || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()

export function topogramaDoProtocolo(protocolo) {
  const texto = normalizar(protocolo)
  const chave = acharProtocolo(protocolo)?.topograma || POR_PALAVRA.find(([re]) => re.test(texto))?.[1]
  const regiao = chave && REGIOES[chave]
  if (!regiao) return null
  const base = import.meta.env.BASE_URL + 'imagens/'
  return { nome: regiao.nome, AP: base + encodeURIComponent(regiao.ap), Perfil: base + encodeURIComponent(regiao.perfil) }
}
