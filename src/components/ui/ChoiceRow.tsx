import { Pressable, StyleSheet, View } from 'react-native';

import { useThemeTokens } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

interface Choice {
  id: string;
  label: string;
}

interface ChoiceRowProps {
  label: string;
  value: string;
  options: Choice[];
  onChange: (id: string) => void;
}

export function ChoiceRow({ label, value, options, onChange }: ChoiceRowProps) {
  const theme = useThemeTokens();

  return (
    <View style={styles.wrap}>
      <AppText variant="label" tone="muted">
        {label}
      </AppText>
      <View style={styles.row}>
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              onPress={() => onChange(option.id)}
              style={[
                styles.choice,
                {
                  borderColor: selected ? theme.text : theme.line,
                  backgroundColor: selected ? theme.surface : 'transparent',
                },
              ]}
            >
              <AppText variant="caption">{option.label}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
