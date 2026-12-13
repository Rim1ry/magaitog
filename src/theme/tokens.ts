import { ViewStyle } from 'react-native';

export const colors = {
  canvas: '#F4F0E6',
  surface: '#FBF8F1',
  raised: '#FFFFFF',
  ink: '#1C1A17',
  ink2: '#4A463F',
  ink3: '#726C60',
  line: '#E2DCCF',
  line2: '#CDC5B3',
  accent: '#A85C2B',
  accentStrong: '#7E421C',
  accentSoft: '#F1E2D1',
  ok: '#5A6E4F',
  warn: '#8A6519',
  danger: '#94452F',
} as const;

export const fonts = {
  regular: 'GolosText_400Regular',
  medium: 'GolosText_500Medium',
  semibold: 'GolosText_600SemiBold',
  bold: 'GolosText_700Bold',
  mono: 'JetBrainsMono_500Medium',
} as const;

export const space = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 16,
  xl: 20,
  sheet: 24,
  pill: 999,
} as const;

export const type = {
  display: 34,
  h1: 28,
  h2: 21,
  h3: 17,
  body: 16,
  bodyS: 14,
  cap: 12,
  micro: 11,
} as const;

export const lineHeight = {
  display: 38,
  h1: 32,
  h2: 26,
  h3: 23,
  body: 24,
  bodyS: 20,
  cap: 16,
  micro: 14,
} as const;

export const shadows: Record<'sheet' | 'modal', ViewStyle> = {
  sheet: {
    shadowColor: '#1C1A17',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 8,
  },
  modal: {
    shadowColor: '#1C1A17',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 28,
    elevation: 10,
  },
};
