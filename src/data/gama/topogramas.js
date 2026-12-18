// Imagens de topograma (scout) por região, enviadas pelo dono para imagens/ (AP e perfil).
// Cada protocolo da lista única (protocolos.js) diz a sua região de topograma e o tamanho do scout; para nomes
// fora da lista (ex.: protocolos de usuário), a região sai por palavra-chave.
//
// Regra do scout maior (dono, 14/12/2026): se o scout do exame passar do tamanho da imagem da região, o topograma usa
// a imagem maior da mesma sequência (CADEIAS), a primeira que cubra o novo tamanho. Vale só naquele exame: o
// protocolo não muda. Se a imagem maior ainda não estiver em imagens/, a tela usa a anterior da sequência (candidatos).
// Cotovelos (6.3) usam a imagem do antebraço, que mostra a articulação, até haver uma imagem própria.
import { acharProtocolo, scoutDoProtocolo } from '@/data/gama/protocolos.js'
import { calibracaoDe, REFERENCIA_DA_REGIAO, REFERENCIAS } from '@/data/gama/calibracaoTopogramas.js'
import { MARGEM_SCOUT } from '@/data/gama/coordenadas.js'

// Região do topograma por região do corpo, para protocolos novos criados no Protocol Manager.
export const TOPOGRAMA_DA_AREA = { cranio: 'cranio', torax: 'torax', abd_plv: 'abdplv', joelhos: 'mmii', pes: 'tornozeloPe', ombros: 'braco' }

// mm: tamanho de scout que a imagem atende (escolha da imagem maior). A posição da anatomia na imagem (ponto zero e
// mm por altura) fica em calibracaoTopogramas.js.
// ap/perfil: arquivos em imagens/, na ordem de preferência. reserva: região usada se nenhum arquivo carregar.
export const REGIOES = {
  face:         { nome: 'Face',                         mm: 250,  ap: ['face-ap.jpg'],                 perfil: ['face-perfil.jpg'],              reserva: 'cranio' },
  cranio:       { nome: 'Crânio',                       mm: 300,  ap: ['cranio-ap.png'],               perfil: ['cranio-perfil.png'] },
  crCerv:       { nome: 'Crânio e cervical',            mm: 500,  ap: ['cr-cerv-ap.jpg'],              perfil: ['cr-cerv-perfil.jpg'],           reserva: 'cranio' },
  crCervTx:     { nome: 'Crânio, cervical e tórax',     mm: 1000, ap: ['cr-cerv-tx-ap.jpg'],           perfil: ['cr-cerv-tx-perfil.jpg'],        reserva: 'crCerv' },
  cervical:     { nome: 'Coluna cervical',              mm: 400,  ap: ['cervical-ap.png'],             perfil: ['cervical-perfil.png'] },
  ombros:       { nome: 'Ombros',                       mm: 400,  ap: ['ombros-ap.png'],               perfil: ['ombros-perfil.png'] },
  torax:        { nome: 'Tórax',                        mm: 500,  ap: ['torax-ap.png'],                perfil: ['torax-perfil.png'] },
  txAbdPlv:     { nome: 'Tórax, abdome e pelve',        mm: 750,  ap: ['tx.abd.plv-ap.png'],           perfil: ['tx.abd.plv-perfil.png'] },
  politrauma:   { nome: 'Politrauma',                   mm: 1000, ap: ['politrauma-ap.jpg'],           perfil: ['politrauma-perfil.jpg'],        reserva: 'txAbdPlv' },
  txAbdPlvMmii: { nome: 'Tórax, abdome, pelve e MMII',  mm: 1500, ap: ['tx-abdplv-mmii-ap.jpg'],       perfil: ['tx-abdplv-mmii-perfil.jpg'],    reserva: 'politrauma' },
  abdplv:       { nome: 'Abdome e pelve',               mm: 500,  ap: ['abdplv-ap.png'],               perfil: ['abdplv-perfil.png'] },
  pelveBacia:   { nome: 'Pelve e bacia',                mm: 400,  ap: ['pelve-bacia-ap.png'],          perfil: ['pelve-bacia-perfil.png'] },
  coxa:         { nome: 'Coxa',                         mm: 700,  ap: ['coxa-ap.png'],                 perfil: ['coxa-perfil.png'] },
  joelhos:      { nome: 'Joelhos',                      mm: 350,  ap: ['joelhos-ap.png'],              perfil: ['joelhos-perfil.png'] },
  perna:        { nome: 'Pernas',                       mm: 500,  ap: ['perna.png'],                   perfil: ['perna-perfil.png'] },
  mmii:         { nome: 'Membros inferiores',           mm: 1200, ap: ['mmii-ap.jpg', 'mmii-ap.png'],  perfil: ['mmii-perfil.jpg', 'mmii-perfil.png'] },
  tornozeloPe:  { nome: 'Tornozelo e pé',               mm: 350,  ap: ['tornozelo-pe-ap.png'],         perfil: ['tornozelo-pe-perfil.png'] },
  mao:          { nome: 'Mão',                          mm: 350,  ap: ['mão-ap.png'],                  perfil: ['mão-perfil.png'] },
  punho:        { nome: 'Punho',                        mm: 350,  ap: ['punho-ap.png'],                perfil: ['punho-perfil.png'] },
  antebraco:    { nome: 'Antebraço',                    mm: 400,  ap: ['antibraco-ap.png'],            perfil: ['antibraco-perfil.png'] },
  braco:        { nome: 'Braço',                        mm: 500,  ap: ['braco-ap.png'],                perfil: ['braco-perfil.png'] }
}

// Sequência de imagens cada vez maiores a partir da região do protocolo (scout mais longo a partir do ponto zero;
// no crânio, que sobe, a cabeça fica no topo da imagem e o scout cresce para baixo, pelo pescoço).
export const CADEIAS = {
  face: ['face', 'cranio', 'crCerv', 'crCervTx'],
  cranio: ['cranio', 'crCerv', 'crCervTx'],
  crCerv: ['crCerv', 'crCervTx'],
  crCervTx: ['crCervTx'],
  cervical: ['cervical', 'crCerv', 'crCervTx'],
  ombros: ['ombros', 'torax', 'txAbdPlv', 'politrauma', 'txAbdPlvMmii'],
  torax: ['torax', 'txAbdPlv', 'politrauma', 'txAbdPlvMmii'],
  txAbdPlv: ['txAbdPlv', 'politrauma', 'txAbdPlvMmii'],
  politrauma: ['politrauma', 'txAbdPlvMmii'],
  txAbdPlvMmii: ['txAbdPlvMmii'],
  abdplv: ['abdplv', 'mmii', 'txAbdPlvMmii'],
  pelveBacia: ['pelveBacia', 'mmii'],
  coxa: ['coxa', 'mmii'],
  joelhos: ['joelhos', 'perna', 'mmii'],
  perna: ['perna', 'mmii'],
  mmii: ['mmii', 'txAbdPlvMmii'],
  tornozeloPe: ['tornozeloPe'],
  mao: ['mao', 'antebraco', 'braco'],
  punho: ['punho', 'antebraco', 'braco'],
  antebraco: ['antebraco', 'braco'],
  braco: ['braco']
}

// Ordem importa: o mais específico primeiro.
const POR_PALAVRA = [
  [/CORPO INTEIRO|CORPO TODO/, 'txAbdPlvMmii'],
  [/POLITRAUMA/, 'politrauma'],
  [/TX\.?\s*ABD|TORAX.*ABD.*PELVE|AORTA TOTAL|DORSAL|TORACICA|BIOPSIA/, 'txAbdPlv'],
  [/DENSIDADE OSSEA|DENSITOMETRIA/, 'abdplv'],
  [/OMBRO/, 'ombros'],
  [/ANTEBRACO|COTOVELO/, 'antebraco'],
  [/\bMAOS?\b/, 'mao'],
  [/PUNHO/, 'punho'],
  [/BRACO|EXTREMIDADES SUP/, 'braco'],
  [/MMII|MEMBROS INF|EXTREMIDADES INF/, 'mmii'],
  [/CERVICAL|PESCOCO/, 'cervical'],
  [/FACE|SEIOS|SPN|ORBITA|MASTOIDE|ATM|HIPOFISE|OUVIDO/, 'face'],
  [/CRANIO/, 'cranio'],
  [/PELVE\s*\/\s*BACIA|BACIA|QUADRIL|^PELVE$/, 'pelveBacia'],
  [/ABD|PELVE|LOMBAR|UROGRAFIA|ENTEROGRAFIA|COLONOGRAFIA/, 'abdplv'],
  [/TORAX|TEP|CORONARIA|CALCIO/, 'torax'],
  [/TORNOZELO|\bPE\b/, 'tornozeloPe'],
  [/JOELHO|TAGT/, 'joelhos'],
  [/PERNA/, 'perna'],
  [/COXA/, 'coxa']
]

const normalizar = (txt) => String(txt || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()

/** Região de topograma do protocolo (sem considerar o tamanho do scout). */
export function regiaoDoTopograma(protocolo) {
  if (acharProtocolo(protocolo)) return scoutDoProtocolo(protocolo).topograma
  const texto = normalizar(protocolo)
  return POR_PALAVRA.find(([re]) => re.test(texto))?.[1]
}

/**
 * Topograma do protocolo para um scout de `comprimentoMm` (omitido = imagem da região do protocolo).
 * Devolve { nome, chave, mm, ampliado, referencia, nomeReferencia, AP, Perfil,
 *   candidatos: { AP: [{url, nome, calib}], Perfil: [...] } } ou null (calib = { zero, alturaMm } da imagem).
 */
export function topogramaDoProtocolo(protocolo, comprimentoMm) {
  const base = regiaoDoTopograma(protocolo)
  if (!base || !REGIOES[base]) return null
  const cadeia = CADEIAS[base] || [base]
  const mm = Number(comprimentoMm) || 0
  // O scout padrão mede o tamanho do protocolo + a margem antes do zero (60 mm; joelho 100, tornozelo 120): ainda é a
  // imagem da região.
  const margem = acharProtocolo(protocolo) ? scoutDoProtocolo(protocolo).margem : MARGEM_SCOUT
  let idx = mm > 0 ? cadeia.findIndex(k => REGIOES[k].mm + margem >= mm) : 0
  if (idx < 0) idx = cadeia.length - 1
  // Do escolhido para trás na sequência, depois as reservas: a primeira imagem que carregar é a usada.
  const ordem = []
  for (let i = idx; i >= 0; i--) ordem.push(cadeia[i])
  for (let r = REGIOES[base].reserva; r && !ordem.includes(r); r = REGIOES[r].reserva) ordem.push(r)
  const pasta = import.meta.env.BASE_URL + 'imagens/'
  // Ponto zero do protocolo: cada imagem diz onde ele fica nela (calibracaoTopogramas.js).
  const referencia = (acharProtocolo(protocolo) && scoutDoProtocolo(protocolo).referencia) || REFERENCIA_DA_REGIAO[base]
  const lista = (vista) => ordem.flatMap(k => REGIOES[k][vista].map(arq => ({ url: pasta + encodeURIComponent(arq), nome: REGIOES[k].nome, calib: calibracaoDe(k, referencia) })))
  const candidatos = { AP: lista('ap'), Perfil: lista('perfil') }
  const escolhida = REGIOES[cadeia[idx]]
  return {
    nome: escolhida.nome,
    chave: cadeia[idx],
    mm: escolhida.mm,
    ampliado: idx > 0,
    referencia,
    nomeReferencia: REFERENCIAS[referencia] || '',
    AP: candidatos.AP[0].url,
    Perfil: candidatos.Perfil[0].url,
    candidatos
  }
}
