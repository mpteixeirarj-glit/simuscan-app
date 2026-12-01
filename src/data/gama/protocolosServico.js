// Protocolos da aba Service, usados na Seleção de Protocolos e no Protocol Manager.
// TUBE WARMUP e DAILY CALIBRATION repetem os textos do Daily Prep (CalibracaoDiariaPartial.vue).
export const PROTOCOLOS_SERVICO = [
  {
    nome: 'TUBE WARMUP',
    descricao: [
      'Aquecimento do tubo frio. O filamento do tubo de raios X opera em temperaturas extremas. Quando o equipamento fica inativo por longos períodos, o tubo esfria completamente. Iniciar exposições de alta tensão sem aquecimento prévio causa estresse térmico severo nos filamentos, reduzindo drasticamente sua vida útil. O aquecimento gradual prolonga a durabilidade do tubo e garante estabilidade da dose.',
      'São realizadas 4 exposições progressivas de 5 segundos cada, aumentando gradualmente kV e mA para preparar o tubo com segurança. Não interrompa o processo durante a execução.',
      'É obrigatório antes da calibração diária quando nenhum aquecimento foi feito nas últimas 96 horas. Ao terminar, o tubo está aquecido e em condições ideais de operação, e a calibração diária fica liberada.'
    ]
  },
  {
    nome: 'DAILY CALIBRATION',
    descricao: [
      'Calibragem de ar diária. Executa a calibração diária dos detectores e do sistema de raios X para garantir a qualidade e a precisão da imagem.',
      'Antes de realizar a calibração diária, é obrigatório realizar o aquecimento do tubo de raios X (TUBE WARMUP).',
      'Ao final, a calibragem de ar diária é concluída e o sistema fica calibrado e pronto para exames.'
    ]
  },
  {
    nome: 'SYSTEM DIAGNOSTICS',
    descricao: [
      'Verificação dos sistemas do equipamento: gerador de alta tensão, tubo, detectores, gantry, mesa e reconstrução de imagens.',
      'Mostra se há falhas ou alertas que impeçam o uso do tomógrafo. Use antes de começar a rotina ou quando o equipamento apresentar mensagens de erro.'
    ]
  },
  {
    nome: 'QA PHANTOM SCAN',
    descricao: [
      'Escaneia um objeto de teste (phantom) para controle de qualidade (QA), verificando parâmetros como uniformidade, ruído e resolução espacial.',
      'Os resultados são comparados com os valores de referência do equipamento para confirmar que as imagens continuam dentro do padrão.'
    ]
  }
]
