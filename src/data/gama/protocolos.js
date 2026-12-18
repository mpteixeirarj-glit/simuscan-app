// Lista única de protocolos do console Gama: a mesma no Protocol Selection, no Protocol Manager,
// na Worklist e nos topogramas. Numeração por região do corpo (1 = crânio … 6 = membros superiores).
// Os parâmetros técnicos ainda são os valores-modelo do simulador (iguais para todos), até o dono
// enviar os de cada protocolo (ORIENTACOES, Bloco 12).
import { reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { configVozPadrao } from '@/data/gama/comandosVoz.js'
import { formatarLocal, lerLocal } from '@/data/gama/posicionamento.js'
import { SOBE, DESCE, scoutPadrao, posicaoDoY, MARGEM_SCOUT } from '@/data/gama/coordenadas.js'
import { REFERENCIA_DA_REGIAO, REFERENCIAS, calibracaoDe } from '@/data/gama/calibracaoTopogramas.js'

export const REGIOES_PROTOCOLO = [
  { area: 'cranio',  numero: 1, nome: 'Crânio' },
  { area: 'torax',   numero: 2, nome: 'Tórax' },
  { area: 'abd_plv', numero: 3, nome: 'Abdômen / Pelve' },
  { area: 'joelhos', numero: 4, nome: 'Membros inferiores' },
  { area: 'pes',     numero: 5, nome: 'Pés e tornozelos' },
  { area: 'ombros',  numero: 6, nome: 'Ombros e membros superiores' }
]

// [número, nome, SFOV, região do topograma (ver topogramas.js), tamanho do scout em mm, comando de voz]
// Scout (= topograma): começa 60 mm antes do ponto zero (referência anatômica da região) e termina no tamanho abaixo
// depois dele (tamanhos do dono, 14/12/2026; mesa de até 1500 mm). Sentido: crânio (1.x), punho e mão sobem; as outras descem.
// Comando de voz: os protocolos de tronco já vêm com Inspiration / Breathe; os outros, sem voz.
const TABELA = [
  ['1.1', 'CRANIO ROTINA', 'Head', 'cranio', 300, false],
  ['1.2', 'SEIOS DA FACE', 'Head', 'face', 250, false],
  ['1.3', 'ORBITAS', 'Head', 'face', 250, false],
  ['1.4', 'MASTOIDES', 'Head', 'face', 250, false],
  ['1.5', 'ATM', 'Head', 'face', 250, false],
  ['1.6', 'HIPOFISE', 'Head', 'face', 250, false],
  ['1.7', 'FACE', 'Head', 'face', 250, false],
  ['1.8', 'CRANIO ANGIO', 'Head', 'cranio', 300, false],
  ['1.9', 'CRANIO PERFUSAO', 'Head', 'cranio', 300, false],
  ['1.10', 'OUVIDO', 'Head', 'face', 250, false],
  ['1.11', 'PEDIATRICO CRANIO', 'PED Head', 'cranio', 300, false],
  ['2.1', 'COLUNA CERVICAL', 'Medium Body', 'cervical', 400, false],
  ['2.2', 'TORAX ROTINA', 'Large Body', 'torax', 500, true],
  ['2.3', 'TORAX TRAUMA', 'Large Body', 'torax', 500, true],
  ['2.4', 'COLUNA TORACICA', 'Medium Body', 'txAbdPlv', 500, true],
  ['2.5', 'ANGIO TEP', 'Large Body', 'torax', 500, true],
  ['2.6', 'ANGIO AORTA TOTAL', 'Large Body', 'txAbdPlv', 750, true],
  ['2.7', 'PESCOCO', 'Head', 'cervical', 400, false],
  ['2.8', 'TORAX ALTA RESOLUCAO', 'Large Body', 'torax', 500, true],
  ['2.9', 'TORAX ANGIO', 'Large Body', 'torax', 500, true],
  ['2.10', 'ANGIOGRAFIA CORONARIA', 'Large Body', 'torax', 500, true],
  ['2.11', 'SCORE DE CALCIO', 'Large Body', 'torax', 500, true],
  ['2.12', 'PEDIATRICO TORAX', 'PED Body', 'torax', 500, true],
  ['3.1', 'ABD PELVE ROTINA', 'Large Body', 'abdplv', 500, true],
  ['3.2', 'ABD PELVE TRIFASICO', 'Large Body', 'abdplv', 500, true],
  ['3.3', 'COLUNA LOMBAR', 'Medium Body', 'abdplv', 500, true],
  ['3.4', 'PELVE/BACIA/QUADRIL', 'Large Body', 'pelveBacia', 400, true],
  ['3.5', 'TX ABD PELVE', 'Large Body', 'txAbdPlv', 750, true],
  ['3.6', 'ABDOME ROTINA', 'Large Body', 'abdplv', 500, true],
  ['3.7', 'ABDOME MULTIFASICO', 'Large Body', 'abdplv', 500, true],
  ['3.8', 'PELVE', 'Large Body', 'pelveBacia', 400, true],
  ['3.9', 'UROGRAFIA', 'Large Body', 'abdplv', 500, true],
  ['3.10', 'ENTEROGRAFIA', 'Large Body', 'abdplv', 500, true],
  ['3.11', 'COLONOGRAFIA', 'Large Body', 'abdplv', 500, true],
  ['3.12', 'PEDIATRICO ABDOME', 'PED Body', 'abdplv', 500, true],
  ['3.13', 'BIOPSIA GUIADA', 'Medium Body', 'txAbdPlv', 750, true],
  ['3.14', 'CORPO INTEIRO', 'Large Body', 'txAbdPlvMmii', 1500, true],
  ['3.15', 'DENSIDADE OSSEA', 'Medium Body', 'abdplv', 500, true],
  ['4.1', 'JOELHOS', 'Small Body', 'joelhos', 350, false],
  ['4.2', 'TAGT', 'Small Body', 'joelhos', 350, false],
  ['4.3', 'COXA', 'Small Body', 'coxa', 700, false],
  ['4.4', 'PERNAS', 'Small Body', 'perna', 500, false],
  ['4.5', 'MMII', 'Small Body', 'mmii', 1200, false],
  ['4.6', 'EXTREMIDADES INF', 'Small Body', 'mmii', 1200, false],
  ['5.1', 'TORNOZELO', 'Small Body', 'tornozeloPe', 350, false],
  ['5.2', 'PE', 'Small Body', 'tornozeloPe', 350, false],
  ['6.1', 'OMBROS', 'Small Body', 'ombros', 400, false],
  ['6.2', 'BRACO', 'Small Body', 'braco', 500, false],
  ['6.3', 'COTOVELOS', 'Small Body', 'antebraco', 350, false],
  ['6.4', 'ANTEBRACO', 'Small Body', 'antebraco', 400, false],
  ['6.5', 'PUNHOS', 'Small Body', 'punho', 350, false],
  ['6.6', 'MAOS', 'Small Body', 'mao', 350, false],
  ['6.7', 'EXTREMIDADES SUP', 'Small Body', 'braco', 500, false]
]

const MODELO = { images: '1-29', scanType: 'Helical Full', start: 'I400.00', end: 'I200.00', noImg: '29', thick: '1.25', interval: '1.25', tilt: '0', kv: '120', ma: '450', time: '0.6', ctdivol: '73.33', dlp: '1164.33', doseEff: '89.31' }

// Padrões únicos de cada protocolo: os MESMOS no Protocol Manager, no Scout e no protocolo do exame.
export const POSICIONAMENTO_PADRAO = () => ({
  dir: 'HF', posIdx: 0, anatRef: 'OM',
  toggles: { autoStore: true, autoPacs: false, doseReport: false, doseSr: false }
})
export const RECON_PADRAO = () => ({ reconType: 'Standard', kernel: 'Body Standard', janela: '400/50', autoScan: false, priorityRecon: false })

// Topogramas que sobem fora do crânio: punho e mão, do antebraço até os dedos (dono, 18/12/2026).
const TOPOGRAMAS_QUE_SOBEM = ['punho', 'mao']
/** Sentido padrão do scout: crânio, punho e mão sobem (de baixo para cima); as outras regiões descem. */
export const sentidoDaRegiao = (regiao, topograma) => (regiao === 'cranio' || TOPOGRAMAS_QUE_SOBEM.includes(topograma) ? SOBE : DESCE)

// Start/End padrão do exame (série 1): limites anatômicos de cada protocolo (definidos com o dono em 18/12/2026).
// Cada limite é a altura da estrutura na imagem de topograma da região (0 = topo/cabeça, 1 = base), medida nas
// imagens de imagens/, e vira mm a partir do ponto zero pela calibração da imagem (calibracaoTopogramas.js).
// [imagem, altura onde o exame começa, altura onde termina, folga em mm depois do fim] — sempre no sentido do scout.
const ANATOMIA_EXAME = {
  '1.1': ['cranio', 0.62, 0.04, 3],     // logo abaixo da base do crânio → 3 mm acima da calota
  '1.2': ['cranio', 0.85, 0.28],        // seios da face: mento → acima do seio frontal
  '1.3': ['cranio', 0.55, 0.36],        // órbitas: abaixo do assoalho → acima do teto da órbita
  '1.4': ['cranio', 0.62, 0.43],        // mastoides: abaixo da ponta da mastoide → acima do rochedo
  '1.5': ['cranio', 0.58, 0.47],        // ATM: abaixo do côndilo → acima da articulação temporomandibular
  '1.6': ['cranio', 0.47, 0.38],        // hipófise: abaixo do assoalho da sela túrcica → acima do dorso da sela
  '1.7': ['cranio', 0.85, 0.28],        // face: mento → acima do seio frontal
  '1.8': ['cranio', 0.61, 0.04, 3],     // crânio angio: forame magno (C1) → 3 mm acima da calota
  '1.9': ['cranio', 0.62, 0.04, 3],     // perfusão: igual ao crânio rotina
  '1.10': ['cranio', 0.62, 0.43],       // ouvido: igual às mastoides
  '1.11': ['cranio', 0.62, 0.04, 3],    // pediátrico: igual ao crânio rotina
  '2.1': ['cervical', 0.24, 0.74],      // coluna cervical: base do crânio (clivus) → T1
  '2.7': ['cervical', 0.24, 0.95],      // pescoço: base do crânio → arco aórtico
  '2.2': ['torax', 0.02, 0.66],         // tórax: ápices pulmonares → abaixo das adrenais (regra do dono)
  '2.3': ['torax', 0.02, 0.66],
  '2.8': ['torax', 0.02, 0.66],
  '2.9': ['torax', 0.02, 0.66],
  '2.12': ['torax', 0.02, 0.66],
  '2.5': ['torax', 0.02, 0.57],         // angio TEP: ápices → bases pulmonares (seios costofrênicos)
  '2.10': ['torax', 0.21, 0.53],        // coronária: carina → abaixo do ápice do coração
  '2.11': ['torax', 0.21, 0.53],        // score de cálcio: igual à coronária
  '2.4': ['txAbdPlv', 0.03, 0.42],      // coluna torácica: C7 → L1
  '2.6': ['txAbdPlv', 0.083, 0.88],      // angio aorta total: acima do arco aórtico → femorais comuns
  '3.1': ['abdplv', 0.05, 0.92],        // abdome e pelve: cúpulas diafragmáticas → abaixo da sínfise púbica
  '3.2': ['abdplv', 0.05, 0.92],
  '3.9': ['abdplv', 0.05, 0.92],
  '3.10': ['abdplv', 0.05, 0.92],
  '3.11': ['abdplv', 0.05, 0.92],
  '3.12': ['abdplv', 0.05, 0.92],
  '3.6': ['abdplv', 0.05, 0.5],         // abdome: cúpulas diafragmáticas → crista ilíaca
  '3.7': ['abdplv', 0.05, 0.5],
  '3.3': ['abdplv', 0.15, 0.58],        // coluna lombar: T12 → S1
  '3.15': ['abdplv', 0.2, 0.42],        // densidade óssea: L1 → L4
  '3.4': ['pelveBacia', 0.14, 0.74],    // pelve/bacia/quadril: crista ilíaca → abaixo do trocanter menor
  '3.8': ['pelveBacia', 0.14, 0.74],
  '3.5': ['txAbdPlv', 0.05, 0.88],      // TX ABD pelve: ápices → abaixo da sínfise púbica
  '3.13': ['txAbdPlv', 0.33, 0.62],     // biópsia: igual ao abdome (o aluno ajusta para a lesão)
  '3.14': ['txAbdPlvMmii', 0.01, 0.96], // corpo inteiro: vértice → pés
  '4.1': ['joelhos', 0.27, 0.74],       // joelhos: 5 cm acima da patela → abaixo da tuberosidade da tíbia
  '4.2': ['joelhos', 0.27, 0.74],       // TAGT: igual ao joelho (dono)
  '4.3': ['coxa', 0.07, 0.9],           // coxa: acima da cabeça do fêmur → abaixo do planalto tibial
  '4.4': ['perna', 0.16, 0.97],         // pernas: acima do planalto tibial → abaixo dos maléolos
  '4.5': ['mmii', 0.34, 0.98],          // MMII: crista ilíaca → pés
  '4.6': ['mmii', 0.34, 0.98],
  '5.1': ['tornozeloPe', 0, 0.5],       // tornozelo: 10 cm acima da articulação → abaixo do calcâneo
  '5.2': ['tornozeloPe', 0.36, 0.9],    // pé: maléolos → ponta dos dedos
  '6.1': ['ombros', 0.1, 0.8],          // ombros: acima da acromioclavicular → abaixo da ponta da escápula
  '6.2': ['braco', 0.04, 0.88],         // braço: acima do acrômio → abaixo do cotovelo
  '6.7': ['braco', 0.04, 0.88],
  '6.3': ['antebraco', 0, 0.28],        // cotovelos: 5 cm acima dos epicôndilos → abaixo da tuberosidade do rádio
  '6.4': ['antebraco', 0.08, 0.92],     // antebraço: acima do cotovelo → abaixo do punho
  '6.5': ['punho', 0.94, 0.36],         // punhos (sobe): 5 cm abaixo do rádio distal → base dos metacarpos
  '6.6': ['mao', 0.86, 0.02]            // mãos (sobe): rádio distal → ponta dos dedos
}
const redondo = (mm) => formatarLocal(Math.round(mm))
// Margem do scout antes do zero maior que a padrão (60 mm), para o scout cobrir o início anatômico do exame
// (dono, 18/12/2026): joelho/TAGT 5 cm acima da patela (≈ S87) e tornozelo 10 cm acima da articulação (≈ S108).
const MARGEM_POR_PROTOCOLO = { '4.1': 100, '4.2': 100, '5.1': 120 }
export const margemDoProtocolo = (numero) => MARGEM_POR_PROTOCOLO[numero] ?? MARGEM_SCOUT

/**
 * Start/End padrão do exame em mm a partir do ponto zero, no sentido do scout e dentro do scout padrão.
 * Protocolo sem limite na tabela (ex.: criado pelo usuário): a metade do meio da parte do scout que a imagem mostra.
 */
export function faixaExamePadrao(topograma, scoutMm, sentido, regiao, numero) {
  const ref = REFERENCIA_DA_REGIAO[topograma] || (regiao === 'cranio' ? 'om' : null)
  const sc = scoutPadrao(scoutMm, sentido, margemDoProtocolo(numero))
  const ini = lerLocal(sc.startLoc), fim = lerLocal(sc.endLoc)
  const topoScout = Math.max(ini, fim), baseScout = Math.min(ini, fim)
  const dentro = (mm) => Math.min(topoScout, Math.max(baseScout, mm))
  const anat = ANATOMIA_EXAME[numero]
  const calibAnat = anat && calibracaoDe(anat[0], ref)
  if (calibAnat) {
    const [, de, ate, folga = 0] = anat
    const comeco = posicaoDoY(de, calibAnat)
    const fimMm = posicaoDoY(ate, calibAnat) + (sentido === SOBE ? folga : -folga)
    return { start: redondo(dentro(comeco)), end: redondo(dentro(fimMm)) }
  }
  let topo = topoScout, base = baseScout
  const calib = calibracaoDe(topograma, ref)
  if (calib) {
    // Só a parte do scout que aparece na imagem.
    const t = Math.min(topo, posicaoDoY(0, calib)), b = Math.max(base, posicaoDoY(1, calib))
    if (t > b) { topo = t; base = b }
  }
  const quarto = (topo - base) / 4
  const superior = topo - quarto, inferior = base + quarto
  // O exame anda no mesmo sentido do scout: sobe = começa embaixo; desce = começa em cima.
  return sentido === SOBE ? { start: redondo(inferior), end: redondo(superior) } : { start: redondo(superior), end: redondo(inferior) }
}

const regiaoDoNumero = (numero) => REGIOES_PROTOCOLO.find(r => String(r.numero) === String(numero).split('.')[0])?.area

export const MESA_MAX_MM = 1500
// Comando de voz padrão dos protocolos de tronco (o usuário pode trocar no Scout ou no Protocol Manager).
export const vozPadraoTronco = () => ({ ...configVozPadrao(), pre: 'inspiration', pos: 'breathe' })

function padraoGama() {
  return TABELA.map(([numero, nome, sfov, topograma, scoutMm, comVoz]) => {
    const regiao = regiaoDoNumero(numero)
    const scoutSentido = sentidoDaRegiao(regiao, topograma)
    return {
      ...MODELO, ...POSICIONAMENTO_PADRAO(), ...RECON_PADRAO(),
      name: `${numero} ${nome}`, numero, regiao, topograma, sfov, scoutMm, scoutSentido,
      ...faixaExamePadrao(topograma, scoutMm, scoutSentido, regiao, numero),
      ...(comVoz ? { voz: vozPadraoTronco() } : {})
    }
  })
}
const PADRAO_POR_NUMERO = Object.fromEntries(TABELA.map(([numero, , , topograma, scoutMm, comVoz]) => [numero, { topograma, scoutMm, comVoz }]))

/**
 * Dados do scout de um protocolo: tamanho padrão (mm), região do topograma e comando de voz.
 * Protocolos salvos antes desta regra (sem scoutMm) usam os valores da tabela pelo número.
 */
export function scoutDoProtocolo(nome) {
  const p = acharProtocolo(nome)
  const padrao = PADRAO_POR_NUMERO[p?.numero] || {}
  const voz = p?.voz?.pre && p?.voz?.pos ? { ...p.voz } : (padrao.comVoz ? vozPadraoTronco() : null)
  const topograma = padrao.topograma || p?.topograma
  const referencia = REFERENCIA_DA_REGIAO[topograma] || (p?.regiao === 'cranio' ? 'om' : null)
  return {
    scoutMm: p?.scoutMm || padrao.scoutMm || 500,
    sentido: p?.scoutSentido || sentidoDaRegiao(p?.regiao, p?.topograma),
    // Quanto o scout começa antes do ponto zero (mm).
    margem: margemDoProtocolo(p?.numero),
    topograma,
    // Ponto zero do protocolo: chave (calibracaoTopogramas.js) e nome para mostrar.
    referencia,
    nomeReferencia: REFERENCIAS[referencia] || '',
    voz
  }
}
function padraoUser() {
  return [
    { name: 'USER PROTOCOL 1', images: '1-20', scanType: 'Helical Full', start: 'I350.00', end: 'I150.00', noImg: '20', thick: '2.5', interval: '2.5', tilt: '0', sfov: 'Medium Body', kv: '120', ma: '400', time: '0.8', ctdivol: '65.20', dlp: '980.50', doseEff: '75.40' },
    { name: 'USER PROTOCOL 2', images: '1-25', scanType: 'Helical Full', start: 'I300.00', end: 'I100.00', noImg: '25', thick: '1.5', interval: '1.5', tilt: '0', sfov: 'Large Body', kv: '120', ma: '350', time: '0.7', ctdivol: '58.90', dlp: '850.75', doseEff: '68.20' }
  ]
}

// Ordem numérica: 1.2 antes de 1.10.
export const compararNumero = (a, b) => {
  const [ra, sa] = String(a.numero).split('.').map(Number)
  const [rb, sb] = String(b.numero).split('.').map(Number)
  return ra - rb || sa - sb
}

// ── Alterações do usuário ──
// Ficam no navegador, por usuário, até ele sair do SimuScan (logout) ou restaurar o padrão.
const PREFIXO = 'simuscan-gama-protocolos-'
const estado = reactive({ uid: undefined, gama: padraoGama(), user: padraoUser(), alterado: false })

function chave() { return PREFIXO + (estado.uid || 'anon') }

/** Protocolos do usuário conectado (carrega as alterações salvas na primeira chamada). */
export function useProtocolos() {
  let uid = null
  try { uid = useAuthStore().user?.uid || null } catch { /* fora do Vue */ }
  if (estado.uid !== uid) {
    estado.uid = uid
    let salvo = null
    try { salvo = JSON.parse(localStorage.getItem(chave()) || 'null') } catch { salvo = null }
    const ok = salvo && Array.isArray(salvo.gama) && Array.isArray(salvo.user)
    // Só o que o usuário editou vem do que foi salvo; o resto vem sempre do padrão atual do SimuScan
    // (assim uma correção nos padrões chega a quem já tinha salvo). Campos novos completam os editados.
    const padrao = padraoGama()
    const porNumero = Object.fromEntries(padrao.map(x => [x.numero, x]))
    estado.gama = ok
      ? salvo.gama.map(x => (!x.editado && porNumero[x.numero] ? porNumero[x.numero] : { ...(porNumero[x.numero] || {}), ...x }))
      : padrao
    estado.user = ok ? salvo.user : padraoUser()
    estado.alterado = !!ok
  }
  return estado
}

export function salvarProtocolos() {
  estado.alterado = true
  try { localStorage.setItem(chave(), JSON.stringify({ gama: estado.gama, user: estado.user })) } catch { /* navegador sem storage */ }
}

/** Volta à lista original do SimuScan e apaga as alterações salvas. */
export function restaurarPadrao() {
  estado.gama = padraoGama()
  estado.user = padraoUser()
  estado.alterado = false
  try { localStorage.removeItem(chave()) } catch { /* idem */ }
}

/** No logout: apaga as alterações de protocolo salvas neste navegador. */
export function limparProtocolosSalvos() {
  try {
    const chaves = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(PREFIXO)) chaves.push(k)
    }
    chaves.forEach(k => localStorage.removeItem(k))
  } catch { /* idem */ }
  estado.uid = undefined
}

/** Protocolo do console pelo nome exibido ("2.2 TORAX ROTINA"), sem depender de maiúsculas/acentos. */
export function acharProtocolo(nome) {
  const norm = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim()
  const alvo = norm(nome)
  const semNumero = alvo.replace(/^\d+(\.\d+)*\s*/, '')
  return estado.gama.find(p => norm(p.name) === alvo)
    || estado.gama.find(p => norm(p.name).replace(/^\d+(\.\d+)*\s*/, '') === semNumero)
    || estado.user.find(p => norm(p.name) === alvo)
    || null
}

/** Próximo número livre numa região (para "Novo" na aba Gama). */
export function proximoNumero(area) {
  const reg = REGIOES_PROTOCOLO.find(r => r.area === area) || REGIOES_PROTOCOLO[0]
  const usados = estado.gama.filter(p => p.regiao === reg.area).map(p => Number(String(p.numero).split('.')[1]) || 0)
  return `${reg.numero}.${Math.max(0, ...usados) + 1}`
}
