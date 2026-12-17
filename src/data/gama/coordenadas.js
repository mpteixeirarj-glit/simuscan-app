// Coordenadas da mesa no scout e no exame (regra do dono, 17/12/2026; resumo no CLAUDE.md, "Regra permanente: scout").
//
// - Posição em mm em relação ao PONTO ZERO: S = superior (para a cabeça, positivo), I = inferior (para os pés, negativo).
// - O ponto zero é onde o scout começa a ser adquirido: o Start do scout é sempre 0.0.
// - Sentido do scout: crânio (região 1.x) sobe, de baixo para cima (Start S0.00 → End S<tamanho>); as outras regiões
//   descem, de cima para baixo (Start S0.00 → End I<tamanho>). Se o Start/End do scout for mudado ou invertido, vale o
//   que estiver lá: End acima do Start = sobe; abaixo = desce. A imagem aparece no mesmo sentido.
// - Na imagem do topograma o topo é sempre o lado superior (cabeça): o ponto mais alto do scout fica no topo da imagem
//   e o mais baixo, na base, qualquer que seja o sentido da aquisição.
import { lerLocal, formatarLocal } from '@/data/gama/posicionamento.js'

export const SOBE = 'sobe'
export const DESCE = 'desce'

/** Sentido de uma faixa Start → End: 'sobe' se o End fica acima do Start; senão 'desce'. */
export const sentidoDaFaixa = (start, end) => (lerLocal(end) > lerLocal(start) ? SOBE : DESCE)

/** Faixa de um scout (linha com startLoc/endLoc ou {start, end}): { topo, base, sentido } em mm. */
export function faixaDoScout(linha) {
  if (!linha) return null
  const ini = lerLocal(linha.startLoc ?? linha.start)
  const fim = lerLocal(linha.endLoc ?? linha.end)
  return { topo: Math.max(ini, fim), base: Math.min(ini, fim), sentido: fim > ini ? SOBE : DESCE }
}

/** Fração vertical da imagem (0 = topo, 1 = base) de uma posição da mesa (mm), dentro da faixa do scout. */
export const yDaPosicao = (mm, faixa) => (faixa && faixa.topo !== faixa.base ? (faixa.topo - mm) / (faixa.topo - faixa.base) : null)
/** Posição da mesa (mm) de uma fração vertical da imagem. */
export const posicaoDoY = (y, faixa) => faixa.topo - (faixa.topo - faixa.base) * y

/** Scout padrão de um protocolo: Start S0.00 e End no sentido e no tamanho do protocolo. */
export const scoutPadrao = (mm, sentido) => ({ startLoc: formatarLocal(0), endLoc: formatarLocal(sentido === SOBE ? mm : -mm) })
/** Topo (mm) do scout padrão de um protocolo: no crânio (sobe) é o End; nas outras regiões (desce), o Start (0). */
export const topoDoScout = (mm, sentido) => (sentido === SOBE ? mm : 0)

/**
 * Leva o Start/End do protocolo para o scout feito no exame. As posições do protocolo valem para o scout do protocolo;
 * se no exame o scout ficou maior, menor ou invertido, a mesma anatomia (contada a partir do topo da imagem) muda de
 * posição. Só vale naquele exame: o protocolo não muda.
 */
export function levarAoScout(pos, topoProtocolo, topoExame) {
  return formatarLocal(lerLocal(pos) + (topoExame - topoProtocolo))
}
