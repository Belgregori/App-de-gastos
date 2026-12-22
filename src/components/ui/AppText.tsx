import { Text, type TextProps, type TextStyle } from 'react-native';

import { fonts } from '@/theme/tokens';
import { useThemeTokens } from '@/theme/ThemeProvider';

type TextTone = 'text' | 'muted' | 'accent' | 'danger' | 'success' | 'inverse';
type TextVariant = 'display' | 'title' | 'body' | 'label' | 'caption';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  tabular?: boolean;
}

const variantStyle: Record<TextVariant, TextStyle> = {
  display: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -0.8,
  },
  title: {
    fontFamily: fonts.displayRegular,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
};

export function AppText({
  variant = 'body',
  tone = 'text',
  tabular = false,
  style,
  ...props
}: AppTextProps) {
  const theme = useThemeTokens();
  const color =
    tone === 'muted'
      ? theme.muted
      : tone === 'accent'
        ? theme.accent
        : tone === 'danger'
          ? theme.danger
          : tone === 'success'
            ? theme.success
            : tone === 'inverse'
              ? theme.accentText
              : theme.text;

  return (
    <Text
      {...props}
      style={[
        variantStyle[variant],
        { color },
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
    />
  );
}
