// Vídeos de exame (cortes axiais em sequência), hospedados no GitHub Pages do repositório simuscan-assets,
// pasta videos/. Os nomes abaixo são o PADRÃO (lista e regras no videos/README.md de lá).
// Arquivo que não existir lá: a tela mostra "Vídeo em produção".
import { acharProtocolo } from '@/data/gama/protocolos.js'

export const VIDEOS_URL = 'https://mpteixeirarj-glit.github.io/simuscan-assets/videos/'

// direcao: sentido dos cortes no vídeo. 'sup-inf' = começa em cima (cabeça) e desce; 'inf-sup' = sobe.
// fase: contraste; janela: janela de visualização.
export const VIDEOS = {
  cranioSemContraste:   { arquivo: 'cranio-sem-contraste.mp4',       nome: 'Crânio sem contraste',             fase: 'Sem contraste',  janela: 'Cérebro',     direcao: 'inf-sup' },
  angioCranioArterial: { arquivo: 'angio-cranio-arterial.mp4',      nome: 'Angio de crânio, fase arterial',   fase: 'Arterial',       janela: 'Angio',       direcao: 'inf-sup' },
  angioCranioVenosa:   { arquivo: 'angio-cranio-venosa.mp4',        nome: 'Angio de crânio, fase venosa',     fase: 'Venosa',         janela: 'Angio',       direcao: 'inf-sup' },
  spn:                 { arquivo: 'spn.mp4',                        nome: 'Seios da face (SPN)',              fase: 'Sem contraste',  janela: 'Óssea',       direcao: 'inf-sup' },
  coronaria:           { arquivo: 'coronaria.mp4',                  nome: 'Angio de coronárias',              fase: 'Arterial',       janela: 'Angio',       direcao: 'sup-inf' },
  mediastinoTx:        { arquivo: 'mediastino-tx.mp4',              nome: 'Tórax, mediastino',                fase: 'Sem contraste',  janela: 'Mediastino',  direcao: 'sup-inf' },
  pulmaoTx:            { arquivo: 'pulmao-tx.mp4',                  nome: 'Tórax, pulmão',                    fase: 'Sem contraste',  janela: 'Pulmão',      direcao: 'sup-inf' },
  mediastinoTxAbdPlv:  { arquivo: 'mediastino-tx.abd.plv.mp4',      nome: 'Tórax, abdome e pelve',            fase: 'Sem contraste',  janela: 'Partes moles', direcao: 'sup-inf' },
  pulmaoTxAbdPlv:      { arquivo: 'pulmao-tx.abd.plv.mp4',          nome: 'Tórax, abdome e pelve: pulmão',    fase: 'Sem contraste',  janela: 'Pulmão',      direcao: 'sup-inf' },
  abdplvSemContraste:  { arquivo: 'abdplv-sem-contraste.mp4',       nome: 'Abdome e pelve sem contraste',     fase: 'Sem contraste',  janela: 'Partes moles', direcao: 'sup-inf' },
  abdplvPortal:        { arquivo: 'abdplv-nefrografica.portal.mp4', nome: 'Abdome e pelve, fase portal (nefrográfica)', fase: 'Portal / nefrográfica', janela: 'Partes moles', direcao: 'sup-inf' },
  abdplvTardia:        { arquivo: 'abdplv-tardia.mp4',              nome: 'Abdome e pelve, fase tardia (excretora)',   fase: 'Tardia / excretora',    janela: 'Partes moles', direcao: 'sup-inf' },
  entero:              { arquivo: 'entero.mp4',                     nome: 'Enterografia',                     fase: 'Enterográfica',  janela: 'Partes moles', direcao: 'sup-inf' }
}

// Séries de vídeo de cada protocolo COBERTO (número da lista única de protocolos.js), na ordem do exame.
// Protocolos fora desta lista ainda não têm vídeo (plano de aquisição no ORIENTACOES-SIMUSCAN.md, seção 6).
export const VIDEOS_POR_PROTOCOLO = {
  '1.1': ['cranioSemContraste'],                                   // CRANIO ROTINA
  '1.2': ['spn'],                                                 // SEIOS DA FACE
  '1.7': ['spn'],                                                 // FACE
  '1.8': ['angioCranioArterial', 'angioCranioVenosa'],            // CRANIO ANGIO
  '2.2': ['mediastinoTx', 'pulmaoTx'],                            // TORAX ROTINA
  '2.10': ['coronaria'],                                          // ANGIOGRAFIA CORONARIA
  '3.1': ['abdplvSemContraste', 'abdplvPortal'],                  // ABD PELVE ROTINA
  '3.5': ['mediastinoTxAbdPlv', 'pulmaoTxAbdPlv'],                // TX ABD PELVE
  '3.6': ['abdplvSemContraste', 'abdplvPortal'],                  // ABDOME ROTINA
  '3.9': ['abdplvSemContraste', 'abdplvPortal', 'abdplvTardia'],  // UROGRAFIA (tardia = excretora)
  '3.10': ['entero']                                              // ENTEROGRAFIA
}

export const urlDoVideo = (chave) => (VIDEOS[chave] ? VIDEOS_URL + VIDEOS[chave].arquivo : '')

/** Séries de vídeo do protocolo ("2.2 TORAX ROTINA"), cada uma com a URL; [] se ainda não houver vídeo. */
export function videosDoProtocolo(nome) {
  const numero = acharProtocolo(nome)?.numero
  return (VIDEOS_POR_PROTOCOLO[numero] || []).map(chave => ({ chave, ...VIDEOS[chave], url: urlDoVideo(chave) }))
}
