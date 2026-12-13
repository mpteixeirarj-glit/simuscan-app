// Lista única de protocolos do console Gama: a mesma no Protocol Selection, no Protocol Manager,
// na Worklist e nos topogramas. Numeração por região do corpo (1 = crânio … 6 = membros superiores).
// Os parâmetros técnicos ainda são os valores-modelo do simulador (iguais para todos), até o dono
// enviar os de cada protocolo (ORIENTACOES, Bloco 12).
import { reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'

export const REGIOES_PROTOCOLO = [
  { area: 'cranio',  numero: 1, nome: 'Crânio' },
  { area: 'torax',   numero: 2, nome: 'Tórax' },
  { area: 'abd_plv', numero: 3, nome: 'Abdômen / Pelve' },
  { area: 'joelhos', numero: 4, nome: 'Membros inferiores' },
  { area: 'pes',     numero: 5, nome: 'Pés e tornozelos' },
  { area: 'ombros',  numero: 6, nome: 'Ombros e membros superiores' }
]

// [número, nome, SFOV, região do topograma (ver topogramas.js)]
const TABELA = [
  ['1.1', 'CRANIO ROTINA', 'Head', 'cranio'],
  ['1.2', 'SEIOS DA FACE', 'Head', 'cranio'],
  ['1.3', 'ORBITAS', 'Head', 'cranio'],
  ['1.4', 'MASTOIDES', 'Head', 'cranio'],
  ['1.5', 'ATM', 'Head', 'cranio'],
  ['1.6', 'HIPOFISE', 'Head', 'cranio'],
  ['1.7', 'FACE', 'Head', 'cranio'],
  ['1.8', 'CRANIO ANGIO', 'Head', 'cranio'],
  ['1.9', 'CRANIO PERFUSAO', 'Head', 'cranio'],
  ['1.10', 'OUVIDO', 'Head', 'cranio'],
  ['1.11', 'PEDIATRICO CRANIO', 'PED Head', 'cranio'],
  ['2.1', 'COLUNA CERVICAL', 'Medium Body', 'cervical'],
  ['2.2', 'TORAX ROTINA', 'Large Body', 'torax'],
  ['2.3', 'TORAX TRAUMA', 'Large Body', 'torax'],
  ['2.4', 'COLUNA TORACICA', 'Medium Body', 'txAbdPlv'],
  ['2.5', 'ANGIO TEP', 'Large Body', 'torax'],
  ['2.6', 'ANGIO AORTA TOTAL', 'Large Body', 'txAbdPlv'],
  ['2.7', 'PESCOCO', 'Head', 'cervical'],
  ['2.8', 'TORAX ALTA RESOLUCAO', 'Large Body', 'torax'],
  ['2.9', 'TORAX ANGIO', 'Large Body', 'torax'],
  ['2.10', 'ANGIOGRAFIA CORONARIA', 'Large Body', 'torax'],
  ['2.11', 'SCORE DE CALCIO', 'Large Body', 'torax'],
  ['2.12', 'PEDIATRICO TORAX', 'PED Body', 'torax'],
  ['3.1', 'ABD PELVE ROTINA', 'Large Body', 'abdplv'],
  ['3.2', 'ABD PELVE TRIFASICO', 'Large Body', 'abdplv'],
  ['3.3', 'COLUNA LOMBAR', 'Medium Body', 'abdplv'],
  ['3.4', 'PELVE/BACIA/QUADRIL', 'Large Body', 'pelveBacia'],
  ['3.5', 'TX ABD PELVE', 'Large Body', 'txAbdPlv'],
  ['3.6', 'ABDOME ROTINA', 'Large Body', 'abdplv'],
  ['3.7', 'ABDOME MULTIFASICO', 'Large Body', 'abdplv'],
  ['3.8', 'PELVE', 'Large Body', 'pelveBacia'],
  ['3.9', 'UROGRAFIA', 'Large Body', 'abdplv'],
  ['3.10', 'ENTEROGRAFIA', 'Large Body', 'abdplv'],
  ['3.11', 'COLONOGRAFIA', 'Large Body', 'abdplv'],
  ['3.12', 'PEDIATRICO ABDOME', 'PED Body', 'abdplv'],
  ['3.13', 'BIOPSIA GUIADA', 'Medium Body', 'txAbdPlv'],
  ['3.14', 'CORPO INTEIRO', 'Large Body', 'txAbdPlv'],
  ['3.15', 'DENSIDADE OSSEA', 'Medium Body', 'abdplv'],
  ['4.1', 'JOELHOS', 'Small Body', 'joelhos'],
  ['4.2', 'TAGT', 'Small Body', 'joelhos'],
  ['4.3', 'COXA', 'Small Body', 'coxa'],
  ['4.4', 'PERNAS', 'Small Body', 'perna'],
  ['4.5', 'MMII', 'Small Body', 'mmii'],
  ['4.6', 'EXTREMIDADES INF', 'Small Body', 'mmii'],
  ['5.1', 'TORNOZELO', 'Small Body', 'tornozeloPe'],
  ['5.2', 'PE', 'Small Body', 'tornozeloPe'],
  ['6.1', 'OMBROS', 'Small Body', 'ombros'],
  ['6.2', 'BRACO', 'Small Body', 'braco'],
  ['6.3', 'COTOVELOS', 'Small Body', 'antebraco'],
  ['6.4', 'ANTEBRACO', 'Small Body', 'antebraco'],
  ['6.5', 'PUNHOS', 'Small Body', 'punho'],
  ['6.6', 'MAOS', 'Small Body', 'mao'],
  ['6.7', 'EXTREMIDADES SUP', 'Small Body', 'braco']
]

const MODELO = { images: '1-29', scanType: 'Helical Full', start: 'I400.00', end: 'I200.00', noImg: '29', thick: '1.25', interval: '1.25', tilt: '0', kv: '120', ma: '450', time: '0.6', ctdivol: '73.33', dlp: '1164.33', doseEff: '89.31' }

const regiaoDoNumero = (numero) => REGIOES_PROTOCOLO.find(r => String(r.numero) === String(numero).split('.')[0])?.area

function padraoGama() {
  return TABELA.map(([numero, nome, sfov, topograma]) => ({
    ...MODELO, name: `${numero} ${nome}`, numero, regiao: regiaoDoNumero(numero), topograma, sfov
  }))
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
    estado.gama = ok ? salvo.gama : padraoGama()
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
