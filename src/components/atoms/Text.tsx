import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import type { Colors } from '@/theme/colors';
import { useTheme } from '@/theme/ThemeContext';
import type { TextVariant } from '@/theme/typography';

type TextColor = keyof Pick<Colors, 'text' | 'textMuted' | 'primary' | 'error' | 'success'>;

type Props = RNTextProps & {
  variant?: TextVariant;
  color?: TextColor;
};

export default function Text({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const { theme } = useTheme();
  return <RNText {...rest} style={[theme.typography[variant], { color: theme.colors[color] }, style]} />;
}
