import { Platform } from 'react-native';

// Escala neutra estrita: toda superfície e todo texto encaixam num destes degraus.
export const N = {
  0: '#0B0C0F', // barra de abas, fundo mais profundo
  1: '#121419', // fundo
  2: '#1A1D23', // superfície
  3: '#23272F', // superfície elevada, campos
  4: '#2E333D', // linhas fortes, trilhos
  5: '#4A505C', // ícones inativos
  6: '#8A909C', // texto terciário
  7: '#A9AEB8', // texto secundário
  8: '#F4F4F2', // giz: texto principal
} as const;

export const C = {
  bg: N[1],
  surface: N[2],
  raised: N[3],
  line: N[4],
  hairline: '#20242B',
  text: N[8],
  text2: N[7],
  text3: N[6],
  // Amarelo placar: progresso e ação principal. Nada mais.
  score: '#F2C230',
  onScore: N[1],
  // Vermelho: só "ao vivo / agora" e erro.
  live: '#D93A40',
  onLive: '#FFFFFF',
} as const;

// Cores de avatar são conteúdo do jogador, nunca cromo da interface.
export const AVATAR_HUES = ['#F2C230', '#8FB3FF', '#7EE0B5', '#FF9F7A', '#C9A7FF', '#F4F4F2'] as const;

export const F = {
  display: 'BarlowCondensed_800ExtraBold_Italic',
  displayBlack: 'BarlowCondensed_900Black_Italic',
  label: 'BarlowCondensed_700Bold',
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
} as const;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;
export const PAD = 20;
// Topo seguro: a área da câmera/status bar e, no mínimo, 20pt quando ela não existe (web, Android sem recorte).
// Depois dela vem o respiro de 16pt onde ficaria a barra de navegação (HIG / Material 3).
export const safeTop = (inset: number) => Math.max(inset, 20);
// Base segura: o indicador de início do iPhone ou, no mínimo, 16pt.
export const safeBottom = (inset: number) => Math.max(inset, 16);
export const R = { sm: 4, md: 8 } as const;

// Movimento: ease-out forte para entradas, springs críticos para objetos.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const SPRING = { damping: 26, stiffness: 320, mass: 1 } as const;
// Mola com um pingo de sobra para o que o dedo solta (botões, chips): vivo, sem quicar.
export const SPRING_SOFT = { damping: 16, stiffness: 260, mass: 0.8 } as const;
export const TAB_BAR = 64;

// Cada área do app tem um acento próprio, para o olho saber onde está. Amarelo continua sendo progresso e ação principal.
export const AREA = { learn: '#8FB3FF', compete: '#FF9F7A', community: '#7EE0B5', profile: '#C9A7FF' } as const;
// Cor por modalidade: a etiqueta da sala já diz o tipo de partida antes de ler.
export const MODE_HUE: Record<string, string> = {
  X1: '#FF9F7A', 'Box Fight': '#F2C230', Realistics: '#FF7A90', 'Zone Wars': '#8FB3FF', Build: '#7EE0B5',
  'Zero Build': '#C9A7FF', Duplas: '#7FD4E0', Trios: '#E0C27F', Squads: '#A9C97F', Scrims: '#F4F4F2',
};
// Fundo translúcido de um acento (hex de 6 dígitos + alfa).
export const tint = (hex: string, a = 0.14) => hex + Math.round(a * 255).toString(16).padStart(2, '0');
