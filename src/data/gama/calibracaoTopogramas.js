// Calibração das imagens de topograma (regra do dono, 17/12/2026; resumo no CLAUDE.md, "Regra permanente: scout").
//
// No equipamento, o técnico alinha o laser no ponto de referência anatômico e aperta o botão de zerar: esse é o
// PONTO ZERO. Toda posição da mesa é contada a partir dele: S = superior (para a cabeça), I = inferior (para os pés).
//
// Cada imagem guarda:
//   alturaMm — quantos mm do corpo a altura inteira da imagem mostra (estimado pela anatomia da imagem);
//   marcos   — altura de cada ponto de referência na imagem (0 = topo, 1 = base; pode passar de 0–1 se o ponto
//              ficar fora da imagem). O topo da imagem é sempre o lado da cabeça.
// Valores medidos nas imagens de imagens/ em 17/12/2026. Imagens ainda não enviadas (crCerv, crCervTx, politrauma,
// txAbdPlvMmii, face) têm valores provisórios: conferir quando chegarem.

// Pontos de referência (ponto zero) por região — lista confirmada pelo dono em 17/12/2026.
export const REFERENCIAS = {
  om:          'Linha orbitomeatal (OM)',
  meato:       'Meato acústico externo (linha OM)',
  furcula:     'Fúrcula esternal',
  xifoide:     'Apêndice xifoide',
  crista:      'Crista ilíaca',
  vertice:     'Vértice do crânio',
  patela:      'Ápice da patela',
  maleolos:    'Maléolos',
  acromio:     'Acrômio',
  epicondilos: 'Epicôndilos',
  estiloide:   'Processo estiloide do rádio'
}

export const CALIBRACAO = {
  cranio:       { alturaMm: 240,  marcos: { om: 0.52, meato: 0.52 } },
  face:         { alturaMm: 240,  marcos: { om: 0.52, meato: 0.52 } },                                   // provisório
  crCerv:       { alturaMm: 500,  marcos: { om: 0.25, meato: 0.25 } },                                   // provisório
  crCervTx:     { alturaMm: 1000, marcos: { om: 0.125, meato: 0.125, furcula: 0.355 } },                 // provisório
  cervical:     { alturaMm: 320,  marcos: { meato: 0.13, om: 0.13 } },
  ombros:       { alturaMm: 270,  marcos: { acromio: 0.16, furcula: 0.2 } },
  torax:        { alturaMm: 460,  marcos: { furcula: 0.06, acromio: 0.04 } },
  txAbdPlv:     { alturaMm: 750,  marcos: { furcula: 0.07, acromio: 0.05, xifoide: 0.32, crista: 0.62, vertice: -0.26 } },
  politrauma:   { alturaMm: 1000, marcos: { om: 0.06, furcula: 0.25, vertice: -0.05 } },                 // provisório
  txAbdPlvMmii: { alturaMm: 1500, marcos: { vertice: 0.01, furcula: 0.17, crista: 0.45 } },              // provisório
  abdplv:       { alturaMm: 500,  marcos: { xifoide: 0.1, crista: 0.5 } },
  pelveBacia:   { alturaMm: 350,  marcos: { crista: 0.16 } },
  coxa:         { alturaMm: 600,  marcos: { crista: -0.03 } },
  joelhos:      { alturaMm: 380,  marcos: { patela: 0.5 } },
  perna:        { alturaMm: 500,  marcos: { patela: 0.14, maleolos: 0.93 } },
  mmii:         { alturaMm: 1450, marcos: { furcula: 0.03, xifoide: 0.17, crista: 0.34, patela: 0.65, maleolos: 0.93 } },
  tornozeloPe:  { alturaMm: 300,  marcos: { maleolos: 0.36 } },
  mao:          { alturaMm: 230,  marcos: { estiloide: 0.85 } },
  punho:        { alturaMm: 130,  marcos: { estiloide: 0.6 } },
  antebraco:    { alturaMm: 360,  marcos: { epicondilos: 0.13, estiloide: 0.82 } },
  braco:        { alturaMm: 440,  marcos: { acromio: 0.07, epicondilos: 0.8 } }
}

// Ponto de referência de cada região de topograma (região do protocolo, em protocolos.js).
export const REFERENCIA_DA_REGIAO = {
  cranio: 'om', face: 'om', crCerv: 'om', crCervTx: 'om',
  cervical: 'meato',
  torax: 'furcula', txAbdPlv: 'furcula', politrauma: 'furcula',
  txAbdPlvMmii: 'vertice',
  abdplv: 'xifoide',
  pelveBacia: 'crista', coxa: 'crista', mmii: 'crista',
  joelhos: 'patela', perna: 'patela',
  tornozeloPe: 'maleolos',
  ombros: 'acromio', braco: 'acromio',
  antebraco: 'epicondilos',
  punho: 'estiloide', mao: 'estiloide'
}

/**
 * Calibração de uma imagem para um ponto de referência: { alturaMm, zero } (zero = altura do ponto na imagem).
 * Ponto que a imagem não registra: zero no topo da imagem.
 */
export function calibracaoDe(regiaoImagem, referencia) {
  const c = CALIBRACAO[regiaoImagem]
  if (!c) return null
  const zero = c.marcos[referencia]
  return { alturaMm: c.alturaMm, zero: zero ?? 0, referencia }
}
