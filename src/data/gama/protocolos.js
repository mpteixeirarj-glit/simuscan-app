// Lista única de protocolos do console Gama: a mesma no Protocol Selection, no Protocol Manager,
// na Worklist e nos topogramas. Numeração por região do corpo (1 = crânio … 6 = membros superiores).
// Os parâmetros técnicos ainda são os valores-modelo do simulador (iguais para todos), até o dono
// enviar os de cada protocolo (ORIENTACOES, Bloco 12).
import { reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { configVozPadrao } from '@/data/gama/comandosVoz.js'
import { formatarLocal, lerLocal } from '@/data/gama/posicionamento.js'
import { SOBE, DESCE, scoutPadrao, posicaoDoY } from '@/data/gama/coordenadas.js'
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

// Start/End padrão do exame (série 1), em mm a partir do ponto zero (referência anatômica), no sentido do scout.
// Crânio (1.x): começa logo abaixo da base do crânio e termina 3 mm acima da calota. As alturas vêm da imagem de
// crânio (base do crânio a 62% da altura, calota a 4%) convertidas pela calibração dela: I24.00 → S118.00.
// Outras regiões: a metade do meio da parte do scout que a imagem mostra, até o dono definir os limites de cada uma.
const ANATOMIA_CRANIO = { base: 0.62, calota: 0.04, folgaMm: 3 }
const redondo = (mm) => formatarLocal(Math.round(mm))
export function faixaExamePadrao(topograma, scoutMm, sentido, regiao) {
  const cranio = regiao === 'cranio' || topograma === 'cranio' || topograma === 'face'
  const ref = REFERENCIA_DA_REGIAO[topograma] || 'om'
  const calib = calibracaoDe(cranio ? 'cranio' : topograma, cranio ? 'om' : ref)
  let inferior, superior
  if (cranio && calib) {
    inferior = posicaoDoY(ANATOMIA_CRANIO.base, calib)
    superior = posicaoDoY(ANATOMIA_CRANIO.calota, calib) + ANATOMIA_CRANIO.folgaMm
  } else {
    const sc = scoutPadrao(scoutMm, sentido)
    const ini = lerLocal(sc.startLoc), fim = lerLocal(sc.endLoc)
    let topo = Math.max(ini, fim), base = Math.min(ini, fim)
    if (calib) {
      // Só a parte do scout que aparece na imagem.
      const t = Math.min(topo, posicaoDoY(0, calib)), b = Math.max(base, posicaoDoY(1, calib))
      if (t > b) { topo = t; base = b }
    }
    const quarto = (topo - base) / 4
    superior = topo - quarto
    inferior = base + quarto
  }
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
      ...faixaExamePadrao(topograma, scoutMm, scoutSentido, regiao),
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
