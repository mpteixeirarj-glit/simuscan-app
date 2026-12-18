// Coordenadas da mesa no scout e no exame (regra do dono, 17/12/2026; resumo no CLAUDE.md, "Regra permanente: scout").
//
// - PONTO ZERO = ponto de referência anatômico da região (linha OM no crânio, fúrcula esternal no tórax, crista ilíaca
//   na pelve…), onde o técnico alinha o laser e zera a mesa. Tabela em calibracaoTopogramas.js.
// - S = superior ao zero (sempre para a cabeça), I = inferior ao zero (sempre para os pés).
// - O scout começa um pouco ANTES do zero (60 mm) e termina no tamanho do protocolo DEPOIS do zero:
//   crânio sobe, I60.00 → S300.00 (pega a ponta do queixo e parte do pescoço); punho e mão também sobem, do
//   antebraço até os dedos (I60.00 → S350.00); as outras regiões descem,
//   ex.: tórax S60.00 → I500.00. O que estiver no protocolo manda: End acima do Start = sobe; abaixo = desce.
// - Na imagem do topograma o topo é sempre o lado da cabeça; a posição de cada mm vem da calibração da imagem.
import { lerLocal, formatarLocal } from '@/data/gama/posicionamento.js'

export const SOBE = 'sobe'
export const DESCE = 'desce'
// Quanto o scout começa antes do ponto zero (dono: 60 mm; joelho 100 e tornozelo 120, MARGEM_POR_PROTOCOLO).
export const MARGEM_SCOUT = 60
const MESA_MAX = 1500

/** Sentido de uma faixa Start → End: 'sobe' se o End fica acima do Start; senão 'desce'. */
export const sentidoDaFaixa = (start, end) => (lerLocal(end) > lerLocal(start) ? SOBE : DESCE)

/** Faixa de um scout (linha com startLoc/endLoc ou {start, end}): { inicio, fim, topo, base, sentido } em mm. */
export function faixaDoScout(linha) {
  if (!linha) return null
  const inicio = lerLocal(linha.startLoc ?? linha.start)
  const fim = lerLocal(linha.endLoc ?? linha.end)
  return { inicio, fim, topo: Math.max(inicio, fim), base: Math.min(inicio, fim), sentido: fim > inicio ? SOBE : DESCE }
}

/** Altura na imagem (0 = topo, 1 = base) de uma posição da mesa (mm), pela calibração { zero, alturaMm }. */
export const yDaPosicao = (mm, calib) => (calib ? calib.zero - mm / calib.alturaMm : null)
/** Posição da mesa (mm) de uma altura da imagem. */
export const posicaoDoY = (y, calib) => (calib.zero - y) * calib.alturaMm

/** Scout padrão: começa a margem (60 mm) antes do zero e termina no tamanho do protocolo depois dele (mesa de até 1500 mm). */
export function scoutPadrao(mm, sentido, margem = MARGEM_SCOUT) {
  const fim = Math.min(mm, MESA_MAX - margem)
  return sentido === SOBE
    ? { startLoc: formatarLocal(-margem), endLoc: formatarLocal(fim) }
    : { startLoc: formatarLocal(margem), endLoc: formatarLocal(-fim) }
}
