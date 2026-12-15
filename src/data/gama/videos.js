// Vídeos de exame (cortes axiais em sequência), hospedados no GitHub Pages do repositório simuscan-assets,
// pasta videos/. Os nomes abaixo são o PADRÃO (lista e regras no videos/README.md de lá).
// Arquivo que não existir lá: a tela mostra "Vídeo em produção".
import { acharProtocolo } from '@/data/gama/protocolos.js'

export const VIDEOS_URL = 'https://mpteixeirarj-glit.github.io/simuscan-assets/videos/'

// duracao: segundos do vídeo (medido no arquivo; a tela confirma lendo o próprio vídeo).
// direcao: sentido dos cortes no vídeo. 'sup-inf' = começa em cima (cabeça) e desce; 'inf-sup' = sobe.
// fase: contraste; janela: janela de visualização.
export const VIDEOS = {
  cranioSemContraste:   { arquivo: 'cranio-sem-contraste.mp4', duracao: 2.4,       nome: 'Crânio sem contraste',             fase: 'Sem contraste',  janela: 'Cérebro',     direcao: 'inf-sup' },
  angioCranioArterial: { arquivo: 'angio-cranio-arterial.mp4', duracao: 2.4,      nome: 'Angio de crânio, fase arterial',   fase: 'Arterial',       janela: 'Angio',       direcao: 'inf-sup' },
  angioCranioVenosa:   { arquivo: 'angio-cranio-venosa.mp4', duracao: 2.4,        nome: 'Angio de crânio, fase venosa',     fase: 'Venosa',         janela: 'Angio',       direcao: 'inf-sup' },
  spn:                 { arquivo: 'spn.mp4', duracao: 11.75,                        nome: 'Seios da face (SPN)',              fase: 'Sem contraste',  janela: 'Óssea',       direcao: 'inf-sup' },
  coronaria:           { arquivo: 'coronaria.mp4', duracao: 2.4,                  nome: 'Angio de coronárias',              fase: 'Arterial',       janela: 'Angio',       direcao: 'sup-inf' },
  mediastinoTx:        { arquivo: 'mediastino-tx.mp4', duracao: 2.25,              nome: 'Tórax, mediastino',                fase: 'Sem contraste',  janela: 'Mediastino',  direcao: 'sup-inf' },
  pulmaoTx:            { arquivo: 'pulmao-tx.mp4', duracao: 2.25,                  nome: 'Tórax, pulmão',                    fase: 'Sem contraste',  janela: 'Pulmão',      direcao: 'sup-inf' },
  mediastinoTxAbdPlv:  { arquivo: 'mediastino-tx.abd.plv.mp4', duracao: 4.8,      nome: 'Tórax, abdome e pelve',            fase: 'Sem contraste',  janela: 'Partes moles', direcao: 'sup-inf' },
  pulmaoTxAbdPlv:      { arquivo: 'pulmao-tx.abd.plv.mp4', duracao: 2.4,          nome: 'Tórax, abdome e pelve: pulmão',    fase: 'Sem contraste',  janela: 'Pulmão',      direcao: 'sup-inf' },
  abdplvSemContraste:  { arquivo: 'abdplv-sem-contraste.mp4', duracao: 3.75,       nome: 'Abdome e pelve sem contraste',     fase: 'Sem contraste',  janela: 'Partes moles', direcao: 'sup-inf' },
  abdplvPortal:        { arquivo: 'abdplv-nefrografica.portal.mp4', duracao: 3.75, nome: 'Abdome e pelve, fase portal (nefrográfica)', fase: 'Portal / nefrográfica', janela: 'Partes moles', direcao: 'sup-inf' },
  abdplvTardia:        { arquivo: 'abdplv-tardia.mp4', duracao: 3.75,              nome: 'Abdome e pelve, fase tardia (excretora)',   fase: 'Tardia / excretora',    janela: 'Partes moles', direcao: 'sup-inf' },
  entero:              { arquivo: 'entero.mp4', duracao: 6.25,                     nome: 'Enterografia',                     fase: 'Enterográfica',  janela: 'Partes moles', direcao: 'sup-inf' }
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

// Dados brutos (aquisição): vídeo curto, com poucos cortes, que roda durante o raio X da aquisição do exame.
// Um por tipo de exame; o arquivo que ainda não estiver no simuscan-assets aparece como "Vídeo em produção".
export const RAWDATA = {
  cranio:      'rawdata.cranio.mp4',
  angioCranio: 'rawdata.angio-cranio.mp4',
  spn:         'rawdata.spn.mp4',
  torax:       'rawdata.torax.mp4',
  coronaria:   'rawdata.coronaria.mp4',
  txAbdPlv:    'rawdata.tx-abd-plv.mp4',
  abdplv:      'rawdata.abdplv.mp4',
  entero:      'rawdata.entero.mp4'
}
export const RAWDATA_POR_PROTOCOLO = {
  '1.1': 'cranio', '1.2': 'spn', '1.7': 'spn', '1.8': 'angioCranio', '2.2': 'torax', '2.10': 'coronaria',
  '3.1': 'abdplv', '3.5': 'txAbdPlv', '3.6': 'abdplv', '3.9': 'abdplv', '3.10': 'entero'
}
/** Vídeo de dados brutos do protocolo: { chave, arquivo, url } ou null. */
export function rawdataDoProtocolo(nome) {
  const chave = RAWDATA_POR_PROTOCOLO[acharProtocolo(nome)?.numero]
  return chave ? { chave, arquivo: RAWDATA[chave], url: VIDEOS_URL + RAWDATA[chave] } : null
}

/** Séries de vídeo do protocolo agrupadas por fase de contraste: [{ fase, videos: [...] }]. */
export function fasesDoProtocolo(nome) {
  const fases = []
  for (const v of videosDoProtocolo(nome)) {
    let f = fases.find(x => x.fase === v.fase)
    if (!f) fases.push(f = { fase: v.fase, videos: [] })
    f.videos.push(v)
  }
  return fases
}
// Reconstruções que o protocolo oferece: até 3 por fase (as janelas de cada fase), cada uma com a sua fase.
export const MAX_RECONS = 3
export function reconsDoProtocolo(nome) {
  return fasesDoProtocolo(nome).flatMap(f => f.videos.slice(0, MAX_RECONS))
}

// Exames com várias fases: a fase sem contraste é um Start; as fases com contraste vêm juntas no Start seguinte.
// Prep Group de cada fase = tempo do Start Scan (início da injeção) até o raio X daquela fase. Tempos mais comuns
// (dono): arterial 30 s, portal/venosa 70 s, tardia 300 s. Sem contraste: automático = áudio da voz + delay mínimo.
export const FASE_SEM_CONTRASTE = 'Sem contraste'
export function prepPadraoDaFase(fase) {
  const f = String(fase || '')
  if (/arterial/i.test(f)) return 30
  if (/portal|venosa|nefrogr/i.test(f)) return 70
  if (/tardia|excretora/i.test(f)) return 300
  return null
}
/** Grupos de fases (índices) que rodam num mesmo Start: [[sem contraste], [fases com contraste]]. */
export function gruposDeFases(fases) {
  const sem = fases.map((f, i) => (f.fase === FASE_SEM_CONTRASTE ? i : -1)).filter(i => i >= 0)
  const com = fases.map((f, i) => (f.fase !== FASE_SEM_CONTRASTE ? i : -1)).filter(i => i >= 0)
  return [...sem.map(i => [i]), ...(com.length ? [com] : [])]
}

// Sem vídeo: tempo estimado de um helicoidal com cobertura de 40 mm, pitch 0,984 e rotação de 0,6 s ≈ 65,6 mm/s.
export const VELOCIDADE_ESTIMADA = 40 * 0.984 / 0.6
export const tempoEstimado = (mm) => Math.max(2, (Number(mm) || 0) / VELOCIDADE_ESTIMADA)

// Lê o vídeo publicado (com cache): { ok, duracao }. ok = false se o arquivo não carregou.
const cacheInfo = {}
export function infoVideo(url) {
  if (!url) return Promise.resolve({ ok: false, duracao: 0 })
  if (!cacheInfo[url]) {
    cacheInfo[url] = new Promise((resolve) => {
      if (typeof document === 'undefined') { resolve({ ok: false, duracao: 0 }); return }
      const el = document.createElement('video')
      const fim = (r) => { clearTimeout(limite); el.removeAttribute('src'); el.load(); resolve(r) }
      const limite = setTimeout(() => fim({ ok: false, duracao: 0 }), 6000)
      el.preload = 'metadata'
      el.muted = true
      el.onloadedmetadata = () => fim(Number.isFinite(el.duration) && el.duration > 0 ? { ok: true, duracao: el.duration } : { ok: false, duracao: 0 })
      el.onerror = () => fim({ ok: false, duracao: 0 })
      el.src = url
    })
  }
  return cacheInfo[url]
}

// Duração real do vídeo do catálogo; se não carregar, usa a `duracao` do catálogo.
export async function duracaoVideo(chave) {
  const v = VIDEOS[chave]
  if (!v) return 0
  const info = await infoVideo(urlDoVideo(chave))
  return info.ok ? info.duracao : v.duracao
}
