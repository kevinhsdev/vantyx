// Todos os dados abaixo são de demonstração. Nenhum representa jogadores,
// resultados ou temporadas reais de Fortnite.

export type Level = 'Iniciante' | 'Intermediário' | 'Avançado' | 'Competitivo';
export const LEVELS: { id: Level; hint: string }[] = [
  { id: 'Iniciante', hint: 'Estou nos primeiros drops' },
  { id: 'Intermediário', hint: 'Já construo, quero editar mais rápido' },
  { id: 'Avançado', hint: 'Penso em rotação e endgame' },
  { id: 'Competitivo', hint: 'Jogo scrims e campeonatos' },
];

export const MODES = [
  'X1', 'Box Fight', 'Realistics', 'Zone Wars', 'Build', 'Zero Build', 'Duplas', 'Trios', 'Squads', 'Scrims',
] as const;
export type Mode = (typeof MODES)[number];
export const MODE_TAG: Record<Mode, string> = {
  X1: 'X1', 'Box Fight': 'BF', Realistics: 'RL', 'Zone Wars': 'ZW', Build: 'BD',
  'Zero Build': 'ZB', Duplas: 'DU', Trios: 'TR', Squads: 'SQ', Scrims: 'SC',
};

export const PLATFORMS = ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'] as const;

export type Diagram = 'wall' | 'ramp' | 'cone' | 'edit' | 'zone' | 'squad' | 'drop' | 'mats';
export type Step = { title: string; body: string; diagram: Diagram };
export type Lesson = { id: string; trail: Level; title: string; min: number; xp: number; steps: Step[]; challenge: string };

const L = (id: string, trail: Level, title: string, min: number, steps: Step[], challenge: string): Lesson =>
  ({ id, trail, title, min, xp: 250, steps, challenge });

export const LESSONS: Lesson[] = [
  L('i1', 'Iniciante', 'Seu primeiro drop', 5, [
    { title: 'Escolha um lugar calmo', body: 'Nos primeiros jogos, caia longe do caminho do ônibus. Menos gente por perto significa tempo para pegar armas e materiais.', diagram: 'drop' },
    { title: 'Abra o paraquedas tarde', body: 'Mergulhe direto e abra no automático. Quem plana desde cedo chega depois de todo mundo.', diagram: 'drop' },
    { title: 'Prioridade no chão', body: 'Arma de curta distância, arma de média distância e cura. Materiais vêm logo depois.', diagram: 'mats' },
  ], 'Faça 3 drops seguidos no mesmo lugar e anote em quantos segundos você teve duas armas.'),
  L('i2', 'Iniciante', 'Controles que importam', 6, [
    { title: 'Menos botões, mais rápido', body: 'Deixe parede, piso, rampa e cone em teclas que seu dedo alcança sem sair do movimento.', diagram: 'wall' },
    { title: 'Sensibilidade estável', body: 'Escolha uma sensibilidade e fique nela por uma semana. Mudar todo dia impede a memória muscular.', diagram: 'mats' },
    { title: 'Teste no modo criativo', body: 'Antes da partida, construa por 5 minutos para aquecer os atalhos.', diagram: 'ramp' },
  ], 'Construa 20 paredes e 20 rampas seguidas sem olhar para o teclado ou controle.'),
  L('i3', 'Iniciante', 'Ler a tempestade', 7, [
    { title: 'O círculo manda', body: 'Olhe o mapa a cada fechamento. Saber para onde ir vale mais que uma eliminação.', diagram: 'zone' },
    { title: 'Entre cedo', body: 'Chegar antes na zona dá tempo de escolher a melhor posição em vez de ficar com o que sobrou.', diagram: 'zone' },
  ], 'Em 3 partidas, entre na próxima zona antes do aviso de fechamento.'),

  L('m1', 'Intermediário', 'Parede, rampa e piso em sequência', 6, [
    { title: 'A base de tudo', body: 'Parede na frente, rampa embaixo de você, piso por cima. Repita até ser um movimento só.', diagram: 'ramp' },
    { title: 'Ritmo antes de velocidade', body: 'Faça devagar e limpo. A velocidade aparece sozinha depois de algumas centenas de repetições.', diagram: 'wall' },
    { title: 'Erro comum', body: 'Pular a parede deixa sua rampa exposta. Se ela cair, você cai junto.', diagram: 'wall' },
  ], 'Suba 10 rampas protegidas sem perder nenhuma peça.'),
  L('m2', 'Intermediário', 'Edição rápida: 3 peças em 2 segundos', 6, [
    { title: 'O que é', body: 'Editar é abrir uma janela, porta ou rampa numa peça sua. Quem edita rápido atira primeiro.', diagram: 'edit' },
    { title: 'Como fazer', body: 'Selecione a peça, marque os quadrados e confirme ao soltar. Ative "confirmar edição ao soltar" nas configurações.', diagram: 'edit' },
    { title: 'Erro comum', body: 'Olhar para a peça inteira. Mire no centro do quadrado que você quer abrir, e só nele.', diagram: 'edit' },
    { title: 'Parede, rampa, cone', body: 'Treine nessa ordem: janela na parede, meia rampa, cone de canto. São as três edições que mais aparecem em box fight.', diagram: 'cone' },
  ], 'Faça as três edições em menos de 2 segundos, 10 vezes seguidas. Depois teste numa sala de Box Fight.'),
  L('m3', 'Intermediário', 'Controle de peças', 8, [
    { title: 'Quem coloca primeiro, manda', body: 'Ao trocar com alguém de perto, tente colocar a peça antes. A peça é sua até ser destruída.', diagram: 'wall' },
    { title: 'Cone por cima', body: 'Colocar um cone acima do adversário tira dele a altura. Sem altura, ele joga na defesa.', diagram: 'cone' },
  ], 'Numa sala de X1, ganhe 5 disputas de peça seguidas.'),

  L('a1', 'Avançado', 'Rotação pela borda', 8, [
    { title: 'Borda é segurança', body: 'Andar pela borda da zona significa ter inimigos só de um lado.', diagram: 'zone' },
    { title: 'Leia o mapa duas zonas à frente', body: 'Planeje a próxima e a seguinte. Rotacionar tarde te deixa sem opções.', diagram: 'zone' },
  ], 'Teste duas rotas para a próxima zona e anote por que uma funcionou melhor.'),
  L('a2', 'Avançado', 'Recursos no endgame', 7, [
    { title: 'Materiais são vida', body: 'No fim, quem tem mais material tem mais chances de sobreviver ao último fechamento.', diagram: 'mats' },
    { title: 'Gaste com intenção', body: 'Construa alto só quando precisar. Cada parede a mais pode faltar no último círculo.', diagram: 'ramp' },
  ], 'Chegue ao top 10 com pelo menos 500 de cada material em 2 partidas.'),
  L('a3', 'Avançado', 'Altura sem desperdício', 9, [
    { title: 'Rampa dupla', body: 'Duas rampas lado a lado aguentam mais tiros que uma. Use quando estiver exposto.', diagram: 'ramp' },
  ], 'Numa sala de Zone Wars, mantenha altura por um fechamento inteiro.'),

  L('c1', 'Competitivo', 'Comunicação que vence', 7, [
    { title: 'Curta e com direção', body: '"Dois no prédio azul, 220." Quem fala, onde e o rumo. Nada mais.', diagram: 'squad' },
    { title: 'Um líder por rotação', body: 'Na hora de mover, uma pessoa decide. Discussão no meio do caminho mata o squad.', diagram: 'squad' },
  ], 'Numa scrim, faça as chamadas de rotação da sua equipe por 3 partidas.'),
  L('c2', 'Competitivo', 'Preparar uma scrim', 6, [
    { title: 'Antes de entrar', body: 'Combine o pouso, a função de cada um e quem chama a rotação.', diagram: 'squad' },
    { title: 'Depois de sair', body: 'Dez minutos de conversa sobre o que deu errado valem mais que outra partida.', diagram: 'squad' },
  ], 'Crie uma sala de Scrims e conduza uma revisão de 10 minutos depois.'),
  L('c3', 'Competitivo', 'Jogo em equipe no fim', 8, [
    { title: 'Trocar de papel', body: 'No endgame, quem tem mais material segura a altura e quem tem menos cobre por baixo.', diagram: 'squad' },
  ], 'Termine 3 partidas de squad com todos vivos no top 5.'),
];

export type Player = {
  id: string; nick: string; avatar: number; platform: string; region: string; level: Level;
  mode: Mode; wins: number; points: number; online: boolean; note?: string;
};
export const PLAYERS: Player[] = [
  { id: 'p1', nick: 'Lua.Clutch', avatar: 2, platform: 'PC', region: 'São Paulo', level: 'Competitivo', mode: 'Box Fight', wins: 142, points: 4820, online: true, note: 'Treina Box Fight às 21h' },
  { id: 'p2', nick: 'Tetris_BR', avatar: 7, platform: 'PlayStation', region: 'Rio de Janeiro', level: 'Avançado', mode: 'Zone Wars', wins: 118, points: 4415, online: true, note: 'Procura duo fixo' },
  { id: 'p3', nick: 'nando.edit', avatar: 4, platform: 'PC', region: 'Belo Horizonte', level: 'Competitivo', mode: 'Realistics', wins: 131, points: 4390, online: false, note: 'Joga scrims sábado' },
  { id: 'p4', nick: 'Bia_ZB', avatar: 9, platform: 'Xbox', region: 'Curitiba', level: 'Intermediário', mode: 'Zero Build', wins: 77, points: 3980, online: true, note: 'Zero Build, de noite' },
  { id: 'p5', nick: 'RampaReta', avatar: 1, platform: 'Mobile', region: 'Recife', level: 'Intermediário', mode: 'Build', wins: 64, points: 3710, online: true, note: 'Quer treinar edição' },
  { id: 'p6', nick: 'Gui.Storm', avatar: 11, platform: 'Switch', region: 'Porto Alegre', level: 'Iniciante', mode: 'Duplas', wins: 21, points: 3205, online: false, note: 'Começou este mês' },
  { id: 'p7', nick: 'kaze', avatar: 5, platform: 'PC', region: 'Fortaleza', level: 'Avançado', mode: 'X1', wins: 96, points: 3090, online: true },
  { id: 'p8', nick: 'Mari.Box', avatar: 3, platform: 'PlayStation', region: 'Salvador', level: 'Avançado', mode: 'Box Fight', wins: 88, points: 2975, online: false },
];

export type RoomState = 'aberta' | 'ao vivo' | 'concluída';
export type Room = {
  id: string; mode: Mode; title: string; when: string; host: string; filled: number; cap: number;
  privacy: 'Pública' | 'Só convidados'; state: RoomState; rules: string; group?: string; code: string; mine?: boolean;
};
export const ROOMS: Room[] = [
  { id: 'r1', mode: 'Box Fight', title: 'Box Fight 2v2', when: 'Hoje · 21:30', host: 'Lua.Clutch', filled: 6, cap: 8, privacy: 'Pública', state: 'aberta', rules: 'Melhor de 7 rounds. Sem itens curativos depois do round 3.', code: 'VX-4821' },
  { id: 'r2', mode: 'Zone Wars', title: 'Zone Wars treino', when: 'Hoje · 22:00', host: 'Tetris_BR', filled: 11, cap: 16, privacy: 'Pública', state: 'aberta', rules: '5 zonas móveis. Respawn desligado.', group: 'Build Masters', code: 'VX-1190' },
  { id: 'r3', mode: 'X1', title: 'X1 Realistics', when: 'Agora', host: 'kaze', filled: 1, cap: 2, privacy: 'Pública', state: 'ao vivo', rules: 'Primeiro a 5. Troca de lado a cada round.', code: 'VX-7310' },
  { id: 'r4', mode: 'Scrims', title: 'Scrim de quinta', when: 'Qui · 20:00', host: 'nando.edit', filled: 24, cap: 32, privacy: 'Só convidados', state: 'aberta', rules: '3 partidas, pontuação por colocação e eliminação.', group: 'Vantyx Competitive', code: 'VX-0042' },
  { id: 'r5', mode: 'Zero Build', title: 'Zero Build Nights', when: 'Hoje · 23:00', host: 'Bia_ZB', filled: 9, cap: 16, privacy: 'Pública', state: 'aberta', rules: 'Squads aleatórios. Respeito acima de tudo.', group: 'Zero Build Brasil', code: 'VX-5512' },
  { id: 'r6', mode: 'Duplas', title: 'Duplas para iniciantes', when: 'Sáb · 15:00', host: 'Gui.Storm', filled: 4, cap: 16, privacy: 'Pública', state: 'aberta', rules: 'Só jogadores com até nível 10 de aprendizado.', group: 'Primeiro Drop', code: 'VX-2208' },
];

export type Tournament = {
  id: string; name: string; mode: Mode; date: string; teams: number; cap: number; prize: string; format: string;
};
export const TOURNAMENTS: Tournament[] = [
  { id: 't1', name: 'Vantyx Community Cup', mode: 'Duplas', date: 'Sáb 14 dez · 19:00', teams: 22, cap: 32, prize: '1.000 VX + medalha de evento', format: 'Eliminatória simples' },
  { id: 't2', name: 'Clash de Construção', mode: 'Box Fight', date: 'Dom 15 dez · 18:00', teams: 8, cap: 8, prize: '500 VX + moldura', format: 'Eliminatória simples' },
  { id: 't3', name: 'Zero Build Nights', mode: 'Zero Build', date: 'Sex 20 dez · 21:00', teams: 11, cap: 16, prize: '300 VX', format: 'Pontos acumulados' },
];
// Chave demonstrativa do Clash de Construção (quartas, semi, final).
export const BRACKET = [
  [['Lua.Clutch', 'Mari.Box', 3, 1], ['Tetris_BR', 'RampaReta', 3, 2], ['nando.edit', 'kaze', 2, 3], ['Bia_ZB', 'Gui.Storm', 3, 0]],
  [['Lua.Clutch', 'Tetris_BR', 3, 2], ['kaze', 'Bia_ZB', null, null]],
  [['Lua.Clutch', 'a definir', null, null]],
] as const;

export type Post = {
  id: string; author: string; avatar: number; time: string; text: string; likes: number; comments: number;
  attach?: { kind: 'room'; roomId: string } | { kind: 'lesson'; lessonId: string };
  image?: string;
};
export const POSTS: Post[] = [
  { id: 'f1', author: 'Lua.Clutch', avatar: 2, time: '12 min', text: 'Abri sala de Box Fight 2v2 hoje às 21:30. Faltam duas vagas, quem treinou edição essa semana cola.', likes: 34, comments: 8, attach: { kind: 'room', roomId: 'r1' } },
  { id: 'f2', author: 'RampaReta', avatar: 1, time: '40 min', text: 'Terminei a aula de edição rápida e consegui 3 peças em 1,9s pela primeira vez. Jogando no celular, então tô feliz demais.', likes: 61, comments: 14, attach: { kind: 'lesson', lessonId: 'm2' } },
  { id: 'f3', author: 'Bia_ZB', avatar: 9, time: '2 h', text: 'Zero Build Nights hoje às 23h. Squads aleatórios, ninguém fica de fora.', likes: 22, comments: 3 },
  { id: 'f4', author: 'nando.edit', avatar: 4, time: '5 h', text: 'Dica de scrim: depois de cada partida, 10 minutos de revisão com a equipe. Sem caça às bruxas, só o que fazer diferente.', likes: 88, comments: 19 },
];

export type Group = { id: string; name: string; about: string; members: number; tag: string; hue: string; online: number; mode: Mode };
export const GROUPS: Group[] = [
  { id: 'g1', name: 'Build Masters', about: 'Treino diário de construção e edição.', members: 1840, tag: 'BM', hue: '#7EE0B5', online: 132, mode: 'Build' },
  { id: 'g2', name: 'Vantyx Competitive', about: 'Scrims, campeonatos e revisão de partidas.', members: 962, tag: 'VC', hue: '#FF9F7A', online: 58, mode: 'Scrims' },
  { id: 'g3', name: 'Primeiro Drop', about: 'Para quem está começando. Pergunte sem medo.', members: 3105, tag: 'PD', hue: '#8FB3FF', online: 241, mode: 'Duplas' },
  { id: 'g4', name: 'Zero Build Brasil', about: 'Tudo sobre o modo sem construção.', members: 1277, tag: 'ZB', hue: '#C9A7FF', online: 87, mode: 'Zero Build' },
];

export type Message = { id: string; author: string; avatar: number; text: string; time: string; me?: boolean };
export const MESSAGES: Message[] = [
  { id: 'm1', author: 'Tetris_BR', avatar: 7, text: 'Zone Wars às 22h confirmado, sala já tá aberta.', time: '20:41' },
  { id: 'm2', author: 'Lua.Clutch', avatar: 2, text: 'Vou depois do Box Fight. Guardem uma vaga.', time: '20:44' },
  { id: 'm3', author: 'RampaReta', avatar: 1, text: 'Alguém de mobile? Queria treinar edição antes.', time: '20:52' },
];

export const ACHIEVEMENTS = [
  { id: 'a1', name: 'Primeira aula', need: 1 },
  { id: 'a2', name: 'Três aulas', need: 3 },
  { id: 'a3', name: 'Uma trilha inteira', need: 6 },
  { id: 'a4', name: 'Primeira sala', need: -1 },
  { id: 'a5', name: 'Sequência de 7 dias', need: -2 },
  { id: 'a6', name: 'Campeonato', need: -3 },
] as const;

export const HISTORY = [
  { id: 'h1', what: 'Box Fight 2v2', when: 'Ontem', result: 'Venceu 4 de 7 rounds', state: 'concluída' as const },
  { id: 'h2', what: 'Zone Wars treino', when: 'Seg', result: 'Top 3 de 16', state: 'concluída' as const },
  { id: 'h3', what: 'Scrim de domingo', when: 'Dom', result: 'Sala cancelada pelo organizador', state: 'cancelada' as const },
];

export const RANK_CATEGORIES = ['Geral', 'X1', 'Box Fight', 'Realistics', 'Zone Wars', 'Duplas', 'Squads'] as const;
export const PERIODS = ['Semana', 'Mês', 'Temporada'] as const;

export const XP_PER_LEVEL = 500;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
