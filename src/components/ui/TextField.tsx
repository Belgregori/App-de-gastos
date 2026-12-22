import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { fonts } from '@/theme/tokens';
import { useThemeTokens } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string | null;
}

export function TextField({ label, error, style, ...props }: TextFieldProps) {
  const theme = useThemeTokens();

  return (
    <View style={styles.wrap}>
      <AppText variant="label" tone="muted">
        {label}
      </AppText>
      <TextInput
        placeholderTextColor={theme.muted}
        {...props}
        style={[
          styles.input,
          {
            color: theme.text,
            borderBottomColor: error ? theme.danger : theme.line,
            fontFamily: fonts.sans,
          },
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  input: {
    minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    fontSize: 18,
    paddingVertical: 8,
  },
});
