import { MD3LightTheme, configureFonts } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';

// ─── HMMJ Brand Colors (inspired by the logo) ───
const brandColors = {
  blue: '#1565C0',
  blueLight: '#1E88E5',
  blueDark: '#0D47A1',
  green: '#2E7D32',
  greenLight: '#43A047',
  red: '#C62828',
  redLight: '#E53935',
  purple: '#7B1FA2',
  purpleLight: '#9C27B0',
  gold: '#F9A825',
  white: '#FFFFFF',
  offWhite: '#F5F7FA',
  grey50: '#FAFAFA',
  grey100: '#F5F5F5',
  grey200: '#EEEEEE',
  grey300: '#E0E0E0',
  grey400: '#BDBDBD',
  grey500: '#9E9E9E',
  grey600: '#757575',
  grey700: '#616161',
  grey800: '#424242',
  grey900: '#212121',
  black: '#000000',
};

// ─── Custom MD3 Theme ───
export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: brandColors.blue,
    onPrimary: brandColors.white,
    primaryContainer: '#BBDEFB',
    onPrimaryContainer: brandColors.blueDark,
    secondary: brandColors.green,
    onSecondary: brandColors.white,
    secondaryContainer: '#C8E6C9',
    onSecondaryContainer: '#1B5E20',
    tertiary: brandColors.purple,
    onTertiary: brandColors.white,
    tertiaryContainer: '#E1BEE7',
    onTertiaryContainer: '#4A148C',
    error: brandColors.red,
    onError: brandColors.white,
    errorContainer: '#FFCDD2',
    onErrorContainer: '#B71C1C',
    background: brandColors.white,
    onBackground: brandColors.grey900,
    surface: brandColors.white,
    onSurface: brandColors.grey900,
    surfaceVariant: brandColors.offWhite,
    onSurfaceVariant: brandColors.grey700,
    outline: brandColors.grey400,
    outlineVariant: brandColors.grey200,
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level0: 'transparent',
      level1: brandColors.white,
      level2: brandColors.grey50,
      level3: brandColors.grey100,
      level4: brandColors.grey100,
      level5: brandColors.grey200,
    },
  },
  roundness: 12,
};

// ─── Spacing System (4px grid) ───
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

// ─── Stock Badge Colors ───
export const stockColors = {
  healthy: brandColors.green,      // >= 10
  warning: brandColors.gold,       // 5-9
  critical: brandColors.red,       // 1-4
  outOfStock: brandColors.grey600, // 0
} as const;

export const getStockColor = (count: number): string => {
  if (count === 0) return stockColors.outOfStock;
  if (count < 5) return stockColors.critical;
  if (count < 10) return stockColors.warning;
  return stockColors.healthy;
};

export const getStockLabel = (count: number): string => {
  if (count === 0) return 'Out of Stock';
  if (count < 5) return `Only ${count} left!`;
  if (count < 10) return `${count} left`;
  return `${count} in stock`;
};

export { brandColors };
