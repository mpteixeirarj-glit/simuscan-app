// ─────────────────────────────────────────────────────────────────────────────
// SimuScan — versão e histórico de mudanças (FONTE ÚNICA)
//
// Formato: vGRANDE.MÉDIA.PEQUENA   (ex.: v1.1.2)
//   • PEQUENA → correção, ajuste visual, texto             v0.11.0 → v0.11.1
//   • MÉDIA   → recurso ou tela nova, melhoria visível      v0.11.1 → v0.12.0  (pequena volta a 0)
//   • GRANDE  → console/sistema novo, mudança de estrutura  v0.12.0 → v1.0.0   (média e pequena voltam a 0)
// Os números não "viram" em 10: depois de v0.9.0 vem v0.10.0.
//
// REGRA: toda mudança entregue ganha versão nova E uma entrada NO TOPO de
// NOVIDADES (o build falha se APP_VERSION ≠ NOVIDADES[0].versao — ver
// scripts/checar-versao.mjs). Aparece em /#/novidades ("Novidades e versões").
// `antiga` = número no formato anterior (v.Milhar.Centena.Dezena.Unidade.Décimos),
// só nas versões publicadas antes de 01/12/2026.
//
// Cada item: { tipo, texto } — um item por mudança que quem usa consegue
// perceber, em linguagem simples. Tipos:
//   Simulação → comportamento do equipamento simulado (scan, calibração, recon…)
//   Conteúdo  → conteúdo didático (protocolos, textos, imagens de posicionamento…)
//   Novo      → tela ou recurso novo
//   Correção  → algo que estava errado e foi consertado
//   Visual    → aparência, layout, responsividade
// ─────────────────────────────────────────────────────────────────────────────

export const APP_VERSION = 'v0.34.2'

export const TIPOS = ['Simulação', 'Conteúdo', 'Novo', 'Correção', 'Visual']

export const NOVIDADES = [
  {
    versao: 'v0.34.2', data: '2026-12-18', titulo: "Scout maior no joelho e no tornozelo",
    itens: [
      { tipo: 'Simulação', texto: "O scout do joelho e do TAGT começa 100 mm antes do ponto zero (S100.00 → I350.00) e pega 5 cm acima da patela; o exame vai de S87.00 a I91.00." },
      { tipo: 'Simulação', texto: "O scout do tornozelo começa 120 mm antes do ponto zero (S120.00 → I350.00) e pega 10 cm acima da articulação; o exame vai de S108.00 a I42.00." },
      { tipo: 'Correção', texto: "A dica do scout no Protocol Manager agora diz que punho e mão também sobem, como o crânio." }
    ]
  },
  {
    versao: 'v0.34.1', data: '2026-12-18', titulo: "Next Series funcionando e sem Return repetido",
    itens: [
      { tipo: 'Correção', texto: "Next Series agora funciona: vai para a próxima janela do exame (Topograma → aquisição do scout; protocolo do exame → aquisição das imagens)." },
      { tipo: 'Correção', texto: "Saiu o botão Return onde já existe o Prior Series (Topograma, aquisição do scout e aquisição das imagens): um botão só para voltar." },
      { tipo: 'Visual', texto: "Prior Series e Next Series ficam lado a lado, Prior à esquerda e Next à direita, em todas as telas." }
    ]
  },
  {
    versao: 'v0.34.0', data: '2026-12-18', titulo: "Gama: limites anatômicos de cada exame",
    itens: [
      { tipo: 'Conteúdo', texto: "Cada protocolo agora começa e termina na anatomia certa: ex.: tórax dos ápices até abaixo das adrenais (S18.00 → I276.00), abdome e pelve das cúpulas diafragmáticas até abaixo da sínfise púbica, coluna cervical da base do crânio até T1." },
      { tipo: 'Conteúdo', texto: "Face, órbitas, mastoides, ATM, hipófise, angio de crânio, colunas, angio TEP, coronárias, aorta, pelve, membros e corpo inteiro com limites próprios; o TAGT segue o joelho." },
      { tipo: 'Simulação', texto: "A marcação inicial no topograma do protocolo do exame mostra esses limites, contados a partir do ponto zero de cada região." }
    ]
  },
  {
    versao: 'v0.33.1', data: '2026-12-18', titulo: "Scout de punho e mão sobe",
    itens: [
      { tipo: 'Simulação', texto: "Punho e mão: o scout agora sobe, do antebraço até os dedos (I60.00 → S350.00), e a imagem aparece de baixo para cima." },
      { tipo: 'Conteúdo', texto: "Mão: a marcação inicial do exame vai da palma em direção aos dedos (S23.00 → S138.00), contada a partir do processo estiloide do rádio." }
    ]
  },
  {
    versao: 'v0.33.0', data: '2026-12-18', titulo: "Gama: Prior Series e scout inteiro",
    itens: [
      { tipo: 'Novo', texto: "Prior Series agora funciona: volta para a janela anterior em todo o exame (Topograma → seleção de protocolos; aquisição do scout → Topograma; protocolo do exame → aquisição do scout; aquisição das imagens → protocolo do exame), mantendo o que já foi feito." },
      { tipo: 'Correção', texto: "O scout aparece sempre inteiro depois de adquirido; nenhuma parte da imagem fica cortada." },
      { tipo: 'Visual', texto: "Saiu a linha amarela do ponto zero do topograma." },
      { tipo: 'Correção', texto: "Cancel do Topograma também desfaz o que foi mudado só naquele exame." }
    ]
  },
  {
    versao: 'v0.32.0', data: '2026-12-17', titulo: "Gama: ponto zero anatômico no scout",
    itens: [
      { tipo: 'Simulação', texto: "Ponto zero = referência anatômica onde a mesa é zerada, como no equipamento: linha OM no crânio, fúrcula esternal no tórax, apêndice xifoide no abdome, crista ilíaca na pelve, e assim por diante." },
      { tipo: 'Simulação', texto: "O scout começa 60 mm antes do ponto zero e termina no tamanho do protocolo depois dele: crânio I60.00 → S300.00 (sobe e pega a ponta do queixo); tórax S60.00 → I500.00 (desce)." },
      { tipo: 'Visual', texto: "O topograma mostra uma linha amarela no ponto zero, e só a parte que o scout varreu aparece; o resto fica preto." },
      { tipo: 'Conteúdo', texto: "Crânio: o exame vai de logo abaixo da base do crânio a 3 mm acima da calota (I24.00 → S118.00), contado a partir da linha OM." },
      { tipo: 'Simulação', texto: "S é sempre para a cabeça e I sempre para os pés; mudar o tamanho ou o sentido do scout não muda o Start/End do exame." },
      { tipo: 'Novo', texto: "Scout e Protocol Manager mostram o ponto zero de cada protocolo." }
    ]
  },
  {
    versao: 'v0.31.0', data: '2026-12-17', titulo: "Gama: scout no sentido certo e protocolo único",
    itens: [
      { tipo: 'Simulação', texto: "Scout do crânio agora sobe: começa no ponto zero, embaixo, e vai até S300.00; a imagem aparece de baixo para cima. As outras regiões continuam descendo." },
      { tipo: 'Simulação', texto: "O sentido do scout segue o protocolo: se o Start/End for invertido, o scout e a imagem seguem o que estiver lá." },
      { tipo: 'Conteúdo', texto: "Crânio: a marcação inicial do exame começa logo abaixo da base do crânio e termina 3 mm acima da calota (S114.00 → S291.00)." },
      { tipo: 'Correção', texto: "Protocol Manager e exame simulado agora mostram os mesmos parâmetros (antes diferiam em Anatomical Reference, Auto Store e Start/End)." },
      { tipo: 'Correção', texto: "O que é editado no Protocol Manager é salvo e vale no exame, incluindo Recon Type, Kernel, Window, Auto Scan e Priority Recon, que não eram salvos." },
      { tipo: 'Correção', texto: "O que é mudado durante o exame simulado vale só naquele exame: ao terminar (End Exam) ou cancelar, tudo volta ao protocolo, inclusive o comando de voz." },
      { tipo: 'Novo', texto: "Protocol Manager, aba de preparo: tamanho e sentido do scout (↑ Sobe / ↓ Desce); mudar leva o Start/End junto, na mesma anatomia." }
    ]
  },
  {
    versao: 'v0.30.1', data: '2026-12-17', titulo: "Atualização de segurança das bibliotecas",
    itens: [
      { tipo: 'Correção', texto: "Bibliotecas do SimuScan atualizadas (Firebase 13, Vue, Vite e outras), sem nenhum alerta de segurança conhecido. O simulador funciona igual." }
    ]
  },
  {
    versao: 'v0.30.0', data: '2026-12-15', titulo: "Gama: Prep Group de cada fase do exame",
    itens: [
      { tipo: 'Simulação', texto: "Prep Group agora é o tempo do Start Scan (início da injeção) até o raio X de cada fase, um para cada fase do exame." },
      { tipo: 'Conteúdo', texto: "Fases com contraste já vêm com os tempos mais comuns: arterial 30 s, portal/venosa 70 s e tardia 300 s." },
      { tipo: 'Simulação', texto: "Fase sem contraste: o Prep Group é automático, a soma do comando de voz com o delay mínimo (Preset Delay, padrão 3 s); valor menor que o mínimo é recusado com o motivo." },
      { tipo: 'Simulação', texto: "Se o tempo de uma fase não der depois da anterior, ela entra com o delay mínimo; a tela avisa \"minimum delay\"." },
      { tipo: 'Visual', texto: "Abaixo do vídeo, a contagem até o raio X de cada série, com o Prep Group; More Info mostra o Prep Group e o delay de cada série." },
      { tipo: 'Correção', texto: "Saiu a caixa Phase Delay: o tempo das fases fica só no Prep Group, como no equipamento. Cine Duration = dados brutos + Prep Group da 1ª fase." }
    ]
  },
  {
    versao: 'v0.29.0', data: '2026-12-15', titulo: "Gama: dados brutos, reconstruções e várias fases na aquisição",
    itens: [
      { tipo: 'Correção', texto: "Aquisição do exame: as imagens não aparecem mais antes do Start Scan, como o topograma no scout." },
      { tipo: 'Simulação', texto: "No raio X roda o vídeo de dados brutos (poucos cortes); o tempo de exposição é a duração dele, e ele só começa quando o comando de voz termina." },
      { tipo: 'Simulação', texto: "3 s depois do raio X, as reconstruções rodam uma depois da outra, com 1,5 s entre elas, cada uma com barra de porcentagem e \"imagem X de N\", como no Retro Recon." },
      { tipo: 'Novo', texto: "Protocolo do exame: lista Recons na aba de reconstrução para escolher quais reconstruções rodam (até 3 por fase; ex.: Mediastino e Pulmão)." },
      { tipo: 'Simulação', texto: "Exames com várias fases: a fase sem contraste tem o seu Start; as fases com contraste vêm juntas no Start seguinte, com os dados brutos de cada fase em sequência e depois as reconstruções de cada fase." },
      { tipo: 'Novo', texto: "Protocolo do exame: Phase Delay na aba de preparo, para somar tempo antes de cada fase com contraste (a 1ª entra após o Preset Delay; as outras, após o atraso mínimo de 2,5 s)." },
      { tipo: 'Visual', texto: "Depois do exame, as abas de cada reconstrução mostram uma imagem do meio da série; o botão ▶ saiu (o \"play\" é o Start Scan)." },
      { tipo: 'Conteúdo', texto: "Vídeos de dados brutos ainda não enviados mostram \"Vídeo em produção\" e usam um tempo estimado." }
    ]
  },
  {
    versao: 'v0.28.0', data: '2026-12-15', titulo: "Gama: aquisição das imagens do exame",
    itens: [
      { tipo: 'Novo', texto: "Gama: o Accept do protocolo do exame abre a nova tela de aquisição das imagens, no mesmo formato da aquisição do scout." },
      { tipo: 'Simulação', texto: "Durante o raio X, o painel Axial Images mostra o vídeo dos cortes axiais do exame; o tempo de exposição é a duração do vídeo." },
      { tipo: 'Simulação', texto: "Cada série segue os parâmetros do protocolo do exame (Scan Type, Start, End, espessura, kV, mA, comando de voz, Preset Delay e Prep Group)." },
      { tipo: 'Simulação', texto: "Exames com várias fases (ex.: urografia sem contraste, portal e tardia) fazem uma série por fase; com Auto Scan ligado elas seguem sozinhas, senão cada uma espera o Start Scan." },
      { tipo: 'Novo', texto: "Depois da aquisição, abas para rever cada série e janela (ex.: mediastino e pulmão) e o botão ▶ para rever os cortes." },
      { tipo: 'Simulação', texto: "Pause congela o raio X, os cortes e o Delay Timer; Return volta ao protocolo do exame com as séries como estavam." },
      { tipo: 'Conteúdo', texto: "Protocolos ainda sem vídeo mostram \"Vídeo em produção\" e usam um tempo estimado pelo comprimento do exame." }
    ]
  },
  {
    versao: 'v0.27.0', data: '2026-12-14', titulo: "Gama: scout de cada protocolo, voz opcional e topograma maior",
    itens: [
      { tipo: 'Conteúdo', texto: "Scout (topograma): todo scout começa em 0.0 mm e vai até o fim da estrutura de cada protocolo, ex.: crânio 300 mm, face e seios 250, pescoço e cervical 400, tórax 500, abdome e pelve 500, TX ABD PELVE 750, MMII 1200, corpo inteiro 1500. O Protocol Manager mostra o tamanho do scout de cada protocolo." },
      { tipo: 'Simulação', texto: "O comando de voz não é mais obrigatório para fazer o scout: sem aviso e sem bloqueio. Os protocolos de tronco (tórax, abdome, pelve, colunas dorsal e lombar, angios, cardíacos e outros) já vêm com Inspiration / Breathe; os demais vêm sem voz." },
      { tipo: 'Simulação', texto: "Scout maior que o do protocolo: o topograma passa a mostrar uma imagem maior, de acordo com o novo tamanho (ex.: crânio esticado até 450 mm mostra crânio e cervical). Vale só naquele exame." },
      { tipo: 'Simulação', texto: "A mesa vai até 1500 mm: Start e End do scout não passam disso, e o scout mais longo leva 15 s. Start, End e mA da grade do Scout só aceitam a edição com Enter." }
    ]
  },
  {
    versao: 'v0.26.0', data: '2026-12-14', titulo: "Gama: dica em todos os botões",
    itens: [
      { tipo: 'Conteúdo', texto: "Console Gama: todos os botões agora têm uma dica ao passar o mouse, com a tradução do nome em inglês e o que o botão faz. Ex.: Auto Store (armazenamento automático), Priority Recon (reconstrução prioritária), Dose Modulation (modulação de dose)." },
      { tipo: 'Conteúdo', texto: "As opções dos quadros também ganharam dica: tipos de aquisição (Axial, Helical, Cine, Cardiac), tempos de rotação, espessura, pitch, opções do Bolus Tracking, do mA Control e do comando de voz." },
      { tipo: 'Visual', texto: "As dicas da barra inferior do console agora quebram em mais de uma linha, para não sair da tela." }
    ]
  },
  {
    versao: 'v0.25.0', data: '2026-12-13', titulo: "Gama: Preset Delay, Cine Duration e Bolus Tracking no padrão",
    itens: [
      { tipo: 'Correção', texto: "Aquisição do scout: ao terminar o último scout, o protocolo do exame abre na hora (antes havia uma espera de 4 s)." },
      { tipo: 'Simulação', texto: "Preset Delay Time (Voice Command & Breathing Lights) agora vale 3 s por padrão e é a espera entre o comando de voz Pre e o raio X. O topograma já usa esse tempo, que entra no Delay Timer, no tempo total e no More Info. A caixa só aceita a edição com Enter." },
      { tipo: 'Simulação', texto: "Protocolo do exame: Cine Duration mostra o tempo exato do vídeo da aquisição do protocolo, somado ao Prep Group (segundos) e ao Preset Delay, com o detalhe da conta embaixo." },
      { tipo: 'Simulação', texto: "Bolus Tracking: ligar On já ativa o Show Localizer. Auto Minimum Delay diminui 3,5 s do Diagnostic Delay, e desligá-lo devolve o tempo." },
      { tipo: 'Correção', texto: "Bolus Tracking e Recon Options (Retro Recon): o Enter aceita só a caixa, com borda laranja, sem fechar o quadro. O quadro fecha com Accept/OK ou Cancel." }
    ]
  },
  {
    versao: 'v0.24.1', data: '2026-12-13', titulo: "Gama: Retro Recon com Auto View corrigido e lista completa",
    itens: [
      { tipo: 'Correção', texto: "Retro Recon: com Auto View On, o aviso de recon finalizada não aparece mais. Se o vídeo ainda estiver carregando, o Recon espera ele carregar e mostra a reconstrução." },
      { tipo: 'Visual', texto: "Retro Recon: o botão Retro (Y/N) virou a primeira coluna da tabela, ao lado do Scan Type, e o Auto View (On/Off) foi para a coluna ao lado do Graphic Retro." },
      { tipo: 'Visual', texto: "Lista do Retro Recon: a tabela de exames mostra quantas linhas couberem na tela (antes eram só 8)." }
    ]
  },
  {
    versao: 'v0.24.0', data: '2026-12-13', titulo: "Gama: Retro Recon no padrão, com Recon, Auto View e Graphic Retro",
    itens: [
      { tipo: 'Simulação', texto: "Retro Recon: o botão Retro vem desligado (N). Desligado, só Quit e List Exams funcionam. Ligado (Y), libera a edição dos parâmetros, Auto View, Graphic Retro e o botão Recon." },
      { tipo: 'Simulação', texto: "Retro Recon: as caixas de texto (Retro Start/End, Gantry Tilt, DFOV, R/L e A/P Center, Anatomical Reference e Series Description) só aceitam a edição depois do Enter, com borda laranja tracejada enquanto há edição pendente. Valor inválido mostra o motivo." },
      { tipo: 'Novo', texto: "Retro Recon: Graphic Retro ligado mostra um círculo sobre a imagem, que pode ser arrastado e ter o tamanho mudado pela alça." },
      { tipo: 'Simulação', texto: "Retro Recon: o botão Play agora se chama Recon e simula a reconstrução, com barra de progresso e a contagem de imagens." },
      { tipo: 'Simulação', texto: "Retro Recon: Auto View vem Off e alterna entre Off e On. Off mostra só a imagem parada e, no fim, um aviso de recon finalizada. On mostra o vídeo rodando durante a reconstrução até o fim." },
      { tipo: 'Visual', texto: "Retro Recon: a parte de cima segue o padrão das outras telas do exame (mesa, dados do exame e imagem do mesmo tamanho), com o botão Recon maior, centralizado logo abaixo da imagem." },
      { tipo: 'Simulação', texto: "Retro Recon: SFOV virou uma lista com as mesmas opções do protocolo e já vem de acordo com o exame (Head no crânio, Large Body no tórax e abdome, Medium Body nas colunas, Small Body nos membros inferiores)." },
      { tipo: 'Simulação', texto: "Retro Recon: Recon Options agora tem os filtros do Recon Type e os Kernels do protocolo, com OK e Cancel. O exame de tórax escolhe o vídeo pela série (mediastino ou pulmão), e o abdome com contraste pela fase (sem contraste, portal ou tardia)." },
      { tipo: 'Correção', texto: "Lista do Retro Recon: a coluna EXAM mostra a descrição do exame (Crânio, Face, Tórax…) no lugar do número." }
    ]
  },
  {
    versao: 'v0.23.2', data: '2026-12-13', titulo: "Gama: vídeos de exame com os nomes novos e ligados aos protocolos",
    itens: [
      { tipo: 'Correção', texto: "Retro Recon: os vídeos de crânio, face, tórax e abdome com e sem contraste voltam a tocar. Eles foram publicados com nomes novos, e a tela ainda procurava os nomes antigos." },
      { tipo: 'Conteúdo', texto: "Os 13 vídeos de exame estão ligados aos protocolos que eles cobrem (crânio, seios da face, face, angio de crânio, tórax, coronárias, abdome e pelve, tórax-abdome-pelve, urografia e enterografia), prontos para a futura página de aquisição de imagens." }
    ]
  },
  {
    versao: 'v0.23.1', data: '2026-12-13', titulo: "Gama: marcação do topograma com posição própria no AP e no Perfil",
    itens: [
      { tipo: 'Simulação', texto: "Protocolo do exame: a marcação do exame tem posição própria no AP e no Perfil. Só o tamanho é replicado: mudar o tamanho numa vista muda na outra, mas mover numa vista não mexe na outra." },
      { tipo: 'Simulação', texto: "O Start e o End da série 1 seguem a marcação que foi mexida por último. Start/End digitados movem a marcação da vista que está na tela." }
    ]
  },
  {
    versao: 'v0.23.0', data: '2026-12-13', titulo: "Gama: protocolo do exame com Bolus Tracking, Show Localizer e Enter",
    itens: [
      { tipo: 'Correção', texto: "Protocolo do exame: as opções da lista SFOV apareciam em branco e só ficavam legíveis com o mouse por cima." },
      { tipo: 'Visual', texto: "mA Control: os botões OK, Cancel e Reset agora seguem o padrão dos outros quadros." },
      { tipo: 'Simulação', texto: "As caixas de texto do protocolo (Start, End, No. Img, Interval, Tilt, Time, Prep Group e Window) só aceitam a edição depois do Enter, como no equipamento. Esc ou sair do campo desfaz, e um valor inválido mostra o motivo. Start e End digitados também movem a marcação no topograma." },
      { tipo: 'Simulação', texto: "kV agora é uma lista com 100, 120 e 140 kV." },
      { tipo: 'Simulação', texto: "Show Localizer vem ligado e mostra o topograma. Desligado, o topograma sai e o Dose Information aparece no lugar." },
      { tipo: 'Novo', texto: "Bolus Tracking começa desligado. No quadro, as opções só ficam disponíveis com On ligado. Com On e Show Localizer, aparece no topograma uma linha de monitoramento sempre horizontal, que pode ser movida e ter o comprimento mudado. A altura dela é o Monitor Location." },
      { tipo: 'Simulação', texto: "Breath Hold e Breath Time ficam em S quando Voice Command, Breathing Light e Timer estão ligados no Voice Lights Timer, e em N quando algum deles está desligado." }
    ]
  },
  {
    versao: 'v0.22.0', data: '2026-12-13', titulo: "Gama: topograma e marcação do exame no protocolo do exame",
    itens: [
      { tipo: 'Simulação', texto: "Scout: o comando de voz escolhido no Scout 1 passa a valer também para os outros scouts. Cada um ainda pode ser trocado depois. Na aquisição do scout vale a mesma regra." },
      { tipo: 'Novo', texto: "Protocolo do exame: os topogramas adquiridos aparecem no lugar do Dose Information, no mesmo painel da tela de aquisição, com os botões AP e Perfil. A dose (CTDIvol e DLP) fica resumida no quadro Series Setup." },
      { tipo: 'Novo', texto: "Protocolo do exame: quadro de marcação do exame sobre o topograma, que pode ser arrastado e ter o tamanho mudado pelas alças (ou pelo teclado: setas movem, Shift + setas mudam o tamanho). A posição e o tamanho são os mesmos no AP e no Perfil." },
      { tipo: 'Simulação', texto: "A borda de cima e a de baixo da marcação mostram a posição da mesa (ex.: S115.56 e I46.85) e preenchem o Start e o End da série 1. A marcação continua igual ao voltar para a aquisição e abrir de novo." }
    ]
  },
  {
    versao: 'v0.21.1', data: '2026-12-13', titulo: "Gama: vídeos do Retro Recon no repositório de mídias",
    itens: [
      { tipo: 'Conteúdo', texto: "Retro Recon: os vídeos de exame agora vêm do repositório de mídias do SimuScan (o mesmo dos comandos de voz). Assim que o vídeo de um exame for publicado lá, ele passa a tocar no simulador, sem precisar de nova versão." },
      { tipo: 'Conteúdo', texto: "Enquanto o vídeo de um exame ainda não estiver publicado, continua aparecendo o aviso \"Vídeo em produção\"." }
    ]
  },
  {
    versao: 'v0.21.0', data: '2026-12-13', titulo: "Gama: lista única de protocolos e alterações salvas",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama: Protocol Selection e Protocol Manager agora têm a mesma lista de protocolos, com os mesmos nomes e a mesma quantidade (53), numerados por região do corpo (1 Crânio, 2 Tórax, 3 Abdômen/Pelve, 4 Membros inferiores, 5 Pés e tornozelos, 6 Membros superiores)." },
      { tipo: 'Conteúdo', texto: "Alguns nomes seguem o padrão do Protocol Manager: COL CERVICAL virou 2.1 COLUNA CERVICAL, COL DORSAL virou 2.4 COLUNA TORACICA, COL LOMBAR virou 3.3 COLUNA LOMBAR e SEIOS DA FACE / FACE virou dois protocolos (1.2 SEIOS DA FACE e 1.7 FACE)." },
      { tipo: 'Simulação', texto: "Patient Worklist: a lista traz de 1 a 2 exames de cada região do corpo (o protocolo pode repetir), com história clínica de acordo com a região." },
      { tipo: 'Novo', texto: "Protocol Manager: as alterações salvas num protocolo ficam guardadas até você sair do SimuScan e aparecem nos exames simulados: posição, orientação, referência, botões Auto Store/PACS/Dose e comando de voz já no Scout, e as séries no protocolo do exame. A lista marca os protocolos alterados com \"editado\"." },
      { tipo: 'Novo', texto: "Protocol Manager: novo botão \"Restaurar padrão SimuScan\", que volta todos os protocolos aos valores originais, com o aviso de que essa função existe só no simulador, para fins educacionais: nos aparelhos reais, alterações de protocolo são feitas só com supervisão e são permanentes." },
      { tipo: 'Simulação', texto: "Durante o exame, o Accept do protocolo do exame confirma as séries daquele exame sem mudar o protocolo salvo." }
    ]
  },
  {
    versao: 'v0.20.0', data: '2026-12-13', titulo: "Gama: Scout, aquisição e protocolo do exame no mesmo padrão",
    itens: [
      { tipo: 'Visual', texto: "Gama: as telas do Scout, da aquisição e do protocolo do exame agora têm os três retângulos de cima com o mesmo tamanho e no mesmo lugar. O painel da mesa, os botões Auto Store, PACS e Dose e os campos de posicionamento são iguais nas três." },
      { tipo: 'Novo', texto: "Scout: Patient Orientation, Patient Position e Anatomical Reference agora são escolhidos em listas ao lado da mesa, e a imagem da mesa ficou maior. Os botões de girar e trocar pela imagem saíram." },
      { tipo: 'Novo', texto: "Scout: novo quadro Voice Command, com alerta quando falta escolher o comando de voz. O Accept não segue para a aquisição sem o comando de voz de cada scout, e um botão copia o comando do Scout 1 para os outros." },
      { tipo: 'Simulação', texto: "O comando de voz escolhido fica guardado enquanto o mesmo protocolo estiver selecionado: vale na volta para a seleção, na aquisição e no Voice Lights Timer do protocolo do exame." },
      { tipo: 'Simulação', texto: "Aquisição do scout: agora há 2,5 s de deslocamento da mesa entre um scout e o próximo. Esse tempo entra na contagem do Delay Timer e no tempo total." },
      { tipo: 'Simulação', texto: "O protocolo do exame herda do Scout a orientação, a posição, a referência anatômica e os botões Auto Store, PACS e Dose." },
      { tipo: 'Visual', texto: "A barra de botões principal não aparece mais na aquisição do scout, que já tem os próprios botões, assim como o Scout e o protocolo do exame." },
      { tipo: 'Correção', texto: "Protocolo 3.5 renomeado de \"TC TX ABD PELVE C/C\" para \"TX ABD PELVE\"." }
    ]
  },
  {
    versao: 'v0.19.5', data: '2026-12-01', titulo: "Gama: contagem do scan corrigida",
    itens: [
      { tipo: 'Correção', texto: "Gama, aquisição do scout: a contagem regressiva do Delay Timer começa no clique do Start Scan e mostra o tempo total da aquisição, ou seja, os comandos de voz Pre e Post mais o tempo de scan de cada série, para qualquer exame e idioma." },
      { tipo: 'Simulação', texto: "O tempo de cada comando de voz é medido no próprio áudio gravado. O raio X começa logo que o comando Pre termina, e a mesa vai para a próxima série enquanto o comando Post é falado." },
      { tipo: 'Simulação', texto: "More Info mostra a duração de cada comando de voz, o tempo de scan e o total de cada série; a caixa Scanning mostra o tempo total antes de começar." }
    ]
  },
  {
    versao: 'v0.19.4', data: '2026-12-01', titulo: "Gama: topogramas de biópsia e densitometria",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama: o protocolo de biópsia guiada usa o topograma de tórax, abdome e pelve, e o de densitometria (densidade óssea) usa o de abdome e pelve." }
    ]
  },
  {
    versao: 'v0.19.3', data: '2026-12-01', titulo: "Gama: protocolos de cotovelo, punho e mão",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama, seleção de protocolos (membros superiores): \"Mãos e punhos\" foi separado em dois protocolos, 6.5 PUNHOS e 6.6 MÃOS, cada um com o seu topograma. 6.3 COTOVELOS usa o topograma do antebraço." },
      { tipo: 'Conteúdo', texto: "Protocol Manager: novos protocolos COTOVELOS, PUNHOS e MAOS." }
    ]
  },
  {
    versao: 'v0.19.2', data: '2026-12-01', titulo: "Gama: topogramas dos membros",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama, aquisição do scout: topogramas reais também para ombros, braço, cotovelos, antebraço, mãos e punhos e membros inferiores (MMII). Agora todos os protocolos da seleção têm imagem própria." },
      { tipo: 'Conteúdo', texto: "Coluna dorsal passa a usar o topograma de tórax, abdome e pelve, e a pelve usa o de pelve e bacia." }
    ]
  },
  {
    versao: 'v0.19.1', data: '2026-12-01', titulo: "Gama: topogramas reais",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama, aquisição do scout: o topograma mostra imagens reais da região do exame (crânio, coluna cervical, tórax, abdome e pelve, pelve e bacia, tórax-abdome-pelve, joelhos, coxa, pernas, tornozelo e pé), em AP no primeiro scout e em perfil no segundo." },
      { tipo: 'Visual', texto: "A imagem do topograma se ajusta ao painel, e a tela de aquisição continua cabendo inteira no monitor." }
    ]
  },
  {
    versao: 'v0.19.0', data: '2026-12-01', titulo: "Gama: aquisição do scout completa",
    itens: [
      { tipo: 'Conteúdo', texto: "Comandos de voz gravados em todos os 12 idiomas, com o inglês em voz feminina e masculina. A voz do navegador só entra se a gravação não carregar." },
      { tipo: 'Simulação', texto: "Gama, aquisição do scout: o Start Scan toca o comando de voz escolhido, depois faz a contagem regressiva no Delay Timer e só então começa o raio X. Sem comando de voz, aparece um aviso para escolher o comando e o idioma." },
      { tipo: 'Novo', texto: "A imagem do topograma aparece à direita enquanto o scan avança: AP no primeiro scout e Perfil no segundo." },
      { tipo: 'Simulação', texto: "kV (100, 120 ou 140), mA (10 a 600, com aviso fora do limite), Plane (0, 90 ou 180) e Start/End (S ou I e a posição em mm) podem ser editados na tabela do Scan Progress." },
      { tipo: 'Novo', texto: "Botões Return (volta ao Scout com tudo preenchido) e Next Series (abre a edição do protocolo do exame). Ao terminar os scouts, a edição do protocolo abre sozinha." },
      { tipo: 'Simulação', texto: "A posição do paciente na mesa pode ser trocada também na tela de aquisição, clicando no manequim." }
    ]
  },
  {
    versao: 'v0.18.1', data: '2026-12-01', titulo: "Voz gravada em português",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama: em Português BR, os comandos de voz (Inspiration, Expiration, Breathe, Free apnea e Hold breath) agora usam áudios gravados, no lugar da voz sintética do navegador. Vale para o botão ▶ e para os comandos Pre e Post durante o scan." },
      { tipo: 'Simulação', texto: "Se os áudios gravados não puderem ser carregados (por exemplo, sem internet), o simulador usa a voz do navegador para não ficar mudo." }
    ]
  },
  {
    versao: 'v0.18.0', data: '2026-12-01', titulo: "Gama: aquisição do Scout",
    itens: [
      { tipo: 'Novo', texto: "Gama: depois do Accept no Scout abre a tela de aquisição, com dados do paciente, posição na mesa, Real Time Information (Patient Handling, Scanning e Delay Timer) e Scan Progress com a tabela das séries." },
      { tipo: 'Simulação', texto: "Ao pressionar Start Scan (símbolo de radiação): contagem do Prep Delay, comando de voz Pre, exposição com som e símbolo piscando, barra de progresso de cada série, comando Post e mesa indo para a próxima série. O mesmo botão pausa e retoma." },
      { tipo: 'Simulação', texto: "Depois do scout: Repeat Series, One More e Repeat Last Group refazem as aquisições; More Info mostra comprimento, tempo e Prep Delay de cada série; End Exam encerra o exame." }
    ]
  },
  {
    versao: 'v0.17.0', data: '2026-12-01', titulo: "Gama no celular",
    itens: [
      { tipo: 'Correção', texto: "Gama no celular deitado: a área de trabalho ficava espremida pela barra de botões (que quebrava em duas linhas) e as telas não podiam ser usadas. Agora o cabeçalho e a barra ficam compactos, numa linha só, e a área de trabalho pode ser rolada." },
      { tipo: 'Correção', texto: "Celular: a altura do simulador respeita a barra de endereço do navegador, então os botões de baixo não ficam escondidos." },
      { tipo: 'Visual', texto: "Em telas de toque, as dicas dos botões não ficam mais presas na tela depois do toque." }
    ]
  },
  {
    versao: 'v0.16.3', data: '2026-12-01', titulo: "Nomes fictícios",
    itens: [
      { tipo: 'Correção', texto: "Gama, editor de protocolos: impressoras, filtros de reconstrução (kernels) e nomes de recursos que lembravam marcas reais foram trocados por nomes fictícios ou genéricos (ex.: SimuPrint, Body Standard, Bolus Tracking, Dose Modulation, Voice Command)." },
      { tipo: 'Correção', texto: "Sigma ON: o menu de acesso remoto passou a se chamar Remote Assist." }
    ]
  },
  {
    versao: 'v0.16.2', data: '2026-12-01', titulo: "Gama: letra padrão",
    itens: [
      { tipo: 'Visual', texto: "Gama: todas as telas usam o mesmo tamanho mínimo de letra, igual ao dos botões. Textos que estavam miúdos (Daily Prep, Scanner Util, Retro Recon, Scout, Protocol Manager e worklist) ficaram mais fáceis de ler." },
      { tipo: 'Correção', texto: "Gama, Retro Recon: os títulos da tabela de parâmetros agora ficam exatamente acima dos valores correspondentes." }
    ]
  },
  {
    versao: 'v0.16.1', data: '2026-12-01', titulo: "Gama: comando de voz no Scout",
    itens: [
      { tipo: 'Simulação', texto: "Gama, Scout: na coluna Voice, cada série abre a mesma janela de comando de voz do editor de protocolos (Pre, Post, idioma e ▶ para ouvir), no lugar da opção S/N." },
      { tipo: 'Correção', texto: "Gama, Scout: Repeat Series não duplica mais a identificação interna das séries." }
    ]
  },
  {
    versao: 'v0.16.0', data: '2026-12-01', titulo: "Gama: comando de voz Pré e Pós",
    itens: [
      { tipo: 'Novo', texto: "Gama, editor de protocolos (Configure): escolha o comando de voz Pre, que inicia o exame, e o Post, que o finaliza. A escolha aparece numa caixa com botão ▶ para ouvir o comando." },
      { tipo: 'Simulação', texto: "O ▶ fala o comando no idioma selecionado. São 12 idiomas: alemão, chinês, espanhol, espanhol mexicano, francês, inglês, italiano, japonês, coreano, português de Portugal, português BR e russo." },
      { tipo: 'Simulação', texto: "Os comandos de voz agora são Inspiration, Expiration, Breathe, Free apnea e Hold breath." },
      { tipo: 'Conteúdo', texto: "Janela de instruções explica como escolher os comandos Pre e Post. Ela abre na primeira vez e depois pelo botão \"?\"." }
    ]
  },
  {
    versao: 'v0.15.2', data: '2026-12-01', titulo: "Gama: editor de protocolos",
    itens: [
      { tipo: 'Visual', texto: "Gama, editor de protocolos: a barra Cancel / Prior Series / Next Series / Accept fica no rodapé da tela, como nas outras telas." },
      { tipo: 'Visual', texto: "Editor de protocolos: a imagem da mesa com o paciente ficou bem maior." },
      { tipo: 'Visual', texto: "Editor de protocolos: as abas de preparação, reconstrução e filmagem usam os ícones próprios do simulador (relógio, reconstrução e câmera)." },
      { tipo: 'Correção', texto: "Editor de protocolos: Priority Recon e Auto Scan agora ligam e desligam com um clique e ficam destacados quando ligados, como o Auto Store." }
    ]
  },
  {
    versao: 'v0.15.1', data: '2026-12-01', titulo: "Gama: Protocol Manager com Editar",
    itens: [
      { tipo: 'Novo', texto: "Gama, Protocol Manager: clicar no nome do protocolo só mostra os detalhes. Para alterar, use o novo botão Editar, ao lado de Novo." },
      { tipo: 'Conteúdo', texto: "Protocol Manager, aba Service: as descrições são as mesmas da seleção de protocolos, com o texto alinhado à esquerda logo depois de \"Descrição:\"." },
      { tipo: 'Correção', texto: "Protocol Manager: criar um protocolo com Novo não substitui mais o protocolo que estava selecionado na lista." }
    ]
  },
  {
    versao: 'v0.15.0', data: '2026-12-01', titulo: "Gama: Scout mais estável",
    itens: [
      { tipo: 'Novo', texto: "Gama, Scout: novo botão Return, ao lado de Prior Series, que volta para a seleção de protocolos mantendo os dados do paciente, o número do exame e o protocolo escolhido." },
      { tipo: 'Correção', texto: "Gama, Scout: as caixas da mesa e dos dados do paciente não mudam mais de tamanho ao criar ou excluir séries; o tamanho é sempre o de 4 séries." },
      { tipo: 'Visual', texto: "Gama, Scout: os dados do paciente ficaram maiores (mesmo tamanho de letra dos botões) e a barra de botões cabe numa linha só em telas de 1366 px." }
    ]
  },
  {
    versao: 'v0.14.0', data: '2026-12-01', titulo: "Gama: Most Recent",
    itens: [
      { tipo: 'Novo', texto: "Gama, Protocol Selection: a aba Most Recent mostra os últimos protocolos que você usou (até 10, o mais recente primeiro). A lista fica guardada no seu navegador." }
    ]
  },
  {
    versao: 'v0.13.1', data: '2026-12-01', titulo: "Gama: protocolos de serviço explicados",
    itens: [
      { tipo: 'Conteúdo', texto: "Gama, Protocol Selection, aba Service: ao clicar em um protocolo de serviço (Tube Warmup, Daily Calibration, System Diagnostics ou QA Phantom Scan) aparece uma caixa com a explicação completa de para que ele serve." },
      { tipo: 'Simulação', texto: "Na aba Service o botão OK fica sempre desativado: protocolos de serviço não iniciam exames." }
    ]
  },
  {
    versao: 'v0.13.0', data: '2026-12-01', titulo: "Gama: seleção por região do corpo",
    itens: [
      { tipo: 'Visual', texto: "Gama, Protocol Selection: as imagens do esqueleto e da marcação ficaram bem maiores, ocupando a altura da tela." },
      { tipo: 'Simulação', texto: "A lista de protocolos começa vazia: clique em uma região do corpo (crânio, tórax, abdômen/pelve, membros inferiores, pés ou membros superiores) para ver só os protocolos dela. A região escolhida fica destacada." },
      { tipo: 'Correção', texto: "As áreas clicáveis do esqueleto voltaram a coincidir com as regiões numeradas da imagem." },
      { tipo: 'Visual', texto: "A aba \"User\" foi removida da seleção de protocolos." }
    ]
  },
  {
    versao: 'v0.12.2', data: '2026-12-01', titulo: "Gama: janelas centralizadas",
    itens: [
      { tipo: 'Correção', texto: "Gama, Retro Recon: as janelas (como Recon Options) abriam quase escondidas na lateral da tela. Agora abrem no centro." }
    ]
  },
  {
    versao: 'v0.12.1', data: '2026-12-01', titulo: "Gama: Start Exam no topo",
    itens: [
      { tipo: 'Visual', texto: "Gama, Patient Schedule: o botão Start Exam fica no topo, ao lado do Refresh, e só é liberado depois de clicar em um paciente." }
    ]
  },
  {
    versao: 'v0.12.0', data: '2026-12-01', titulo: "Modo de tela",
    itens: [
      { tipo: 'Novo', texto: "Ao acessar um sistema, o simulador pergunta se você quer usá-lo em modo Normal (com a barra de tarefas) ou em Tela cheia. Para sair da tela cheia, pressione Esc ou F11." },
      { tipo: 'Novo', texto: "Opção \"Lembrar minha escolha\" e botão \"Modo de tela\" na escolha de sistemas para mudar depois." }
    ]
  },
  {
    versao: 'v0.11.4', data: '2026-12-01', titulo: 'Estilos do Gama isolados',
    itens: [
      { tipo: 'Correção', texto: 'Depois de abrir o console Gama, outras telas do site podiam ficar com cores, botões e campos alterados. Agora o visual do Gama vale só dentro dele.' }
    ]
  },
  {
    versao: 'v0.11.3', data: '2026-12-01', titulo: 'Projeto mais leve',
    itens: [
      { tipo: 'Correção', texto: 'Arquivos antigos e imagens repetidas que o site não usava foram removidos (cerca de 60 MB a menos no projeto).' },
      { tipo: 'Correção', texto: 'A versão antiga do console Sigma, que não tinha mais link em nenhuma tela, foi retirada; o endereço dela leva à escolha de sistemas.' }
    ]
  },
  {
    versao: 'v0.11.2', data: '2026-12-01', titulo: 'Gama: ficha do paciente',
    itens: [
      { tipo: 'Correção', texto: 'Gama: a ficha "Patient Information" às vezes aparecia esticada, com os campos um embaixo do outro e espaços enormes. Acontecia depois de abrir Novidades, Termos, Privacidade, Contato ou Documentação; agora a ficha mantém o layout.' }
    ]
  },
  {
    versao: 'v0.11.1', data: '2026-12-01', titulo: 'Site no ar mesmo sem login',
    itens: [
      { tipo: 'Correção', texto: 'A página inicial, os Termos, a Privacidade, a Documentação e as Novidades abrem mesmo quando o serviço de login está fora do ar.' },
      { tipo: 'Correção', texto: 'Se o login estiver indisponível, a tela de login avisa "Serviço de login indisponível" em vez de ficar em branco.' },
      { tipo: 'Correção', texto: 'As páginas públicas abrem mais rápido: não esperam mais a verificação do login.' }
    ]
  },
  {
    versao: 'v0.11.0', data: '2026-12-01', titulo: 'Histórico de versões',
    itens: [
      { tipo: 'Novo', texto: 'Nova página "Novidades e versões" com tudo o que mudou em cada versão do SimuScan, desde agosto de 2026.' },
      { tipo: 'Novo', texto: 'O número da versão no rodapé (landing e login) agora é um link para essa página.' },
      { tipo: 'Novo', texto: 'Novo formato de versão: GRANDE.MÉDIA.PEQUENA (ex.: v1.1.2). Todo o histórico foi convertido (a v.0.0.1.0.0 virou v0.10.0).' },
      { tipo: 'Conteúdo', texto: 'A página traz o aviso de uso educacional: o SimuScan não substitui a formação técnica nem o manual do equipamento real.' }
    ]
  },
  {
    versao: 'v0.10.0', antiga: 'v.0.0.1.0.0', data: '2026-09-19', titulo: 'Sigma ON: tela inicial',
    itens: [
      { tipo: 'Novo', texto: 'Sigma ON: nova tela Home entre a inicialização e a lista de pacientes, com cartões Exame, Verificação, Reiniciar e Bloquear.' },
      { tipo: 'Simulação', texto: 'Sigma ON: verificação do sistema (System Check) com lista animada, reiniciar, bloquear tela e desligar com 3 opções.' },
      { tipo: 'Novo', texto: 'Sigma ON: menus de ajuda, acesso remoto, configurações (18 itens), maleta e usuário; janela de tarefas com 8 abas.' },
      { tipo: 'Visual', texto: 'Sigma ON: tela de inicialização redesenhada (cartão centralizado sobre fundo escuro, logo e marca d\'água "On").' },
      { tipo: 'Simulação', texto: 'Sigma ON: a inicialização passou a durar 6 segundos, mais perto do equipamento real (antes eram 2 s).' },
      { tipo: 'Novo', texto: 'Botão "Home" na lista de pacientes e no console de aquisição.' }
    ]
  },
  {
    versao: 'v0.9.0', antiga: 'v.0.0.0.9.0', data: '2026-09-18', titulo: 'Console Sigma ON',
    itens: [
      { tipo: 'Novo', texto: 'Console Sigma ON liberado: lista de pacientes com filtros, busca e 30 pacientes fictícios, com séries e metadados.' },
      { tipo: 'Simulação', texto: 'Console de aquisição: posição do paciente (HF/FF), kV, mAs, rotação, pitch e espessura; Scout, Scan e Pausa com progresso.' },
      { tipo: 'Simulação', texto: 'Pós-processamento simulado (MPR, MIP, 3D, segmentação) e janela W/L com presets.' },
      { tipo: 'Visual', texto: 'Sigma ON aparece como "Disponível" nas landings e na escolha de sistemas.' }
    ]
  },
  {
    versao: 'v0.8.0', antiga: 'v.0.0.0.8.0', data: '2026-09-18', titulo: 'Celular e tablet',
    itens: [
      { tipo: 'Visual', texto: 'Landings ajustadas para celular e tablet, sem rolagem lateral.' },
      { tipo: 'Novo', texto: 'Nos consoles, aviso para girar o aparelho quando estiver na vertical.' },
      { tipo: 'Visual', texto: 'Seletor de tema da landing abre ao passar o mouse; o tema escuro passou a se chamar "SimuScan".' }
    ]
  },
  {
    versao: 'v0.7.0', antiga: 'v.0.0.0.7.0', data: '2026-09-18', titulo: 'Novos sistemas a caminho',
    itens: [
      { tipo: 'Novo', texto: 'Páginas "em breve" para Sigma ON, Sigma Old e Kappa.' },
      { tipo: 'Visual', texto: 'Landing reduzida a 3 temas (SimuScan, Sigma e Kappa); escolha de sistemas em 4 colunas.' },
      { tipo: 'Correção', texto: 'Links "Sistemas" e "Planos" do rodapé voltaram a rolar até a seção certa.' }
    ]
  },
  {
    versao: 'v0.6.0', antiga: 'v.0.0.0.6.0', data: '2026-09-18', titulo: 'Novos temas da landing',
    itens: [
      { tipo: 'Visual', texto: 'Novos temas para a página inicial, entre eles Lumina e Aurora.' }
    ]
  },
  {
    versao: 'v0.5.9', antiga: 'v.0.0.0.5.9', data: '2026-09-17', titulo: 'Cartões dos sistemas',
    itens: [
      { tipo: 'Conteúdo', texto: 'Descrições completas de Sigma ON, Sigma Old e Kappa.' },
      { tipo: 'Conteúdo', texto: 'Seção "Desenvolvimento com IA" explicando como o simulador é feito.' },
      { tipo: 'Visual', texto: 'Ícones novos no rodapé e na página de contato.' }
    ]
  },
  {
    versao: 'v0.5.8', antiga: 'v.0.0.0.5.8', data: '2026-09-16', titulo: 'Ajustes no Scout',
    itens: [
      { tipo: 'Visual', texto: 'Tela do Scout mais compacta: dados do paciente e grade de parâmetros cabem na tela.' },
      { tipo: 'Correção', texto: 'Apagar uma série no Scout não desloca mais as outras linhas.' },
      { tipo: 'Visual', texto: 'Ícones próprios para funcionalidades, sistemas e redes sociais; ícone novo do site.' }
    ]
  },
  {
    versao: 'v0.5.7', antiga: 'v.0.0.0.5.7', data: '2026-09-16', titulo: 'Imagens de posicionamento',
    itens: [
      { tipo: 'Correção', texto: 'Imagens de posicionamento lateral (HF/FF esquerda e direita) voltaram a aparecer no Scout.' },
      { tipo: 'Correção', texto: 'Imagens e vídeo da landing não ficam mais quebrados.' }
    ]
  },
  {
    versao: 'v0.5.6', antiga: 'v.0.0.0.5.6', data: '2026-09-10', titulo: 'Cartões Sigma ON / Sigma Old',
    itens: [
      { tipo: 'Visual', texto: 'Sigma dividido em Sigma ON (verde) e Sigma Old (azul-marinho); Kappa em cor vinho.' }
    ]
  },
  {
    versao: 'v0.5.5', antiga: 'v.0.0.0.5.5', data: '2026-09-08', titulo: 'Correções da landing',
    itens: [
      { tipo: 'Correção', texto: 'Links do menu rolam até a seção certa; toda página nova abre no topo.' },
      { tipo: 'Visual', texto: 'Aviso de dispositivo mais legível; cartões de sistema uniformes com brilho na cor de cada um.' }
    ]
  },
  {
    versao: 'v0.5.4', antiga: 'v.0.0.0.5.4', data: '2026-09-08', titulo: 'Páginas institucionais',
    itens: [
      { tipo: 'Novo', texto: 'Páginas de Documentação, Contato, Termos de Uso e Privacidade (LGPD).' },
      { tipo: 'Novo', texto: 'Aviso de dispositivo recomendado e rodapé completo em 4 colunas.' }
    ]
  },
  {
    versao: 'v0.5.3', antiga: 'v.0.0.0.5.3', data: '2026-09-08', titulo: 'Planos e transparência',
    itens: [
      { tipo: 'Conteúdo', texto: 'Planos corrigidos (R$ 59/mês ou R$ 49/mês no anual, economia de 17%) e aviso de uso de IA.' }
    ]
  },
  {
    versao: 'v0.5.2', antiga: 'v.0.0.0.5.2', data: '2026-09-08', titulo: 'Tema institucional',
    itens: [{ tipo: 'Visual', texto: 'Novo tema institucional da landing.' }]
  },
  {
    versao: 'v0.5.1', antiga: 'v.0.0.0.5.1', data: '2026-09-08', titulo: 'Tema claro',
    itens: [{ tipo: 'Visual', texto: 'Novo tema claro da landing.' }]
  },
  {
    versao: 'v0.5.0', antiga: 'v.0.0.0.5.0', data: '2026-09-08', titulo: 'Seletor de tema',
    itens: [{ tipo: 'Novo', texto: 'Botão flutuante para escolher o visual da página inicial (a escolha fica salva).' }]
  },
  {
    versao: 'v0.4.8', antiga: 'v.0.0.0.4.8', data: '2026-09-08', titulo: 'Login',
    itens: [{ tipo: 'Visual', texto: 'Login com rótulo flutuante no e-mail e brilho neon no campo de senha.' }]
  },
  {
    versao: 'v0.4.7', antiga: 'v.0.0.0.4.7', data: '2026-09-08', titulo: 'Fluxo do exame no Gama',
    itens: [
      { tipo: 'Simulação', texto: 'Gama: dados do paciente e escolha do protocolo em sequência; o protocolo só libera com nome, ID e descrição preenchidos.' },
      { tipo: 'Correção', texto: 'Gama: a versão não cobre mais o botão "Viewer".' },
      { tipo: 'Visual', texto: 'A barra do navegador muda de cor conforme o console aberto.' }
    ]
  },
  {
    versao: 'v0.4.6', antiga: 'v.0.0.0.4.6', data: '2026-08-26', titulo: 'Modo de serviço',
    itens: [
      { tipo: 'Simulação', texto: 'Gama: Service Mode protegido por PIN, com status do sistema, grade de 32 canais do detector com falhas e registro de erros.' }
    ]
  },
  {
    versao: 'v0.4.5', antiga: 'v.0.0.0.4.5', data: '2026-08-26', titulo: 'Scanner Utilities',
    itens: [
      { tipo: 'Simulação', texto: 'Gama: centralização do phantom (deslocamento X/Y) e calibração de ar (kV, SFOV, ponto focal, colimação) com progresso.' }
    ]
  },
  {
    versao: 'v0.4.4', antiga: 'v.0.0.0.4.4', data: '2026-08-21', titulo: 'Retro Recon: layout',
    itens: [
      { tipo: 'Visual', texto: 'Retro Recon em 4 blocos sem sobreposição; vídeo em coluna própria.' },
      { tipo: 'Simulação', texto: 'Tabela de parâmetros com 16 colunas (DFOV incluído).' }
    ]
  },
  {
    versao: 'v0.4.3', antiga: 'v.0.0.0.4.3', data: '2026-08-21', titulo: 'Retro Recon: parâmetros',
    itens: [
      { tipo: 'Simulação', texto: 'Retro Recon com tabela de parâmetros (início/fim, espessura, intervalo, tilt, SFOV, centros, matriz) e validação no formato do console.' },
      { tipo: 'Simulação', texto: 'Número de imagens calculado automaticamente a partir de início, fim e espessura; janela de opções de reconstrução.' }
    ]
  },
  {
    versao: 'v0.4.2', antiga: 'v.0.0.0.4.2', data: '2026-08-20', titulo: '10 correções',
    itens: [
      { tipo: 'Simulação', texto: 'Scout: clique na imagem do paciente para trocar Head/Feet First e a posição; criar, repetir e apagar séries (até 4).' },
      { tipo: 'Correção', texto: 'Confirmações próprias do simulador no lugar das janelas do navegador; ajustes de layout no Daily Prep e no Retro Recon.' }
    ]
  },
  {
    versao: 'v0.4.1', antiga: 'v.0.0.0.4.1', data: '2026-08-19', titulo: 'Retro Recon',
    itens: [
      { tipo: 'Novo', texto: 'Gama: Retro Recon com lista de 100 exames, escolha de série e visualizador com vídeo do exame.' }
    ]
  },
  {
    versao: 'v0.4.0', antiga: 'v.0.0.0.4.0', data: '2026-08-18', titulo: 'Console Sigma',
    itens: [
      { tipo: 'Novo', texto: 'Console Sigma Healthcare: bloqueio de tela, verificação do sistema, janela de tarefas com 8 abas (topograma, protocolo, paciente, parâmetros, imagens, qualidade, dose, DICOM).' }
    ]
  },
  {
    versao: 'v0.3.3', antiga: 'v.0.0.0.3.3', data: '2026-08-18', titulo: 'Som da exposição',
    itens: [{ tipo: 'Correção', texto: 'O som de raios X voltou a tocar durante a exposição (v.0.0.0.3.1 a 3.3).' }]
  },
  {
    versao: 'v0.3.0', antiga: 'v.0.0.0.3.0', data: '2026-08-18', titulo: 'Daily Prep',
    itens: [
      { tipo: 'Simulação', texto: 'Aquecimento do tubo (4 varreduras) e calibração diária (12 varreduras) com cronômetro, Start/Pause/Stop e som.' },
      { tipo: 'Simulação', texto: 'O Daily Prep só libera depois do aquecimento, como no equipamento.' }
    ]
  },
  {
    versao: 'v0.2.3', antiga: 'v.0.0.0.2.3', data: '2026-08-18', titulo: 'Visual',
    itens: [{ tipo: 'Visual', texto: 'Ícones dos sistemas, cores (Gama azul, Sigma verde) e preços dos planos.' }]
  },
  {
    versao: 'v0.2.2', antiga: 'v.0.0.0.2.2', data: '2026-08-18', titulo: 'Imagens no site',
    itens: [{ tipo: 'Correção', texto: 'Imagens de posicionamento e vídeo da landing voltaram a aparecer no site publicado.' }]
  },
  {
    versao: 'v0.2.1', antiga: 'v.0.0.0.2.1', data: '2026-08-17', titulo: 'Número de versão',
    itens: [
      { tipo: 'Novo', texto: 'Número da versão no login, no console Gama e na landing.' },
      { tipo: 'Simulação', texto: 'Gerenciador de protocolos refeito: clicar no protocolo abre o editor direto.' }
    ]
  },
  {
    versao: 'Antes da v0.2.1', data: '2026-08-14', titulo: 'Origem do SimuScan',
    itens: [
      { tipo: 'Novo', texto: 'Primeira versão: landing page, login (e-mail e Google), escolha de sistemas e console Gama.' },
      { tipo: 'Novo', texto: 'Instalação como app (PWA) e reconstrução completa em Vue 3.' }
    ]
  }
]
