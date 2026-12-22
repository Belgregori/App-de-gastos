import { Pressable, StyleSheet, View } from 'react-native';

import { useThemeTokens } from '@/theme/ThemeProvider';

interface ColorSwatchProps {
  color: string;
  selected: boolean;
  onPress: () => void;
  label: string;
}

export function ColorSwatch({ color, selected, onPress, label }: ColorSwatchProps) {
  const theme = useThemeTokens();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.hit, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View
        style={[
          styles.swatch,
          {
            backgroundColor: color,
            borderColor: selected ? theme.text : theme.line,
            borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
          },
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    padding: 2,
  },
  swatch: {
    width: 28,
    height: 28,
  },
});
