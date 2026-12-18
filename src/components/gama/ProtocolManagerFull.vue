<template>
  <div class="pm-wrapper" :class="{ 'modo-exame': !!exame }">

    <!-- ═══════════════════════════════════════════════════════════ LIST VIEW -->
    <div v-show="!showEditor" class="pm-list-view">
      <div class="protocol-manager-container">
        <!-- SIDE PANEL -->
        <div class="side-panel">
          <div class="protocol-tabs-manager">
            <button
              v-for="t in ['gama','user','service']"
              :key="t"
              :data-area="t"
              :class="{ active: currentTab === t }"
              :title="DICA_ABA[t]"
              @click="switchTab(t)"
            >{{ t.charAt(0).toUpperCase() + t.slice(1) }}</button>
          </div>
          <div class="protocol-list-container-manager">
            <ul id="protocol-list-manager">
              <li
                v-for="(p, i) in currentProtocols"
                :key="i"
                :class="{ selected: selectedIndex === i }"
                @click="selectProtocol(i)"
              >{{ p.name }}<span v-if="p.editado" class="marca-editado" title="Protocolo alterado por você"> · editado</span></li>
            </ul>
          </div>
        </div>

        <!-- MAIN PANEL -->
        <div class="main-panel-manager">
          <h3>Detalhes do Protocolo</h3>
          <div id="protocol-details-view">
            <template v-if="!selectedProtocol">
              <p>Selecione um protocolo na lista para ver os detalhes.</p>
            </template>
            <div v-else-if="currentTab === 'service'" class="service-desc-view">
              <h4>{{ selectedProtocol.name }}</h4>
              <strong>Descrição:</strong>
              <p v-for="(t, i) in selectedProtocol.description" :key="i">{{ t }}</p>
            </div>
            <template v-else>
              <p><strong>Images:</strong> <span>{{ selectedProtocol.images }}</span></p>
              <p><strong>Scan Type:</strong> <span>{{ selectedProtocol.scanType }}</span></p>
              <p><strong>Start:</strong> <span>{{ selectedProtocol.start }}</span></p>
              <p><strong>End:</strong> <span>{{ selectedProtocol.end }}</span></p>
              <p><strong>No. Img:</strong> <span>{{ selectedProtocol.noImg }}</span></p>
              <p><strong>Thick:</strong> <span>{{ selectedProtocol.thick }}</span></p>
              <p><strong>Interval:</strong> <span>{{ selectedProtocol.interval }}</span></p>
              <p><strong>Tilt:</strong> <span>{{ selectedProtocol.tilt }}</span></p>
              <p><strong>SFOV:</strong> <span>{{ selectedProtocol.sfov }}</span></p>
              <p><strong>kV:</strong> <span>{{ selectedProtocol.kv }}</span></p>
              <p><strong>mA:</strong> <span>{{ selectedProtocol.ma }}</span></p>
              <p><strong>Time(s):</strong> <span>{{ selectedProtocol.time }}</span></p>
              <p v-if="currentTab === 'gama'" title="Scout (topograma): começa 60 mm antes do ponto zero e vai até o tamanho do protocolo depois dele; crânio sobe, as outras regiões descem."><strong>Scout:</strong> <span>{{ textoScout(selectedProtocol) }}</span></p>
              <p v-if="currentTab === 'gama'"><strong>Ponto zero:</strong> <span>{{ scoutDoProtocolo(selectedProtocol.name).nomeReferencia || '—' }}</span></p>
              <p v-if="currentTab === 'gama'"><strong>Comando de voz:</strong> <span>{{ textoVoz(scoutDoProtocolo(selectedProtocol.name).voz) }}</span></p>
            </template>
          </div>
        </div>
      </div>

      <div class="mgmt-buttons">
        <p class="nota-salvar">
          <template v-if="protocolos.alterado">As alterações nos protocolos estão salvas e valem nos exames simulados até você sair do SimuScan.</template>
          <template v-else>Lista padrão do SimuScan. As alterações que você salvar aqui valem nos exames simulados até você sair do SimuScan.</template>
        </p>
        <button
          class="btn-restaurar"
          :disabled="!protocolos.alterado"
          :title="protocolos.alterado ? 'Volta todos os protocolos ao padrão do SimuScan (função só do simulador)' : 'Nenhuma alteração para desfazer'"
          @click="pedirRestauracao"
        >Restaurar padrão SimuScan</button>
        <button title="Cria um protocolo novo. Na aba Gama, ele entra na região do protocolo selecionado, com o próximo número." @click="createNewProtocol">Novo</button>
        <button
          :disabled="!selectedProtocol || currentTab === 'service'"
          :title="currentTab === 'service' ? 'Protocolos de serviço não podem ser editados' : (selectedProtocol ? 'Editar o protocolo selecionado' : 'Selecione um protocolo na lista')"
          @click="openEditor(selectedProtocol)"
        >Editar</button>
        <button
          class="btn-delete"
          :disabled="!selectedProtocol || currentTab === 'service'"
          :title="currentTab === 'service' ? 'Protocolos de serviço não podem ser excluídos' : (selectedProtocol ? 'Exclui o protocolo selecionado (pede confirmação). Restaurar padrão SimuScan traz de volta.' : 'Selecione um protocolo na lista')"
          @click="deleteSelected"
        >Excluir</button>
        <button class="cancel" title="Fecha o Protocol Manager e volta ao console Gama." @click="router.push({ name: 'gama' })">Fechar</button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ EDITOR VIEW -->
    <div v-show="showEditor" class="protocol-editor-container">
      <div class="gm-linha-superior">
        <!-- Positioning: o mesmo painel do Scout e da aquisição -->
        <PainelPosicionamento
          :cabecalho="cabecalhoEditor"
          v-model:dir="dir"
          v-model:pos-idx="posIdx"
          v-model:anat-ref="anatRef"
          v-model:toggles="toggles"
        >
          <template #rodape>
            <span class="rodape-rotulo">Protocol</span>
            <span class="rodape-valor">{{ editorProtocol?.name }}</span>
          </template>
        </PainelPosicionamento>

        <!-- Center controls -->
        <section class="gm-caixa center-controls-wrapper">
          <h3 class="gm-caixa-titulo">Series Setup</h3>
          <div class="function-buttons-area">
            <button
              v-for="fb in functionButtons"
              :key="fb.key"
              class="toggle-button"
              :class="{ active: fb.active }"
              :title="fb.dica"
              @click="fb.active = !fb.active"
            >{{ fb.label }}</button>
          </div>
          <div class="printer-setup-area">
            <span>Impressora:</span><strong>{{ currentPrinter }}</strong>
          </div>
          <!-- No exame, o topograma ocupa o lugar do Dose Information: a dose fica resumida aqui. -->
          <div v-if="exame && mostrarLocalizador" class="dose-compacta" aria-label="Dose Information">
            <span>CTDIvol <strong>{{ editorProtocol?.ctdivol || '73.33' }}</strong> mGy</span>
            <span>DLP <strong>{{ editorProtocol?.dlp || '1164.33' }}</strong> mGy·cm</span>
          </div>
          <button class="smart-prep-button" :class="{ ativo: smartPrepCfg.on }" :aria-pressed="smartPrepCfg.on" title="Bolus Tracking (acompanhamento do bolus de contraste): faz cortes de monitoramento numa altura e dispara o exame quando o contraste chega ao vaso." @click="abrirBolus">
            Bolus Tracking <span class="estado-bolus">{{ smartPrepCfg.on ? 'On' : 'Off' }}</span>
          </button>
        </section>

        <!-- Exame: os topogramas adquiridos, com a marcação do exame (mesma do AP e do Perfil) -->
        <PainelTopograma
          v-if="exame && mostrarLocalizador"
          :topograma="topogramaExame"
          :imagens="imagensScout"
          :progresso="exame.scout?.progresso || []"
          :faixas="exame.scout?.series || []"
          v-model:vista="vistaTopo"
          :marcacao="imagensScout.length ? marcacao : null"
          :rotulos="rotulosMarcacao"
          :linha="mostrarLinhaBolus ? linhaBolus : null"
          :rotulo-linha="`Monitor ${smartPrepCfg.monitorLocation}`"
          @update:marcacao="moverMarcacao"
          @update:linha="moverLinhaBolus"
          @calibracao="aoCalibrar"
        >
          <template #vazio>Nenhum topograma adquirido. Use Cancel para voltar à aquisição e fazer o scout.</template>
        </PainelTopograma>

        <!-- Dose info -->
        <section v-else class="gm-caixa dose-info-area">
          <h3 class="gm-caixa-titulo">Dose Information</h3>
          <div class="dose-item"><span>CTDIvol (mGy):</span> <strong>{{ editorProtocol?.ctdivol || '73.33' }}</strong></div>
          <div class="dose-item"><span>DLP (mGy·cm):</span> <strong>{{ editorProtocol?.dlp || '1164.33' }}</strong></div>
          <div class="dose-item"><span>Dose Eff. %:</span> <strong>{{ editorProtocol?.doseEff || '89.31' }}</strong></div>
          <p>SimuScan 64 Canais - 128 Virtuais</p>
          <small>Accumulated: <span>{{ editorProtocol?.dlp || '1164.33' }}</span></small>
        </section>
      </div>

      <!-- Technical table -->
      <div class="technical-table-area">
        <table>
          <thead>
            <tr>
              <th>
                <div class="split-button-container">
                  Images
                  <button
                    :disabled="seriesData.length < 2"
                    title="Split (separar): numera as imagens das séries seguintes a partir do fim da série 1. Precisa de 2 séries ou mais."
                    @click="splitSeries"
                  >Split</button>
                </div>
              </th>
              <th>Scan Type</th><th>Start</th><th>End</th><th>No. Img</th>
              <th>Thick</th><th>Interval</th><th>Tilt</th><th>SFOV</th>
              <th>kV</th><th>mA</th><th>Time(s)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(s, idx) in seriesData" :key="idx">
              <td>{{ s.images }}</td>
              <td><button title="Scan Type (tipo de aquisição): abre as opções de Axial, Helical, Cine ou Cardiac e o tempo de rotação." @click="openScanType(idx)">{{ s.scanType }}</button></td>
              <td><CampoEnter v-model="s.start" rotulo="Start" :validar="validarLocal" @erro="avisoCampo = $event" /></td>
              <td><CampoEnter v-model="s.end" rotulo="End" :validar="validarLocal" @erro="avisoCampo = $event" /></td>
              <td><CampoEnter v-model="s.noImg" rotulo="No. Img" :validar="validarNumero(1, 2000, 0)" @update:model-value="recalcImages(idx)" @erro="avisoCampo = $event" /></td>
              <td><button title="Thick (espessura do corte, mm): abre a cobertura do detector, a espessura, o pitch e o tempo de rotação." @click="openThickness(idx)">{{ s.thick }}</button></td>
              <td><CampoEnter v-model="s.interval" rotulo="Interval" :validar="validarNumero(0.1, 20)" @erro="avisoCampo = $event" /></td>
              <td><CampoEnter v-model="s.tilt" rotulo="Tilt" :validar="validarNumero(-30, 30)" @erro="avisoCampo = $event" /></td>
              <td>
                <select v-model="s.sfov">
                  <option v-for="o in SFOVS" :key="o">{{ o }}</option>
                </select>
              </td>
              <td>
                <select v-model="s.kv" :aria-label="`kV da série ${idx + 1}`">
                  <option v-for="k in opcoesKv(s.kv)" :key="k">{{ k }}</option>
                </select>
              </td>
              <td><button title="mA (corrente do tubo): abre o controle de mA automático (pelo índice de ruído) ou manual." @click="openMaControl(idx)">{{ s.ma }}</button></td>
              <td><CampoEnter v-model="s.time" rotulo="Time(s)" :validar="validarNumero(0.35, 2)" @erro="avisoCampo = $event" /></td>
            </tr>
          </tbody>
        </table>
        <p class="dica-campo">
          <span v-if="avisoCampo" class="aviso-campo" role="alert">⚠ {{ avisoCampo }}</span>
          <span v-else>Caixas de texto: digite e tecle <kbd>Enter</kbd> para aceitar (<kbd>Esc</kbd> desfaz).</span>
        </p>
      </div>

      <!-- Icon tabs -->
      <div class="icon-tabs-container">
        <div class="icon-tabs-buttons">
          <button :class="{ active: activeIconTab === 'prep' }" @click="activeIconTab = 'prep'" title="Preparação" aria-label="Preparação">
            <img :src="BASE_URL + 'imagens/relogio.png'" alt="">
          </button>
          <button :class="{ active: activeIconTab === 'recon' }" @click="activeIconTab = 'recon'" title="Reconstrução" aria-label="Reconstrução">
            <img :src="BASE_URL + 'imagens/abd_recon.png'" alt="">
          </button>
          <button :class="{ active: activeIconTab === 'photo' }" @click="activeIconTab = 'photo'" title="Filmagem" aria-label="Filmagem">
            <img :src="BASE_URL + 'imagens/foto.png'" alt="">
          </button>
        </div>
        <div class="icon-tabs-content">
          <!-- Prep -->
          <div class="icon-tab-pane" :class="{ active: activeIconTab === 'prep' }">
            <!-- Prep Group: tempo do Start Scan (início da injeção) até o raio X de cada fase. -->
            <div class="data-pair prep-fases" :title="dicaPrep">
              <div class="data-pair-label">Prep Group (s)</div>
              <div v-for="l in linhasPrep" :key="l.chave" class="prep-fase">
                <span v-if="linhasPrep.length > 1" class="fase-nome" :title="l.chave">{{ l.chave.split(' / ')[0] }}</span>
                <CampoEnter
                  :model-value="textoPrep(l)"
                  class="data-pair-value"
                  :rotulo="linhasPrep.length > 1 ? `Prep Group da fase ${l.chave}` : 'Prep Group'"
                  :validar="validarPrep(l)"
                  @update:model-value="v => definirPrep(l, v)"
                  @erro="avisoCampo = $event"
                />
                <small class="fase-min">{{ l.primeira ? `mín ${minimoPrep.toFixed(1)}` : 'após a anterior' }}</small>
              </div>
            </div>
            <div class="data-pair"><div class="data-pair-label">ISD</div><div class="data-pair-value">1.3</div></div>
            <!-- Ligados só quando Voice Command, Breathing Light e Timer estão ligados no Voice Lights Timer. -->
            <div class="data-pair" :title="dicaRespiracao"><div class="data-pair-label">Breath Hold</div><div class="data-pair-value estado-resp" :class="{ ligado: respiracaoAtiva }">{{ respiracaoAtiva ? 'S' : 'N' }}</div></div>
            <div class="data-pair" :title="dicaRespiracao"><div class="data-pair-label">Breath Time</div><div class="data-pair-value estado-resp" :class="{ ligado: respiracaoAtiva }">{{ respiracaoAtiva ? 'S' : 'N' }}</div></div>
            <div class="data-pair"><div class="data-pair-label">Voice Lights Timer</div><button class="data-pair-value" title="Configure (configurar): escolhe os comandos de voz Pre e Post, o idioma, o Preset Delay e as luzes de respiração." @click="showVoiceLightsModal = true">Configure</button></div>
            <!-- Cine Duration = vídeo do protocolo (página seguinte) + Prep Group + Preset Delay do Voice Lights Timer -->
            <div class="data-pair" :title="dicaCine">
              <div class="data-pair-label">Cine Duration (s)</div>
              <div class="data-pair-value">{{ cineDuration.toFixed(2) }}</div>
              <small class="cine-detalhe">{{ detalheCine }}</small>
            </div>
            <!-- Scout do protocolo: começa no ponto zero; crânio sobe, as outras regiões descem (coordenadas.js). -->
            <div class="data-pair scout-prot" :title="dicaScout">
              <div class="data-pair-label">Scout (mm)</div>
              <div class="scout-linha">
                <CampoEnter
                  :model-value="String(scoutCfg.mm)"
                  class="data-pair-value"
                  rotulo="Tamanho do scout"
                  :validar="validarNumero(50, MESA_MAX_MM, 0)"
                  :disabled="!!exame"
                  @update:model-value="v => mudarScout({ mm: Number(v) })"
                  @erro="avisoCampo = $event"
                />
                <button
                  class="sentido-btn"
                  :disabled="!!exame"
                  :aria-label="scoutCfg.sentido === SOBE ? 'Sentido do scout: sobe' : 'Sentido do scout: desce'"
                  :title="exame
                    ? 'Sentido do scout deste exame (já adquirido; para mudar, volte à tela do Scout).'
                    : (scoutCfg.sentido === SOBE
                      ? 'Sobe (de baixo para cima): o scout começa embaixo e sobe, como no crânio. Clique para inverter (descer).'
                      : 'Desce (de cima para baixo): o scout começa em cima e desce. Clique para inverter (subir, como no crânio).')"
                  @click="mudarScout({ sentido: scoutCfg.sentido === SOBE ? DESCE : SOBE })"
                >{{ scoutCfg.sentido === SOBE ? '↑ Sobe' : '↓ Desce' }}</button>
              </div>
              <small class="cine-detalhe">{{ exame ? textoScoutExame : textoScoutCfg }}{{ exame ? ' (deste exame)' : '' }}</small>
            </div>
          </div>
          <!-- Recon -->
          <div class="icon-tab-pane" :class="{ active: activeIconTab === 'recon' }">
            <div class="data-pair"><div class="data-pair-label">Recon Type</div>
              <select class="data-pair-value" v-model="reconTypeProt">
                <option v-for="o in RECON_TYPES" :key="o">{{ o }}</option>
              </select>
            </div>
            <div class="data-pair"><div class="data-pair-label">Kernel</div>
              <select class="data-pair-value" v-model="kernelProt">
                <option v-for="o in KERNELS" :key="o">{{ o }}</option>
              </select>
            </div>
            <div class="data-pair"><div class="data-pair-label">Window</div><CampoEnter v-model="janelaRecon" class="data-pair-value" rotulo="Window (WW/WL)" :validar="validarJanela" @erro="avisoCampo = $event" /></div>
            <!-- Reconstruções: cada uma é um vídeo que roda depois dos dados brutos, na aquisição (até 3 por fase). -->
            <div class="data-pair recons">
              <div class="data-pair-label">Recons ({{ reconsSel.length }} de {{ opcoesRecon.length }})</div>
              <div v-if="opcoesRecon.length" class="recons-lista">
                <template v-for="g in reconsPorFase" :key="g.fase">
                  <span v-if="reconsPorFase.length > 1" class="recons-fase">{{ g.fase }}</span>
                  <button
                    v-for="(r, k) in g.recons"
                    :key="r.chave"
                    class="toggle-btn"
                    :class="{ active: reconsSel.includes(r.chave) }"
                    :aria-pressed="reconsSel.includes(r.chave)"
                    :disabled="unicaDaFase(r)"
                    :title="unicaDaFase(r)
                      ? `Recon ${k + 1} (${r.janela}): é a única reconstrução ligada${reconsPorFase.length > 1 ? ' desta fase' : ''}; precisa de pelo menos uma.`
                      : `Recon ${k + 1} (reconstrução ${r.janela}): ${reconsSel.includes(r.chave) ? 'ligada, roda' : 'desligada; se ligada, roda'} na aquisição depois dos dados brutos. Clique para ${reconsSel.includes(r.chave) ? 'desligar' : 'ligar'}.`"
                    @click="alternarRecon(r.chave)"
                  >Recon {{ k + 1 }} · {{ r.janela }}</button>
                </template>
              </div>
              <small v-else class="cine-detalhe">Este protocolo ainda não tem reconstrução em vídeo.</small>
            </div>
          </div>
          <!-- Photo -->
          <div class="icon-tab-pane" :class="{ active: activeIconTab === 'photo' }">
            <div class="data-pair"><div class="data-pair-label">Filming</div>
              <select class="data-pair-value"><option selected>AUTO</option><option>OFF</option></select>
            </div>
            <div class="data-pair"><div class="data-pair-label">Layout</div>
              <select class="data-pair-value">
                <option>1x1(1)</option><option>2x2(4)</option><option>3x3(9)</option>
                <option>3x4(12)</option><option selected>4x5(20)</option><option>5x5(25)</option><option>6x5(30)</option>
              </select>
            </div>
            <div class="data-pair"><div class="data-pair-label">Printer</div>
              <select class="data-pair-value" v-model="currentPrinter">
                <option>SimuPrint Dry 5500</option>
                <option>SimuPrint Photo 6900</option>
                <option>Adicionar Nova Printer</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom actions -->
      <div class="bottom-actions-area">
        <div class="action-buttons-left">
          <button class="cancel" :title="exame ? 'Cancel (cancelar): volta para a aquisição do scout (pede confirmação).' : 'Cancel (cancelar): sai do editor sem salvar (pede confirmação).'" @click="cancelEdit">Cancel</button>
        </div>
        <div class="action-buttons-center">
          <button :title="exame ? 'Prior Series (série anterior): volta para a janela anterior, a aquisição do scout; as edições deste exame ficam guardadas.' : 'Prior Series (série anterior): volta para a janela anterior, a lista de protocolos (pede confirmação; o que não foi aceito é descartado).'" @click="voltarJanela">Prior Series</button>
          <button :disabled="!exame" :title="exame ? 'Next Series (próxima série): vai para a próxima janela, a aquisição das imagens, com as séries como estão (o protocolo salvo não muda).' : 'Next Series (próxima série): fora do exame não há janela seguinte; use Accept para salvar o protocolo. Desativado aqui.'" @click="irAdiante">Next Series</button>
          <button title="Create New Series (criar série nova): acrescenta uma série igual à última (até 4)." @click="createNewSeries" :disabled="seriesData.length >= 4">Create New Series</button>
          <button title="Delete Series (excluir série): remove a última série (sempre fica pelo menos uma)." @click="deleteLastSeries" :disabled="seriesData.length <= 1">Delete Series</button>
        </div>
        <div class="action-buttons-right">
          <button class="toggle-btn" :class="{ active: priorityRecon }" title="Priority Recon (reconstrução prioritária): a reconstrução desta série passa na frente das outras na fila." @click="priorityRecon = !priorityRecon">Priority Recon</button>
          <button class="toggle-btn" :class="{ active: autoScan }" title="Auto Scan (aquisição automática): a série seguinte começa sozinha, sem apertar Start Scan de novo." @click="autoScan = !autoScan">Auto Scan</button>
          <button class="accept" :title="exame ? 'Accept (aceitar): confirma as séries deste exame e abre a aquisição das imagens. O protocolo salvo não muda.' : 'Accept (aceitar): salva as alterações no protocolo; valem nos exames até você sair do SimuScan.'" @click="acceptEdit">Accept</button>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ MODALS -->

    <!-- Scan Type Modal -->
    <div class="modal" v-show="showScanTypeModal" @click.self="showScanTypeModal = false">
      <div class="modal-content" style="width:600px">
        <h3>Scan Type Configuration</h3>
        <div class="modal-section">
          <h4>Scan Type</h4>
          <span v-for="v in ['Axial','Helical','Cine','Cardiac']" :key="v" :title="dicaOpcao('scanType', v)"
            class="toggle-button" :class="{ active: scanTypeCfg.scanType === v }"
            @click="scanTypeCfg.scanType = v">{{ v }}</span>
        </div>
        <div class="modal-section">
          <h4>Cardiac Mode</h4>
          <div :style="{ opacity: scanTypeCfg.scanType === 'Cardiac' ? 1 : 0.5, pointerEvents: scanTypeCfg.scanType === 'Cardiac' ? 'auto' : 'none' }">
            <span v-for="v in ['Cardiac Segment (Helical)','Cardiac Burst (Helical)','Cardiac Burst-Plus (Helical)','Cardiac Pulse (Cine)']" :key="v" :title="dicaOpcao('cardiaco', v)"
              class="toggle-button" :class="{ active: scanTypeCfg.cardiacMode === v }"
              @click="scanTypeCfg.cardiacMode = v">{{ v }}</span>
          </div>
        </div>
        <div class="modal-section">
          <h4>Rotation Time</h4>
          <span v-for="v in ['0.35','0.37','0.4','0.42','0.45','0.47','0.5','0.6','0.7','0.8','0.9','1.0','2.0']" :key="v" :title="dicaOpcao('rotacao', v)"
            class="toggle-button" :class="{ active: scanTypeCfg.rotationTime === v }"
            @click="scanTypeCfg.rotationTime = v">{{ v }}</span>
        </div>
        <div class="modal-section">
          <h4>Rotation Length</h4>
          <span v-for="v in ['Segment','Full']" :key="v" :title="dicaOpcao('rotationLength', v)"
            class="toggle-button" :class="{ active: scanTypeCfg.rotationLength === v }"
            @click="scanTypeCfg.rotationLength = v">{{ v }}</span>
        </div>
        <div class="modal-section">
          <h4>Shuttle Mode</h4>
          <span v-for="v in ['Off','On']" :key="v" :title="dicaOpcao('shuttle', v)"
            class="toggle-button" :class="{ active: scanTypeCfg.shuttleMode === v }"
            @click="scanTypeCfg.shuttleMode = v">{{ v }}</span>
        </div>
        <button title="OK: aplica o tipo de aquisição e o tempo de rotação à série." @click="applyScanType">OK</button>
        <button title="Cancel (cancelar): fecha sem mudar a série." @click="showScanTypeModal = false">Cancel</button>
      </div>
    </div>

    <!-- mA Control Modal -->
    <div class="modal" v-show="showMaModal" @click.self="showMaModal = false">
      <div class="modal-content" style="width:500px">
        <h3>mA Control</h3>
        <div class="modal-section">
          <div class="modal-row">
            <span class="toggle-button" :class="{ active: maCfg.autoMa }" title="Auto mA (mA automático): o equipamento ajusta a corrente pelo topograma para manter o índice de ruído escolhido." @click="maCfg.autoMa = true; maCfg.manualMa = false">Auto mA</span>
          </div>
          <div style="margin:15px 0">
            <label style="display:block;margin-bottom:10px">Reference Noise Index</label>
            <div class="modal-row">
              <input type="number" v-model="maCfg.refNoiseIndex" step="0.01" class="modal-input">
              <button class="btn-modal" title="Reset (restaurar): volta o índice de ruído de referência ao valor padrão (21.45)." @click="maCfg.refNoiseIndex = 21.45">Reset</button>
              <div class="increment-controls">
                <button class="increment-btn" title="Diminui um passo de dose (menos dose, mais ruído)." aria-label="Diminuir passo de dose" @click="maCfg.doseSteps = Math.max(-10, maCfg.doseSteps - 1)">-</button>
                <input type="number" v-model="maCfg.doseSteps" class="modal-input" style="width:60px">
                <button class="increment-btn" title="Aumenta um passo de dose (mais dose, menos ruído)." aria-label="Aumentar passo de dose" @click="maCfg.doseSteps = Math.min(10, maCfg.doseSteps + 1)">+</button>
              </div>
              <input type="number" v-model="maCfg.noiseIndex" step="0.01" class="modal-input">
            </div>
          </div>
          <div style="margin:15px 0">
            <label style="display:block;margin-bottom:10px">mA Range</label>
            <div class="modal-row">
              <div class="input-group"><label>Min</label><input type="number" v-model="maCfg.maMin" class="modal-input"></div>
              <div class="input-group"><label>Max</label><input type="number" v-model="maCfg.maMax" class="modal-input"></div>
              <div class="input-group"><label>% Dose Reduction</label><input type="number" v-model="maCfg.doseReductionAuto" class="modal-input"></div>
              <span class="toggle-button" :class="{ active: maCfg.smartMa }" title="Dose Modulation (modulação de dose): varia o mA durante a rotação e ao longo do corpo, conforme a espessura da região." @click="maCfg.smartMa = !maCfg.smartMa">Dose Modulation</span>
            </div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="modal-section">
          <div class="modal-row">
            <span class="toggle-button" :class="{ active: maCfg.manualMa }" title="Manual mA (mA manual): o operador define um mA fixo para a série." @click="maCfg.manualMa = true; maCfg.autoMa = false">Manual mA</span>
          </div>
          <div class="modal-row" style="margin-top:10px">
            <div class="input-group"><label>Ref</label><input type="number" v-model="maCfg.manualRef" class="modal-input" :disabled="!maCfg.manualMa"></div>
            <div class="input-group"><label>Act</label><input type="number" v-model="maCfg.manualAct" class="modal-input" :disabled="!maCfg.manualMa"></div>
            <div class="input-group"><label>% Dose Reduction</label><input type="number" v-model="maCfg.doseReductionManual" class="modal-input" :disabled="!maCfg.manualMa"></div>
          </div>
        </div>
        <div class="modal-acoes">
          <button class="btn-modal" title="OK: aplica o controle de mA à série." @click="applyMaControl">OK</button>
          <button class="btn-modal" title="Cancel (cancelar): fecha sem mudar o mA." @click="showMaModal = false">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Voice & Lights Modal -->
    <VoiceCommandModal v-if="showVoiceLightsModal" v-model="voiceCfg" @close="showVoiceLightsModal = false" />

    <!-- Image Thickness Modal -->
    <div class="modal" v-show="showThicknessModal" @click.self="showThicknessModal = false">
      <div class="modal-content" style="width:700px">
        <h3>Select the desired Image Thickness</h3>
        <div class="modal-section">
          <h4>Detector Coverage(mm)</h4>
          <span v-for="v in ['20.0','40.0']" :key="v" :title="dicaOpcao('cobertura', v)"
            class="toggle-button" :class="{ active: thicknessCfg.detectorCoverage === v }"
            @click="thicknessCfg.detectorCoverage = v">{{ v }}</span>
        </div>
        <div class="modal-section">
          <h4>Helical Thickness(mm)</h4>
          <span v-for="v in ['0.625','1.25','2.5','3.75','5.0']" :key="v" :title="dicaOpcao('espessura', v)"
            class="toggle-button" :class="{ active: thicknessCfg.helicalThickness === v }"
            @click="thicknessCfg.helicalThickness = v">{{ v }}</span>
        </div>
        <div class="modal-section">
          <h4>Pitch & Speed(mm/rot)</h4>
          <span v-for="v in ['0.516:1 20.62','0.984:1 39.37','1.375:1 55.00']" :key="v" :title="dicaOpcao('pitch', v)"
            class="toggle-button" :class="{ active: thicknessCfg.pitchSpeed === v }"
            @click="thicknessCfg.pitchSpeed = v">{{ v }}</span>
        </div>
        <div class="modal-section">
          <h4>Rotation Time(s)</h4>
          <span v-for="v in ['0.35','0.37','0.4','0.42','0.45','0.47','0.5','0.6','0.7','0.8','0.9','1.0','2.0']" :key="v" :title="dicaOpcao('rotacao', v)"
            class="toggle-button" :class="{ active: thicknessCfg.rotationTime === v }"
            @click="thicknessCfg.rotationTime = v">{{ v }}</span>
        </div>
        <button title="OK: aplica a espessura e o tempo de rotação à série." @click="applyThickness">OK</button>
        <button title="Cancel (cancelar): fecha sem mudar a série." @click="showThicknessModal = false">Cancel</button>
      </div>
    </div>

    <!-- Bolus Tracking Modal: começa desligado; com On desligado, as outras opções ficam bloqueadas. -->
    <div class="modal" v-if="showSmartPrepModal" @click.self="showSmartPrepModal = false">
      <div class="modal-content" style="width:600px" role="dialog" aria-labelledby="bolus-titulo">
        <h3 id="bolus-titulo">Bolus Tracking</h3>
        <div class="modal-row">
          <div class="modal-column right">
            <button class="toggle-button" :class="{ active: bolus.on }" :aria-pressed="bolus.on" title="On/Off (ligar/desligar o Bolus Tracking): ligado, libera as outras opções e já liga o Show Localizer." @click="alternarBolus">{{ bolus.on ? 'On' : 'Off' }}</button><br>
            <button class="toggle-button" :class="{ active: bolus.dynamicTransition }" :disabled="!bolus.on" title="Dynamic Transition (transição dinâmica): passa sozinho dos cortes de monitoramento para o exame quando o realce atinge o limiar (Enhancement Threshold)." @click="bolus.dynamicTransition = !bolus.dynamicTransition">Dynamic Transition</button>
          </div>
          <div class="modal-column">
            <button class="toggle-button" :class="{ active: bolus.showLocalizer }" :disabled="!bolus.on" title="Show Localizer (mostrar localizador): mostra no topograma a linha de monitoramento, que define o Monitor Location." @click="bolus.showLocalizer = !bolus.showLocalizer">Show Localizer</button><br>
            <button class="toggle-button" :class="{ active: bolus.autoVoice }" :disabled="!bolus.on" title="Voice Command Pre-Message (comando de voz antes): toca o comando de voz antes de começar o monitoramento." @click="bolus.autoVoice = !bolus.autoVoice">Voice Command Pre-Message</button><br>
            <button class="toggle-button" :class="{ active: bolus.autoMinDelay }" :disabled="!bolus.on" title="Auto Minimum Delay (atraso mínimo automático): diminui 3,5 s do Diagnostic Delay; desligar devolve o tempo." @click="alternarAutoMinDelay">Auto Minimum Delay</button>
          </div>
        </div>
        <p v-if="!bolus.on" class="nota-bolus">Ligue <strong>On</strong> para configurar o Bolus Tracking.</p>
        <p v-else-if="bolus.showLocalizer" class="nota-bolus">Show Localizer: a linha de monitoramento aparece no topograma. Arraste para mudar a posição e use as pontas para mudar o tamanho; ela fica sempre na horizontal.</p>
        <!-- Caixas no padrão do console: Enter aceita só a caixa (não fecha o quadro); Accept/Cancel fecham. -->
        <div class="modal-grid" style="grid-template-columns:repeat(3,1fr);margin:20px 0">
          <div class="input-group"><label>Monitor Location</label><CampoEnter v-model="bolus.monitorLocation" rotulo="Monitor Location" :validar="validarLocal" :disabled="!bolus.on" @erro="erroBolus = $event" /></div>
          <div class="input-group"><label>mA</label><CampoEnter v-model="bolus.ma" rotulo="mA" :validar="validarNumero(10, 600, 0)" :disabled="!bolus.on" @erro="erroBolus = $event" /></div>
          <div class="input-group"><label>Monitoring Delay (s)</label><CampoEnter v-model="bolus.monitoringDelay" rotulo="Monitoring Delay" :validar="validarNumero(0, 60, 1)" :disabled="!bolus.on" @erro="erroBolus = $event" /></div>
          <div class="input-group"><label>Monitoring ISD (s)</label><CampoEnter v-model="bolus.monitoringISD" rotulo="Monitoring ISD" :validar="validarNumero(0.5, 10, 1)" :disabled="!bolus.on" @erro="erroBolus = $event" /></div>
          <div class="input-group"><label>Enhancement Threshold (HU)</label><CampoEnter v-model="bolus.enhancementThreshold" rotulo="Enhancement Threshold" :validar="validarNumero(10, 500, 0)" :disabled="!bolus.on" @erro="erroBolus = $event" /></div>
          <div class="input-group"><label>Diagnostic Delay (s)</label><CampoEnter v-model="bolus.diagnosticDelay" rotulo="Diagnostic Delay" :validar="validarNumero(0, 60, 1)" :disabled="!bolus.on" @erro="erroBolus = $event" /></div>
        </div>
        <p v-if="bolus.on && bolus.autoMinDelay" class="nota-bolus">Auto Minimum Delay: o Diagnostic Delay ficou {{ bolus.reducaoAuto }} s menor.</p>
        <p v-if="erroBolus" class="aviso-campo" role="alert">⚠ {{ erroBolus }}</p>
        <div class="modal-acoes">
          <button class="btn-modal" title="Accept (aceitar): aplica a configuração do Bolus Tracking e fecha o quadro." @click="aceitarBolus">Accept</button>
          <button class="btn-modal" title="Cancel (cancelar): fecha o quadro sem mudar nada." @click="showSmartPrepModal = false">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div class="modal" v-show="showSuccessModal">
      <div class="modal-content">
        <h3>✓ Protocolo salvo com sucesso!</h3>
        <p>As alterações foram salvas no protocolo e aparecem nos exames simulados até você sair do SimuScan.</p>
        <button title="Fecha o aviso." @click="showSuccessModal = false">OK</button>
      </div>
    </div>

    <!-- Padrão restaurado -->
    <div class="modal" v-if="showRestaurado" @click.self="showRestaurado = false">
      <div class="modal-content modal-restaurado" role="alertdialog" aria-labelledby="restaurado-titulo">
        <h3 id="restaurado-titulo">Padrão do SimuScan restaurado</h3>
        <p>Todos os protocolos voltaram aos valores originais do simulador.</p>
        <p class="aviso-educacional">Lembrete: esta função existe só no SimuScan, para fins educacionais. Nos aparelhos reais não há como voltar ao padrão: alterações de protocolo devem ser feitas somente com supervisão, e lá elas são permanentes.</p>
        <button title="Fecha o aviso." @click="showRestaurado = false">OK</button>
      </div>
    </div>

  </div>

  <!-- Confirm Modal -->
  <ConfirmModal
    :visible="confirmModal.visible"
    :message="confirmModal.message"
    @confirm="confirmModal.onConfirm"
    @cancel="confirmModal.visible = false"
  />
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ConfirmModal from '@/components/gama/ConfirmModal.vue'
import { PROTOCOLOS_SERVICO } from '@/data/gama/protocolosServico.js'
import VoiceCommandModal from '@/components/gama/VoiceCommandModal.vue'
import CampoEnter from '@/components/gama/CampoEnter.vue'
import { SFOVS, RECON_TYPES, KERNELS } from '@/data/gama/reconstrucao.js'
import { configVozPadrao, duracaoComando } from '@/data/gama/comandosVoz.js'
import { rawdataDoProtocolo, reconsDoProtocolo, fasesDoProtocolo, infoVideo, tempoEstimado, FASE_SEM_CONTRASTE, prepPadraoDaFase } from '@/data/gama/videos.js'
import { useProtocolos, salvarProtocolos, restaurarPadrao, acharProtocolo, proximoNumero, compararNumero, scoutDoProtocolo, POSICIONAMENTO_PADRAO, RECON_PADRAO, sentidoDaRegiao, faixaExamePadrao, MESA_MAX_MM } from '@/data/gama/protocolos.js'
import { nomeComando } from '@/data/gama/comandosVoz.js'
import { TOPOGRAMA_DA_AREA } from '@/data/gama/topogramas.js'
import '@/assets/css/gama-tela.css'
import PainelPosicionamento from '@/components/gama/PainelPosicionamento.vue'
import PainelTopograma from '@/components/gama/PainelTopograma.vue'
import { topogramaDoProtocolo } from '@/data/gama/topogramas.js'
import { lerLocal, formatarLocal, KV_SCOUT } from '@/data/gama/posicionamento.js'
import { faixaDoScout, yDaPosicao, posicaoDoY, sentidoDaFaixa, scoutPadrao, SOBE, DESCE } from '@/data/gama/coordenadas.js'

// Com `exame`, abre direto na edição do protocolo do exame (dentro do console Gama), sem a lista.
const props = defineProps({ exame: { type: Object, default: null } })

// ── Dicas (tooltips) dos botões: tradução e função ──
const DICA_ABA = {
  gama: 'Gama (protocolos de fábrica): protocolos de exame do equipamento, numerados por região do corpo.',
  user: 'User (protocolos do usuário): protocolos criados pelo usuário.',
  service: 'Service (protocolos de serviço): rotinas de manutenção e controle de qualidade; não são editáveis.'
}
const DICAS_OPCAO = {
  scanType: {
    Axial: 'Axial: aquisição corte a corte; a mesa fica parada durante cada rotação e anda entre um corte e outro.',
    Helical: 'Helical (helicoidal): o tubo gira enquanto a mesa anda, numa aquisição contínua em espiral.',
    Cine: 'Cine: várias rotações na mesma posição da mesa, para ver mudanças no tempo (ex.: perfusão).',
    Cardiac: 'Cardiac (cardíaco): aquisição sincronizada com o ECG; libera os modos cardíacos abaixo.'
  },
  cardiaco: {
    'Cardiac Segment (Helical)': 'Cardiac Segment (segmentar, helicoidal): junta dados de vários batimentos para formar cada imagem.',
    'Cardiac Burst (Helical)': 'Cardiac Burst (helicoidal): aquisição helicoidal rápida do coração em poucos batimentos.',
    'Cardiac Burst-Plus (Helical)': 'Cardiac Burst-Plus (helicoidal): variação do Burst com cobertura maior do ciclo cardíaco.',
    'Cardiac Pulse (Cine)': 'Cardiac Pulse (cine pulsado): o raio X liga só na fase escolhida do ECG, com menos dose.'
  },
  rotationLength: {
    Segment: 'Segment (rotação parcial): usa só parte da volta do tubo, para ganhar resolução temporal.',
    Full: 'Full (rotação completa): usa a volta inteira do tubo (360°).'
  },
  shuttle: {
    Off: 'Shuttle Mode Off: a mesa anda num só sentido.',
    On: 'Shuttle Mode On (vaivém): a mesa vai e volta sobre a região, para estudos dinâmicos com cobertura maior.'
  }
}
function dicaOpcao(grupo, v) {
  if (DICAS_OPCAO[grupo]?.[v]) return DICAS_OPCAO[grupo][v]
  if (grupo === 'rotacao') return `Rotation Time (tempo de rotação): uma volta do tubo em ${v} s. Mais rápido diminui o borrão de movimento.`
  if (grupo === 'cobertura') return `Detector Coverage (cobertura do detector): ${v} mm do corpo por volta.`
  if (grupo === 'espessura') return `Helical Thickness (espessura do corte): imagens de ${v} mm.`
  if (grupo === 'pitch') { const [p, vel] = v.split(' '); return `Pitch ${p} e velocidade da mesa de ${vel} mm por volta. Pitch maior: exame mais rápido e menos dose.` }
  return v
}
const emit = defineEmits(['voltar', 'marcacao', 'bolus', 'aceitar'])

const router = useRouter()
const BASE_URL = import.meta.env.BASE_URL

// ── Confirm Modal ───────────────────────────────────────────────────────────
const confirmModal = reactive({ visible: false, message: '', onConfirm: () => {} })
function showConfirm(message, onConfirm) {
  confirmModal.message = message
  confirmModal.onConfirm = () => { confirmModal.visible = false; onConfirm() }
  confirmModal.visible = true
}

// ── Views ──────────────────────────────────────────────────────────────────
const showEditor = ref(!!props.exame)
const currentTab = ref('gama')
const selectedIndex = ref(-1)
const editorProtocol = ref(null)
const currentSeriesNum = ref(1)
const seriesData = ref([])

// ── Modals ─────────────────────────────────────────────────────────────────
const showScanTypeModal = ref(false)
const showMaModal = ref(false)
const showVoiceLightsModal = ref(false)
const showThicknessModal = ref(false)
const showSmartPrepModal = ref(false)
const showSuccessModal = ref(false)
const editSeriesIdx = ref(-1)

// ── Editor state ───────────────────────────────────────────────────────────
const anatRef = ref('OM')
const dir = ref('HF')
const posIdx = ref(0)
const toggles = ref({ autoStore: true, autoPacs: false, doseReport: false, doseSr: false })
const currentPrinter = ref('SimuPrint Dry 5500')
const activeIconTab = ref('prep')
const priorityRecon = ref(false)
// Scout do protocolo: tamanho (mm) e sentido ('sobe' = de baixo para cima, crânio; 'desce' = de cima para baixo).
const scoutCfg = reactive({ mm: 500, sentido: DESCE, margem: 60 })
const autoScan = ref(false)

// Copy/Auto Store/PACS/Dose ficam no painel de posicionamento (iguais às telas do Scout e da aquisição).
const functionButtons = reactive([
  { key: 'showLoc', label: 'Show Localizer', active: true, dica: 'Show Localizer (mostrar localizador): ligado, mostra o topograma ao lado; desligado, mostra o Dose Information no lugar.' },
  { key: 'autoFilm', label: 'AUTO Film Setup', active: false, dica: 'AUTO Film Setup (filmagem automática): manda as imagens para a impressora de filme com o layout definido na aba de filmagem.' },
])

// ── Modal configs ──────────────────────────────────────────────────────────
const scanTypeCfg = reactive({ scanType: 'Axial', cardiacMode: '', rotationTime: '0.6', rotationLength: 'Full', shuttleMode: 'Off' })
const maCfg = reactive({ autoMa: true, manualMa: false, refNoiseIndex: 21.45, doseSteps: 6, noiseIndex: 15.01, maMin: 10, maMax: 500, doseReductionAuto: 30, smartMa: true, manualRef: 450, manualAct: 450, doseReductionManual: 0 })
const voiceCfg = ref(configVozPadrao())
const thicknessCfg = reactive({ detectorCoverage: '40.0', helicalThickness: '1.25', pitchSpeed: '0.984:1 39.37', rotationTime: '0.6' })
const BOLUS_PADRAO = { on: false, dynamicTransition: false, showLocalizer: false, autoVoice: false, autoMinDelay: false, reducaoAuto: 0, monitorLocation: 'I400.00', ma: '40', monitoringDelay: '10.0', monitoringISD: '2.5', enhancementThreshold: '50', diagnosticDelay: '8.2' }
const smartPrepCfg = reactive({ ...BOLUS_PADRAO })

// ── Protocol database ──────────────────────────────────────────────────────
// Gama e User vêm da lista única (protocolos.js), com as alterações salvas até o usuário sair.
const protocolos = useProtocolos()
const protocolosServico = PROTOCOLOS_SERVICO.map(p => ({ name: p.nome, description: p.descricao }))
const listaDaAba = (tab) => (tab === 'service' ? protocolosServico : protocolos[tab])

// ── Computed ───────────────────────────────────────────────────────────────
const currentProtocols = computed(() => listaDaAba(currentTab.value) || [])
const selectedProtocol = computed(() => selectedIndex.value >= 0 ? currentProtocols.value[selectedIndex.value] : null)

const cabecalhoEditor = computed(() => {
  const pac = props.exame?.paciente
  const base = pac
    ? [
        { rotulo: 'Name', valor: pac.name },
        { rotulo: 'ID', valor: pac.id },
        { rotulo: 'Protocol', valor: pac.protocol },
        { rotulo: 'Exam', valor: pac.examNumber }
      ]
    : [{ rotulo: 'Protocol', valor: editorProtocol.value?.name }]
  return [...base, { rotulo: 'Series', valor: String(currentSeriesNum.value + (pac ? 1 : 0)) }]
})

// ── List view actions ──────────────────────────────────────────────────────
function switchTab(tab) {
  currentTab.value = tab
  selectedIndex.value = -1
}

function selectProtocol(i) {
  selectedIndex.value = i
}

function createNewProtocol() {
  // Na aba Gama, o protocolo novo entra na região do protocolo selecionado, com o próximo número.
  // O scout (tamanho e sentido) vem do protocolo selecionado ou do padrão da região; o Start/End, da faixa padrão.
  const extra = {}
  const base = selectedProtocol.value
  const area = base?.regiao || 'cranio'
  if (currentTab.value === 'gama') {
    const numero = proximoNumero(area)
    Object.assign(extra, { numero, regiao: area, topograma: TOPOGRAMA_DA_AREA[area], name: `${numero} NOVO PROTOCOLO` })
  }
  const scoutMm = base?.scoutMm || 500
  const scoutSentido = base?.scoutSentido || sentidoDaRegiao(area, extra.topograma || base?.topograma)
  selectedIndex.value = -1
  openEditor({
    name: 'NOVO PROTOCOLO',
    images: '1-29', scanType: 'Helical Full',
    noImg: '29', thick: '1.25', interval: '1.25', tilt: '0', sfov: 'Head',
    kv: '120', ma: '450', time: '0.6', ctdivol: '73.33', dlp: '1164.33', doseEff: '89.31',
    ...POSICIONAMENTO_PADRAO(), ...RECON_PADRAO(), scoutMm, scoutSentido,
    ...faixaExamePadrao(extra.topograma || base?.topograma, scoutMm, scoutSentido),
    ...extra
  })
}

function deleteSelected() {
  if (!selectedProtocol.value || currentTab.value === 'service') return
  showConfirm('Tem certeza que deseja excluir este protocolo?', () => {
    listaDaAba(currentTab.value).splice(selectedIndex.value, 1)
    selectedIndex.value = -1
    salvarProtocolos()
  })
}

// ── Editor actions ─────────────────────────────────────────────────────────
const SERIE_CAMPOS = ['images', 'scanType', 'start', 'end', 'noImg', 'thick', 'interval', 'tilt', 'sfov', 'kv', 'ma', 'time']
const PADRAO_SERIE = { images: '1-29', scanType: 'Helical Full', start: 'I400.00', end: 'I200.00', noImg: '29', thick: '1.25', interval: '1.25', tilt: '0', sfov: 'Head', kv: '120', ma: '450', time: '0.6' }

function openEditor(protocol) {
  editorProtocol.value = protocol
  // Protocolo já editado: volta com as séries, o posicionamento, os botões e a voz salvos.
  seriesData.value = protocol.series?.length
    ? protocol.series.map(x => ({ ...x }))
    : [Object.fromEntries(SERIE_CAMPOS.map(k => [k, protocol[k] || PADRAO_SERIE[k]]))]
  // Os mesmos padrões do Scout e do protocolo do exame (protocolos.js): nada de padrão próprio desta tela.
  const pos = POSICIONAMENTO_PADRAO()
  dir.value = protocol.dir || pos.dir
  posIdx.value = protocol.posIdx ?? pos.posIdx
  anatRef.value = protocol.anatRef || pos.anatRef
  toggles.value = { ...pos.toggles, ...(protocol.toggles || {}) }
  const rec = RECON_PADRAO()
  reconTypeProt.value = protocol.reconType || rec.reconType
  kernelProt.value = protocol.kernel || rec.kernel
  janelaRecon.value = protocol.janela || rec.janela
  autoScan.value = protocol.autoScan ?? rec.autoScan
  priorityRecon.value = protocol.priorityRecon ?? rec.priorityRecon
  const sc = protocol.numero ? scoutDoProtocolo(protocol.name) : {}
  scoutCfg.mm = protocol.scoutMm || sc.scoutMm || 500
  scoutCfg.sentido = protocol.scoutSentido || sc.sentido || sentidoDaRegiao(protocol.regiao, protocol.topograma)
  scoutCfg.margem = sc.margem ?? 60
  voiceCfg.value = { ...configVozPadrao(), ...(protocol.voz || (protocol.numero ? scoutDoProtocolo(protocol.name).voz : null) || {}) }
  functionButtons.forEach(fb => { fb.active = protocol.botoes?.[fb.key] ?? (fb.key === 'showLoc') })
  Object.assign(smartPrepCfg, BOLUS_PADRAO, protocol.bolus || {})
  definirRecons(protocol.recons, protocol.name)
  definirPreps(protocol.prepGroups, protocol.name)
  currentSeriesNum.value = 1
  activeIconTab.value = 'prep'
  showEditor.value = true
}

// Next Series: no exame, vai para a próxima janela (aquisição das imagens), como o Accept do exame.
function irAdiante() { if (props.exame) emit('aceitar', planoDoExame()) }
// Prior Series: volta para a janela anterior. No exame, guarda as edições deste exame (voltam ao reabrir o protocolo).
function voltarJanela() {
  if (props.exame) { emit('voltar', planoDoExame()); return }
  showConfirm('Voltar para a lista de protocolos? O que não foi aceito será descartado.', () => { showEditor.value = false })
}

function cancelEdit() {
  if (props.exame) {
    showConfirm('Voltar para a aquisição do scout?', () => emit('voltar'))
    return
  }
  showConfirm('Descartar alterações?', () => { showEditor.value = false })
}

function acceptEdit() {
  const tab = currentTab.value
  if (tab === 'service') { showEditor.value = false; return }
  // No exame, o Accept confirma só as séries deste exame (o protocolo salvo não muda) e abre a aquisição.
  if (props.exame) { emit('aceitar', planoDoExame()); return }
  const lista = listaDaAba(tab)
  const idx = selectedIndex.value
  const updated = {
    ...editorProtocol.value,
    ...seriesData.value[0],
    series: seriesData.value.map(x => ({ ...x })),
    dir: dir.value,
    posIdx: posIdx.value,
    anatRef: anatRef.value,
    toggles: { ...toggles.value },
    voz: { ...voiceCfg.value },
    botoes: Object.fromEntries(functionButtons.map(fb => [fb.key, fb.active])),
    bolus: { ...smartPrepCfg },
    recons: [...reconsSel.value],
    prepGroups: prepsParaSalvar(),
    reconType: reconTypeProt.value,
    kernel: kernelProt.value,
    janela: janelaRecon.value,
    autoScan: autoScan.value,
    priorityRecon: priorityRecon.value,
    scoutMm: scoutCfg.mm,
    scoutSentido: scoutCfg.sentido,
    editado: true
  }
  if (idx >= 0 && idx < lista.length) {
    lista[idx] = updated
  } else {
    lista.push(updated)
    if (tab === 'gama') lista.sort(compararNumero)
  }
  salvarProtocolos()
  showSuccessModal.value = true
  setTimeout(() => { showSuccessModal.value = false; showEditor.value = false }, 1500)
}

// Plano da aquisição do exame: as séries e os parâmetros como estão no editor.
function planoDoExame() {
  return {
    protocolo: editorProtocol.value?.name || props.exame?.protocolo,
    series: seriesData.value.map(x => ({ ...x })),
    voz: { ...voiceCfg.value },
    autoScan: autoScan.value,
    recons: [...reconsSel.value],
    prepGroups: prepsParaSalvar(),
    dir: dir.value,
    posIdx: posIdx.value,
    anatRef: anatRef.value,
    toggles: { ...toggles.value }
  }
}

function pedirRestauracao() {
  showConfirm(AVISO_RESTAURAR, () => {
    restaurarPadrao()
    selectedIndex.value = -1
    showRestaurado.value = true
  })
}
const showRestaurado = ref(false)
const AVISO_RESTAURAR = 'Restaurar o padrão do SimuScan? Todas as alterações feitas nos protocolos serão apagadas. '
  + 'Esta função existe somente no simulador, para fins educacionais. Nos aparelhos reais ela não existe: '
  + 'alterações de protocolo devem ser feitas somente com supervisão, e lá elas são permanentes.'

const normalizarNome = (nome) => String(nome || '').replace(/^\s*\d+(\.\d+)*\s*/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim()

onMounted(() => {
  if (!props.exame) return
  currentTab.value = 'gama'
  const alvo = normalizarNome(props.exame.protocolo)
  const achado = acharProtocolo(props.exame.protocolo)
  const idx = achado ? protocolos.gama.indexOf(achado) : -1
  selectedIndex.value = idx
  openEditor(achado || {
    name: alvo || 'PROTOCOLO DO EXAME',
    images: '1-29', scanType: 'Helical Full', start: 'I125.00', end: 'I375.00',
    noImg: '29', thick: '1.25', interval: '1.25', tilt: '0', sfov: 'Large Body',
    kv: '120', ma: '450', time: '0.6', ctdivol: '73.33', dlp: '1164.33', doseEff: '89.31',
    ...POSICIONAMENTO_PADRAO(), ...RECON_PADRAO()
  })
  // Herda do Scout: posicionamento, botões e comando de voz.
  if (props.exame.dir) dir.value = props.exame.dir
  if (props.exame.posIdx != null) posIdx.value = props.exame.posIdx
  if (props.exame.anatRef) anatRef.value = props.exame.anatRef
  if (props.exame.toggles) toggles.value = { ...toggles.value, ...props.exame.toggles }
  if (props.exame.voz) voiceCfg.value = { ...configVozPadrao(), ...props.exame.voz }
  // Voltando da aquisição do exame: as séries e os ajustes ficam como estavam no Accept.
  const anterior = props.exame.plano
  if (anterior) {
    if (anterior.series?.length) seriesData.value = anterior.series.map(x => ({ ...x }))
    if (anterior.voz) voiceCfg.value = { ...configVozPadrao(), ...anterior.voz }
    autoScan.value = !!anterior.autoScan
    if (anterior.recons) definirRecons(anterior.recons, editorProtocol.value?.name)
    if (anterior.prepGroups) definirPreps(anterior.prepGroups, editorProtocol.value?.name)
    dir.value = anterior.dir ?? dir.value
    posIdx.value = anterior.posIdx ?? posIdx.value
    anatRef.value = anterior.anatRef ?? anatRef.value
    toggles.value = { ...toggles.value, ...(anterior.toggles || {}) }
  }
  vistaTopo.value = imagensScout.value[0] ?? null
  if (props.exame.bolus) {
    Object.assign(smartPrepCfg, props.exame.bolus.cfg)
    if (props.exame.bolus.linha) linhaBolus.value = { ...props.exame.bolus.linha }
  }
  // Scout feito neste exame (mostrado no Prep, sem edição: ele já foi adquirido).
  const f = faixaDaVista(0)
  if (f) { scoutCfg.mm = Math.round(f.topo - f.base); scoutCfg.sentido = f.sentido }
  if (!imagensScout.value.length) return
  // O Start/End (do protocolo, ou como ficou neste exame) é contado a partir do ponto zero: a marcação é desenhada a
  // partir dele, na anatomia da imagem. Se a marcação já foi mexida neste exame (e não voltamos da aquisição), ela manda.
  if (props.exame.marcacao && !anterior?.series?.length) aplicarMarcacaoNaSerie()
  else marcacaoDaSerie()
})

// ── Topograma do exame e marcação ──
// Cada vista (AP e Perfil) tem a sua marcação, em frações da imagem: a POSIÇÃO é própria de cada uma e o
// TAMANHO é replicado para a outra. A borda de cima e a de baixo da marcação editada por último viram o
// Start e o End da série 1, pela faixa que o scout varreu (startLoc no topo da imagem, endLoc embaixo).
// Mesma imagem da aquisição: acompanha o tamanho do scout feito no exame.
const topogramaExame = props.exame
  ? topogramaDoProtocolo(props.exame.protocolo, Math.max(0, ...(props.exame.scout?.series || []).map(s => Math.abs(lerLocal(s.endLoc) - lerLocal(s.startLoc)))))
  : null
const textoVoz = (v) => (v?.pre && v?.pos ? `${nomeComando(v.pre)} / ${nomeComando(v.pos)}` : 'sem voz')
const imagensScout = computed(() => (props.exame?.scout?.progresso || []).map((p, i) => (p > 0 ? i : -1)).filter(i => i >= 0))
const vistaTopo = ref(null)
const MARCA_PADRAO = { x: 0.2, y: 0.25, w: 0.6, h: 0.5 }
const nomeVista = (i) => ((i ?? 0) % 2 === 0 ? 'AP' : 'Perfil')
function marcacoesIniciais(salvo) {
  if (salvo?.AP || salvo?.Perfil) return { AP: { ...MARCA_PADRAO, ...salvo.AP }, Perfil: { ...MARCA_PADRAO, ...salvo.Perfil } }
  const m = { ...MARCA_PADRAO, ...(salvo || {}) } // formato antigo: uma marcação só
  return { AP: { ...m }, Perfil: { ...m } }
}
const marcacoes = ref(marcacoesIniciais(props.exame?.marcacao))
const marcacao = computed(() => marcacoes.value[nomeVista(vistaTopo.value)])
// Muda a marcação da vista atual; a outra vista recebe só o tamanho (e continua dentro da imagem).
function definirMarcacao(m) {
  const atual = nomeVista(vistaTopo.value), outra = atual === 'AP' ? 'Perfil' : 'AP'
  const o = marcacoes.value[outra]
  marcacoes.value = {
    [atual]: { ...m },
    [outra]: { w: m.w, h: m.h, x: Math.min(o.x, 1 - m.w), y: Math.min(o.y, 1 - m.h) }
  }
  emit('marcacao', JSON.parse(JSON.stringify(marcacoes.value)))
}
// Faixa do scout da vista (AP = scout 1, Perfil = scout 2): o topo da imagem é sempre o ponto mais alto do scout
// (crânio: o End, porque o scout sobe; outras regiões: o Start). Ver coordenadas.js.
const faixaDaVista = (i) => faixaDoScout(props.exame?.scout?.series?.[i ?? 0])
// Calibração de cada vista ({ zero, alturaMm }): a da imagem que carregou (o painel avisa) ou a da preferida.
const calibracoes = reactive({ AP: null, Perfil: null })
const calibDaVista = (vista) => calibracoes[vista] || topogramaExame?.candidatos?.[vista]?.[0]?.calib || null
const faixaScout = computed(() => calibDaVista(nomeVista(vistaTopo.value)))
function aoCalibrar({ vista, calib }) {
  if (!calib || JSON.stringify(calibracoes[vista]) === JSON.stringify(calib)) return
  calibracoes[vista] = calib
  // A imagem mostrada mudou (ex.: a maior ainda não foi enviada): redesenha a marcação a partir do Start/End.
  marcacaoDaSerie()
}
const rotulosMarcacao = computed(() => {
  const f = faixaScout.value
  if (!f) return null
  const local = (y) => formatarLocal(posicaoDoY(y, f))
  return { topo: local(marcacao.value.y), base: local(marcacao.value.y + marcacao.value.h) }
})
// A marcação vira o Start/End da série 1 no sentido do exame: subindo, Start = borda de baixo; descendo, = borda de cima.
function aplicarMarcacaoNaSerie() {
  const r = rotulosMarcacao.value
  const s = seriesData.value[0]
  if (!r || !s) return
  const sobe = sentidoDaFaixa(s.start, s.end) === SOBE
  s.start = sobe ? r.base : r.topo
  s.end = sobe ? r.topo : r.base
}
// Marcação de cada vista a partir do Start/End da série 1 (é o que o protocolo diz; ela só muda se o usuário mexer).
function marcacaoDaSerie() {
  const s = seriesData.value[0]
  if (!s) return
  const novas = {}
  for (const vista of ['AP', 'Perfil']) {
    const f = calibDaVista(vista)
    const atual = marcacoes.value[vista]
    let y1 = f ? yDaPosicao(lerLocal(s.start), f) : null, y2 = f ? yDaPosicao(lerLocal(s.end), f) : null
    if (y1 == null || y2 == null) { novas[vista] = atual; continue }
    if (y1 > y2) [y1, y2] = [y2, y1]
    y1 = Math.min(1, Math.max(0, y1)); y2 = Math.min(1, Math.max(0, y2))
    novas[vista] = y2 - y1 < 0.05 ? atual : { ...atual, y: y1, h: y2 - y1 }
  }
  marcacoes.value = novas
  emit('marcacao', JSON.parse(JSON.stringify(marcacoes.value)))
}
function moverMarcacao(m) {
  definirMarcacao(m)
  aplicarMarcacaoNaSerie()
}
// Start/End digitados (Enter) movem a marcação da vista atual; fora da faixa do scout, ela para na borda.
const yDoLocal = (mm) => yDaPosicao(mm, faixaScout.value)
watch(() => [seriesData.value[0]?.start, seriesData.value[0]?.end], ([ini, fim]) => {
  if (!imagensScout.value.length || ini == null || fim == null) return
  const r = rotulosMarcacao.value
  if (r && [r.topo, r.base].sort().join() === [ini, fim].sort().join()) return
  let y1 = yDoLocal(lerLocal(ini)), y2 = yDoLocal(lerLocal(fim))
  if (y1 == null || y2 == null) return
  if (y1 > y2) [y1, y2] = [y2, y1]
  y1 = Math.min(1, Math.max(0, y1)); y2 = Math.min(1, Math.max(0, y2))
  if (y2 - y1 < 0.05) return
  definirMarcacao({ ...marcacao.value, y: y1, h: y2 - y1 })
})

// ── Show Localizer: ligado mostra o topograma; desligado mostra o Dose Information no lugar ──
const mostrarLocalizador = computed(() => !!functionButtons.find(fb => fb.key === 'showLoc')?.active)

// ── Bolus Tracking ──
// O modal edita uma cópia: Accept aplica, Cancel descarta. A linha de monitoramento (sempre horizontal)
// aparece no topograma com On + Show Localizer, e a altura dela é o Monitor Location.
const bolus = reactive({ ...BOLUS_PADRAO })
const erroBolus = ref('')
const linhaBolus = ref({ x: 0.15, y: 0.5, w: 0.7 })
const mostrarLinhaBolus = computed(() => smartPrepCfg.on && smartPrepCfg.showLocalizer && imagensScout.value.length > 0)
function abrirBolus() {
  Object.assign(bolus, smartPrepCfg)
  erroBolus.value = ''
  showSmartPrepModal.value = true
}
// On liga junto o Show Localizer (a linha de monitoramento); Off bloqueia todas as outras opções.
function alternarBolus() {
  bolus.on = !bolus.on
  bolus.showLocalizer = bolus.on
}
// Auto Minimum Delay: tira 3,5 s do Diagnostic Delay (sem passar de zero); desligado, devolve o que tirou.
const REDUCAO_AUTO_MIN = 3.5
function alternarAutoMinDelay() {
  const atual = Number(bolus.diagnosticDelay) || 0
  if (!bolus.autoMinDelay) {
    bolus.reducaoAuto = Math.min(REDUCAO_AUTO_MIN, atual)
    bolus.diagnosticDelay = (atual - bolus.reducaoAuto).toFixed(1)
  } else {
    bolus.diagnosticDelay = (atual + (bolus.reducaoAuto || 0)).toFixed(1)
    bolus.reducaoAuto = 0
  }
  bolus.autoMinDelay = !bolus.autoMinDelay
}
function aceitarBolus() {
  if (bolus.on && !/^[SI]\s*\d+(\.\d+)?$/i.test(String(bolus.monitorLocation).trim())) {
    erroBolus.value = 'Monitor Location: use S ou I seguido da posição em mm (ex.: I120 ou S35.5).'
    return
  }
  if (bolus.on) bolus.monitorLocation = formatarLocal(lerLocal(bolus.monitorLocation))
  Object.assign(smartPrepCfg, bolus)
  showSmartPrepModal.value = false
  if (mostrarLinhaBolus.value) {
    const y = yDoLocal(lerLocal(smartPrepCfg.monitorLocation))
    if (y == null || y < 0 || y > 1) {
      // Fora da faixa do scout: a linha começa no meio da marcação do exame.
      linhaBolus.value = { ...linhaBolus.value, y: marcacao.value.y + marcacao.value.h / 2 }
      atualizarMonitor()
    } else {
      linhaBolus.value = { ...linhaBolus.value, y }
    }
  }
  emitirBolus()
}
function atualizarMonitor() {
  const f = faixaScout.value
  if (f) smartPrepCfg.monitorLocation = formatarLocal(posicaoDoY(linhaBolus.value.y, f))
}
function moverLinhaBolus(l) {
  linhaBolus.value = l
  atualizarMonitor()
  emitirBolus()
}
function emitirBolus() { emit('bolus', { cfg: { ...smartPrepCfg }, linha: { ...linhaBolus.value } }) }

// ── Breath Hold / Breath Time ──
const respiracaoAtiva = computed(() => !!(voiceCfg.value.autoVoice && voiceCfg.value.breathingLight && voiceCfg.value.timer))
const dicaRespiracao = 'Ligado (S) quando Voice Command, Breathing Light e Timer estão ligados no Voice Lights Timer.'

// ── Caixas editáveis (Enter aceita) ──
const avisoCampo = ref('')
const janelaRecon = ref('400/50')
const reconTypeProt = ref('Standard')

// ── Cine Duration ──
// Tempo dos dados brutos (o vídeo que roda no raio X da aquisição); sem o vídeo, tempo estimado pela série 1.
const rawdataProtocolo = ref(null)
watch(() => editorProtocol.value?.name, async (nome) => {
  const raw = rawdataDoProtocolo(nome || props.exame?.protocolo)
  rawdataProtocolo.value = null
  const info = await infoVideo(raw?.url)
  if (editorProtocol.value?.name === nome) rawdataProtocolo.value = info.ok ? info.duracao : null
}, { immediate: true })
const tempoAquisicao = computed(() => {
  if (rawdataProtocolo.value != null) return rawdataProtocolo.value
  const s = seriesData.value[0]
  return s ? tempoEstimado(Math.abs(lerLocal(s.end) - lerLocal(s.start))) : 0
})
const presetDelay = computed(() => { const d = Number(voiceCfg.value.delay); return Number.isFinite(d) ? d : 3 })
// Cine Duration = dados brutos + Prep Group da 1ª fase (que já inclui o comando de voz e o delay mínimo).
const cineDuration = computed(() => tempoAquisicao.value + prepEfetivo(linhasPrep.value[0]))
const detalheCine = computed(() => {
  const video = rawdataProtocolo.value == null ? `estimado ${tempoAquisicao.value.toFixed(2)}` : `dados brutos ${rawdataProtocolo.value.toFixed(2)}`
  return `${video} + prep ${prepEfetivo(linhasPrep.value[0]).toFixed(1)} (voz ${durVozPre.value.toFixed(1)} + delay mín ${presetDelay.value})`
})

// ── Recons (reconstruções) ──
const protocoloAtual = () => editorProtocol.value?.name || props.exame?.protocolo
const opcoesRecon = computed(() => reconsDoProtocolo(protocoloAtual()))
const fasesProtocolo = computed(() => fasesDoProtocolo(protocoloAtual()).length)
const reconsPorFase = computed(() => fasesDoProtocolo(protocoloAtual()).map(f => ({ fase: f.fase, recons: opcoesRecon.value.filter(r => r.fase === f.fase) })))
const reconsSel = ref([])
// Cada fase precisa de pelo menos uma reconstrução ligada.
const unicaDaFase = (r) => reconsSel.value.includes(r.chave) && opcoesRecon.value.filter(o => o.fase === r.fase && reconsSel.value.includes(o.chave)).length === 1
function definirRecons(salvas, nome) {
  const opcoes = reconsDoProtocolo(nome || props.exame?.protocolo)
  const validas = (salvas || []).filter(c => opcoes.some(o => o.chave === c))
  // Fase sem nenhuma escolhida (ou protocolo novo): liga todas as da fase.
  reconsSel.value = opcoes.filter(o => validas.includes(o.chave) || !opcoes.some(x => x.fase === o.fase && validas.includes(x.chave))).map(o => o.chave)
}
function alternarRecon(chave) {
  const r = opcoesRecon.value.find(o => o.chave === chave)
  if (!r) return
  if (reconsSel.value.includes(chave)) {
    if (!unicaDaFase(r)) reconsSel.value = reconsSel.value.filter(c => c !== chave)
  } else {
    // Mantém a ordem do protocolo (Recon 1, 2, 3).
    reconsSel.value = opcoesRecon.value.map(o => o.chave).filter(c => c === chave || reconsSel.value.includes(c))
  }
}

// ── Scout do protocolo ──
// As posições (Start/End das séries) são contadas a partir do ponto zero (referência anatômica): mudar o tamanho ou o
// sentido do scout não as muda — só muda o quanto do corpo o scout cobre.
function mudarScout(novo) { Object.assign(scoutCfg, novo) }
const textoScoutCfg = computed(() => { const sc = scoutPadrao(scoutCfg.mm, scoutCfg.sentido, scoutCfg.margem); return `${sc.startLoc} → ${sc.endLoc}` })
const textoScoutExame = computed(() => { const s = props.exame?.scout?.series?.[0]; return s ? `${s.startLoc} → ${s.endLoc}` : '' })
function textoScout(p) { const sc = scoutDoProtocolo(p.name); const sentido = p.scoutSentido || sc.sentido; const x = scoutPadrao(p.scoutMm || sc.scoutMm, sentido, sc.margem); return `${x.startLoc} → ${x.endLoc} (${sentido})` }
const dicaScout = 'Scout (topograma) do protocolo: começa um pouco antes do ponto zero, a referência anatômica (60 mm; joelho 100, tornozelo 120), e vai até o tamanho em mm depois dele (mesa de até 1500 mm). Crânio, punho e mão sobem (de baixo para cima); as outras regiões descem. O Start/End das séries não muda: ele é contado a partir do ponto zero.'

// ── Prep Group por fase ──
// Tempo do Start Scan (início da injeção) até o raio X da fase. A 1ª fase de cada Start tem um mínimo:
// áudio do comando de voz + delay mínimo (Preset Delay). Sem contraste vem no mínimo (automático); as fases com
// contraste vêm com os tempos mais comuns (arterial 30 s, portal/venosa 70 s, tardia 300 s).
const durVozPre = ref(0)
watch(() => [voiceCfg.value.autoVoice, voiceCfg.value.pre, voiceCfg.value.idioma], async ([liga, pre, idioma]) => {
  durVozPre.value = 0
  if (liga === false || !pre) return
  const d = await duracaoComando(pre, idioma)
  if (voiceCfg.value.pre === pre && voiceCfg.value.idioma === idioma) durVozPre.value = d || 0
}, { immediate: true, deep: true })
const minimoPrep = computed(() => durVozPre.value + presetDelay.value)
const prepGroups = ref({})
const linhasPrep = computed(() => {
  const fases = fasesDoProtocolo(protocoloAtual()).map(f => f.fase)
  if (fases.length < 2) return [{ chave: fases[0] || '_', primeira: true }]
  // A sem contraste é um Start; as com contraste, o Start seguinte (a 1ª delas também tem o mínimo).
  const com = fases.filter(f => f !== FASE_SEM_CONTRASTE)
  return fases.map(f => ({ chave: f, primeira: f === FASE_SEM_CONTRASTE || f === com[0] }))
})
const prepEfetivo = (l) => {
  if (!l) return minimoPrep.value
  const v = prepGroups.value[l.chave]
  const n = v == null ? null : Number(v)
  return l.primeira ? Math.max(n ?? minimoPrep.value, minimoPrep.value) : (n ?? 0)
}
const textoPrep = (l) => prepEfetivo(l).toFixed(1)
function definirPrep(l, v) { prepGroups.value = { ...prepGroups.value, [l.chave]: Number(v) } }
const validarPrep = (l) => (t) => {
  const r = validarNumero(0, 900, 1)(t)
  if (r.erro) return r
  if (l.primeira && Number(r.valor) < Math.round(minimoPrep.value * 10) / 10) {
    return { erro: `mínimo ${minimoPrep.value.toFixed(1)} s (comando de voz ${durVozPre.value.toFixed(1)} + delay mínimo ${presetDelay.value})` }
  }
  return r
}
function definirPreps(salvos, nome) {
  const fases = fasesDoProtocolo(nome || props.exame?.protocolo).map(f => f.fase)
  const chaves = fases.length < 2 ? [fases[0] || '_'] : fases
  // Sem valor salvo: tempo comum da fase (contraste) ou automático (null = mínimo).
  prepGroups.value = Object.fromEntries(chaves.map(c => [c, salvos?.[c] ?? (fases.length > 1 || c !== '_' ? prepPadraoDaFase(c) : null)]))
}
const prepsParaSalvar = () => Object.fromEntries(linhasPrep.value.map(l => [l.chave, prepGroups.value[l.chave] == null ? null : prepEfetivo(l)]))
const dicaPrep = 'Prep Group: tempo (s) do Start Scan, que marca o início da injeção, até o raio X de cada fase. Mínimo da 1ª fase: comando de voz + delay mínimo (Preset Delay). Tempos comuns: arterial 30, portal/venosa 70, tardia 300. Se não der tempo, a fase entra com o delay mínimo depois da anterior.'
const dicaCine = 'Tempo dos dados brutos (vídeo do raio X na aquisição; sem vídeo, estimado pelo comprimento) + Prep Group da 1ª fase, em segundos.'
const kernelProt = ref('Body Standard')
const opcoesKv = (kv) => (KV_SCOUT.includes(String(kv)) ? KV_SCOUT : [...KV_SCOUT, String(kv)])
function validarLocal(t) {
  const m = /^([SI])\s*(\d+(?:[.,]\d+)?)$/i.exec(String(t).trim())
  if (!m) return { erro: 'use S ou I seguido da posição em mm (ex.: S150 ou I75.5)' }
  const mm = parseFloat(m[2].replace(',', '.'))
  if (mm > 2000) return { erro: 'posição até 2000 mm' }
  return { valor: formatarLocal(m[1].toUpperCase() === 'S' ? mm : -mm) }
}
const validarNumero = (min, max, casas = null) => (t) => {
  const txt = String(t).trim().replace(',', '.')
  const n = Number(txt)
  if (txt === '' || !Number.isFinite(n)) return { erro: 'digite um número' }
  if (n < min || n > max) return { erro: `use um valor entre ${min} e ${max}` }
  return { valor: casas == null ? String(n) : n.toFixed(casas) }
}
function validarJanela(t) {
  const m = /^(\d+)\s*\/\s*(-?\d+)$/.exec(String(t).trim())
  if (!m) return { erro: 'use WW/WL (ex.: 400/50)' }
  return { valor: `${Number(m[1])}/${Number(m[2])}` }
}

function createNewSeries() {
  if (seriesData.value.length >= 4) return
  const last = seriesData.value[seriesData.value.length - 1]
  const lastEnd = parseInt(last.images.split('-')[1]) || 29
  const newStart = lastEnd + 1
  const newEnd = newStart + parseInt(last.noImg) - 1
  seriesData.value.push({ ...last, images: `${newStart}-${newEnd}` })
}

function deleteLastSeries() {
  if (seriesData.value.length <= 1) return
  seriesData.value.pop()
}

function splitSeries() {
  if (seriesData.value.length < 2) return
  const firstEnd = parseInt(seriesData.value[0].images.split('-')[1]) || 29
  for (let i = 1; i < seriesData.value.length; i++) {
    const s = seriesData.value[i]
    const newStart = firstEnd + 1
    s.images = `${newStart}-${newStart + parseInt(s.noImg) - 1}`
  }
}

function recalcImages(idx) {
  const s = seriesData.value[idx]
  const startNum = parseInt(s.images.split('-')[0]) || 1
  s.images = `${startNum}-${startNum + parseInt(s.noImg) - 1}`
}

// ── Modal openers ──────────────────────────────────────────────────────────
function openScanType(idx) { editSeriesIdx.value = idx; showScanTypeModal.value = true }
function openMaControl(idx) { editSeriesIdx.value = idx; showMaModal.value = true }
function openThickness(idx) { editSeriesIdx.value = idx; showThicknessModal.value = true }

function applyScanType() {
  const s = seriesData.value[editSeriesIdx.value]
  if (s) { s.scanType = scanTypeCfg.scanType; s.time = scanTypeCfg.rotationTime }
  showScanTypeModal.value = false
}

function applyMaControl() {
  const s = seriesData.value[editSeriesIdx.value]
  if (s) s.ma = maCfg.manualMa ? String(maCfg.manualRef) : 'Auto'
  showMaModal.value = false
}

function applyThickness() {
  const s = seriesData.value[editSeriesIdx.value]
  if (s) { s.thick = thicknessCfg.helicalThickness; s.interval = thicknessCfg.helicalThickness; s.time = thicknessCfg.rotationTime }
  showThicknessModal.value = false
}
</script>

<style scoped>
.pm-wrapper { --gama-font: 13px; width: 100%; min-height: 100vh; background: #003366; color: #e0e0e0; font-family: Arial, sans-serif; box-sizing: border-box; }

/* LIST VIEW */
.pm-list-view { display: flex; flex-direction: column; width: 100%; height: 100vh; padding: 15px; gap: 15px; background: #003366; box-sizing: border-box; }
.protocol-manager-container { display: flex; gap: 15px; flex-grow: 1; overflow: hidden; }
.side-panel { flex-basis: 350px; flex-shrink: 0; display: flex; flex-direction: column; gap: 10px; background: #0b2c5d; padding: 15px; border-radius: 6px; border: 1px solid #3c6eac; }
.main-panel-manager { flex-grow: 1; display: flex; flex-direction: column; background: #0b2c5d; padding: 15px; border-radius: 6px; overflow-y: auto; border: 1px solid #3c6eac; }
.protocol-tabs-manager { display: flex; border-bottom: 1px solid #3c6eac; margin-bottom: 10px; }
.protocol-tabs-manager button { flex-grow: 1; padding: 10px; font-size: 1em; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; cursor: pointer; border-bottom: none; }
.protocol-tabs-manager button.active { background: #f39c12; color: #000; font-weight: bold; }
.main-panel-manager h3 { text-align: center; color: #f39c12; margin: 0 0 10px; padding-bottom: 10px; border-bottom: 1px solid #3c6eac; font-size: 1.2em; }
#protocol-details-view p { margin: 8px 0; font-size: .9em; display: flex; justify-content: space-between; border-bottom: 1px solid #3c6eac; padding-bottom: 4px; }
#protocol-details-view p strong { color: #f39c12; }
#protocol-details-view .service-desc-view { text-align: left; }
#protocol-details-view .service-desc-view h4 { color: #f39c12; margin: 0 0 10px; font-size: 1.05em; }
#protocol-details-view .service-desc-view strong { display: block; color: #f39c12; margin-bottom: 6px; }
#protocol-details-view .service-desc-view p { display: block; margin: 0 0 10px; border: none; padding: 0; line-height: 1.55; text-align: left; }
.protocol-list-container-manager { flex-grow: 1; background: #003366; border: 1px solid #3c6eac; border-radius: 5px; padding: 5px; overflow-y: auto; }
#protocol-list-manager { list-style: none; padding: 0; margin: 0; }
#protocol-list-manager li { padding: 12px 14px; border-bottom: 1px solid #3c6eac; cursor: pointer; transition: background .2s; font-size: 1em; color: #e0e0e0; }
#protocol-list-manager li:hover { background: #1c4e8c; }
#protocol-list-manager li.selected { background: #f39c12; color: #000; font-weight: bold; }
.mgmt-buttons { display: flex; gap: 15px; justify-content: flex-end; padding-top: 15px; border-top: 1px solid #3c6eac; }
.mgmt-buttons button { padding: 10px 20px; font-size: 1em; border-radius: 5px; border: none; background: #3c6eac; color: #fff; cursor: pointer; transition: background .2s; }
.mgmt-buttons button:hover:not(:disabled) { background: #5c8ebc; }
.mgmt-buttons button:disabled { background: #555; cursor: not-allowed; color: #bbb; }
.mgmt-buttons .btn-delete { background: #dc3545; }
.mgmt-buttons .btn-delete:hover:not(:disabled) { background: #c82333; }
.mgmt-buttons .cancel { background: #dc3545; }
.mgmt-buttons .cancel:hover { background: #c82333; }
.mgmt-buttons .nota-salvar { margin: 0 auto 0 0; align-self: center; max-width: 520px; color: #aac4e6; font-size: var(--gama-font, 13px); line-height: 1.35; }
.mgmt-buttons .btn-restaurar { background: #6c4a00; border: 1px solid #f39c12; }
.mgmt-buttons .btn-restaurar:hover:not(:disabled) { background: #8a5f00; }
.mgmt-buttons .btn-restaurar:disabled { border-color: transparent; }
.marca-editado { color: #f39c12; font-size: .85em; font-weight: normal; }
#protocol-list-manager li.selected .marca-editado { color: #000; }
.modal-restaurado { max-width: 480px; }
.modal-restaurado p { line-height: 1.45; }
.aviso-educacional { background: rgba(243,156,18,.15); border: 1px solid #f39c12; border-radius: 6px; padding: 10px; }

/* EDITOR VIEW */
.pm-wrapper.modo-exame { min-height: 0; height: 100%; overflow-y: auto; }
.modo-exame .protocol-editor-container { min-height: 100%; overflow: visible; }
.modo-exame .bottom-actions-area { position: sticky; bottom: 0; z-index: 5; box-shadow: 0 -6px 12px rgba(0,0,0,.35); }
.protocol-editor-container { background: #003366; padding: 8px; display: flex; flex-direction: column; gap: 8px; width: 100%; min-height: 100vh; box-sizing: border-box; overflow-y: auto; color: white; }
.rodape-rotulo { color: #aac4e6; white-space: nowrap; }
.rodape-valor { flex: 1; min-width: 0; color: #f39c12; font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.center-controls-wrapper { justify-content: space-between; }
.function-buttons-area { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.function-buttons-area .toggle-button { margin: 0; min-height: 40px; font-size: 12px; background: #1c4e8c; color: white; border: 1px solid #3c6eac; border-radius: 5px; padding: 4px; text-align: center; cursor: pointer; transition: background .2s; }
.function-buttons-area .toggle-button.active { background: #f39c12; color: black; font-weight: bold; }
.printer-setup-area { background: rgba(0,0,0,.2); padding: 8px; text-align: center; border-radius: 4px; border: 1px solid #3c6eac; }
.printer-setup-area strong { color: #f39c12; margin-left: 5px; }
.smart-prep-button { min-height: 40px; background: #1c4e8c; color: #fff; border: 1px solid #3c6eac; border-radius: 4px; padding: 6px 15px; cursor: pointer; font-weight: bold; transition: background .2s; }
.smart-prep-button:hover { background: #2c5e9c; }
.smart-prep-button.ativo { background: #f39c12; color: #000; }
.smart-prep-button.ativo:hover { background: #e67e22; }
.estado-bolus { margin-left: 6px; padding: 1px 6px; border-radius: 3px; background: rgba(0,0,0,.25); font-size: 11px; }
.pm-wrapper select option { background: #0b2c5d; color: #fff; }
.dica-campo { margin: 6px 2px 0; font-size: 12px; color: #aac4e6; }
.dica-campo kbd { padding: 0 4px; border: 1px solid #5c8ebc; border-radius: 3px; background: #0b2c5d; font-family: inherit; }
.aviso-campo { color: #ffb3b3; font-weight: bold; }
.estado-resp { color: #9aa9bd; }
.estado-resp.ligado { color: #f39c12; }
.recons-lista { display: flex; flex-direction: column; gap: 4px; margin-top: 4px; }
.recons-fase { color: #aac4e6; font-size: 11px; text-align: left; margin-top: 2px; }
.prep-fases { min-width: 0; grid-column: span 2; }
.scout-linha { display: flex; gap: 6px; justify-content: center; align-items: center; }
.scout-linha .data-pair-value { width: 72px; }
.sentido-btn { padding: 6px 10px; background: #1c4e8c; color: #fff; border: 1px solid #5c8ebc; border-radius: 4px; cursor: pointer; font-size: var(--gama-font, 13px); white-space: nowrap; }
.sentido-btn:disabled { opacity: .6; cursor: not-allowed; }
.prep-fase { display: flex; align-items: center; gap: 6px; justify-content: center; margin-top: 4px; }
.prep-fase .fase-nome { color: #cfe0f5; font-size: 12px; white-space: nowrap; width: 90px; text-align: right; }
.prep-fase .data-pair-value { width: 72px; flex: 0 0 auto; }
.prep-fase .fase-min { color: #8aa0bd; font-size: 11px; white-space: nowrap; width: 100px; text-align: left; }
.recons-lista .toggle-btn { width: 100%; display: block; margin: 0; padding: 4px 8px; background: rgba(0,0,0,.25); color: #fff; border: 1px solid rgba(255,255,255,.25); border-radius: 4px; cursor: pointer; font-size: var(--gama-font, 13px); }
.recons-lista .toggle-btn.active { background: #f39c12; color: #000; font-weight: bold; border-color: #f39c12; }
.recons-lista .toggle-btn:disabled { cursor: not-allowed; opacity: .85; }
.cine-detalhe { display: block; margin-top: 2px; color: #8aa0bd; font-size: 11px; }
.nota-bolus { margin: 8px 0 0; color: #aac4e6; font-size: .9em; line-height: 1.4; }
.modal-acoes { display: flex; justify-content: center; gap: 10px; margin-top: 16px; }
.toggle-button:disabled, .toggle-button:disabled:hover { opacity: .4; cursor: not-allowed; background: #1c4e8c; }
.input-group input:disabled { opacity: .45; cursor: not-allowed; }
.dose-info-area { text-align: center; justify-content: space-between; }
.dose-compacta { display: flex; justify-content: space-around; gap: 8px; flex-wrap: wrap; padding: 6px; border-top: 1px solid #3c6eac; border-bottom: 1px solid #3c6eac; color: #aac4e6; }
.dose-compacta strong { color: #f39c12; }
.dose-item { display: flex; justify-content: space-between; }
.dose-item strong { color: #f39c12; }
.dose-info-area p { margin: 0; border-top: 1px solid #3c6eac; padding-top: 8px; }
.dose-info-area small { font-size: var(--gama-font, 13px); color: #ccc; }
.technical-table-area { background: rgba(11,44,93,.5); padding: 8px; border-radius: 6px; overflow-x: auto; border: 1px solid #3c6eac; }
.technical-table-area table { width: 100%; border-collapse: collapse; font-size: .9em; text-align: center; }
.technical-table-area th { background: #0b2c5d; padding: 10px; white-space: nowrap; border: 1px solid #3c6eac; color: white; font-weight: bold; }
.technical-table-area td { background: #1c4e8c; padding: 2px; border: 1px solid #3c6eac; vertical-align: middle; }
.technical-table-area td input, .technical-table-area td select { width: 98%; background: transparent; border: none; color: white; text-align: center; padding: 8px 2px; font-size: 1em; appearance: none; }
.technical-table-area td button { width: 98%; background: #f39c12; border: 1px solid #3c6eac; color: black; text-align: center; padding: 8px 2px; font-size: 1em; cursor: pointer; border-radius: 3px; }
.split-button-container { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.split-button-container button { background: #f39c12; color: black; border: none; border-radius: 3px; padding: 2px 8px; font-size: .8em; cursor: pointer; }
.split-button-container button:disabled { background: #555; cursor: not-allowed; }
.icon-tabs-container { border: 1px solid #3c6eac; border-radius: 6px; }
.icon-tabs-buttons { display: flex; justify-content: space-around; background: #0b2c5d; border-radius: 6px 6px 0 0; padding: 5px; }
.icon-tabs-buttons button { background: #1c4e8c; color: white; border: 1px solid #3c6eac; width: 60px; height: 60px; border-radius: 50%; padding: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.icon-tabs-buttons button img { width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.icon-tabs-buttons button.active { background: #f39c12; color: black; }
.icon-tabs-content { padding: 15px; background: rgba(11,44,93,.5); }
.icon-tab-pane { display: none; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; }
.icon-tab-pane.active { display: grid; }
.data-pair { text-align: center; }
.data-pair-label { font-size: var(--gama-font, 13px); color: #ccc; }
.data-pair-value { font-size: 1.1em; color: #f39c12; font-weight: bold; display: block; margin-top: 5px; }
.icon-tab-pane input, .icon-tab-pane select { background: #1c4e8c; border: 1px solid #3c6eac; color: white; border-radius: 4px; padding: 5px; text-align: center; width: 100%; margin-top: 5px; }
.icon-tab-pane button { background: #f39c12; border: 1px solid #3c6eac; color: black; border-radius: 4px; padding: 5px; width: 100%; margin-top: 5px; cursor: pointer; }
.bottom-actions-area { margin-top: auto; display: flex; gap: 15px; background: #0b2c5d; padding: 10px; border-radius: 6px; justify-content: space-between; border: 1px solid #3c6eac; }
.bottom-actions-area div { display: flex; gap: 10px; }
.bottom-actions-area button { background: #3c6eac; color: white; border: 1px solid #5c8ebc; border-radius: 5px; padding: 10px 15px; font-size: .9em; cursor: pointer; }
.bottom-actions-area button:hover:not(:disabled) { background: #5c8ebc; }
.bottom-actions-area button:disabled { background: #555; cursor: not-allowed; color: #999; }
.bottom-actions-area .toggle-btn { background: rgba(0,0,0,.25); border: 1px solid rgba(255,255,255,.2); }
.bottom-actions-area .toggle-btn.active { background: #f39c12; color: black; font-weight: bold; }
.bottom-actions-area .toggle-btn.active:hover:not(:disabled) { background: #e08e0b; }
.bottom-actions-area .cancel { background: #dc3545; }
.bottom-actions-area .accept { background: #f39c12; color: black; font-weight: bold; }

/* MODALS */
.modal { display: flex; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,.7); z-index: 1000; align-items: center; justify-content: center; }
.modal-content { background: #0b2c5d; color: white; padding: 30px; border-radius: 8px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,.5); border: 2px solid #f39c12; max-width: 90%; max-height: 90vh; overflow-y: auto; }
.modal-content h3 { margin-bottom: 20px; color: #f39c12; }
.modal-content > button, .modal-content .btn-modal { background: #f39c12; color: black; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; margin: 5px; }
.modal-grid { display: grid; gap: 15px; margin: 20px 0; }
.modal-section { background: rgba(28,78,140,.3); padding: 15px; border-radius: 6px; border: 1px solid #3c6eac; margin: 10px 0; }
.modal-section h4 { color: #f39c12; margin-bottom: 10px; font-size: 1.1em; }
.toggle-button { display: inline-block; background: #1c4e8c; color: white; border: 1px solid #3c6eac; border-radius: 4px; padding: 8px 12px; margin: 3px; cursor: pointer; transition: all .2s; font-size: .9em; user-select: none; }
.toggle-button.active { background: #f39c12; color: black; font-weight: bold; }
.toggle-button:hover { background: #2c5e9c; }
.toggle-button.active:hover { background: #e67e22; }
.increment-controls { display: flex; align-items: center; gap: 5px; justify-content: center; }
.increment-btn { background: #f39c12; color: black; border: 1px solid #3c6eac; border-radius: 3px; width: 25px; height: 25px; cursor: pointer; font-weight: bold; display: flex; align-items: center; justify-content: center; }
.modal-input { background: #1c4e8c; border: 1px solid #3c6eac; color: white; border-radius: 4px; padding: 5px; text-align: center; width: 80px; }
.divider { border-bottom: 2px solid #3c6eac; margin: 20px 0; }
.modal-row { display: flex; gap: 15px; align-items: center; margin: 10px 0; flex-wrap: wrap; justify-content: center; }
.modal-column { flex: 1; text-align: left; }
.modal-column.right { text-align: right; }
.input-group { display: flex; flex-direction: column; align-items: center; gap: 5px; margin: 10px; }
.input-group label { font-size: .9em; color: #ccc; }
.input-group input { background: #1c4e8c; border: 1px solid #3c6eac; color: white; border-radius: 4px; padding: 5px; text-align: center; width: 100px; }
</style>
