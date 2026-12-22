import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useThemeTokens } from '@/theme/ThemeProvider';

interface IntensitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

export function IntensitySlider({ value, onChange }: IntensitySliderProps) {
  const theme = useThemeTokens();
  const widthRef = useRef(1);
  const [width, setWidth] = useState(1);

  const updateFromX = (x: number) => {
    const next = Math.min(1, Math.max(0.18, x / widthRef.current));
    onChange(Number(next.toFixed(2)));
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => updateFromX(event.nativeEvent.locationX),
      onPanResponderMove: (event) => updateFromX(event.nativeEvent.locationX),
    }),
  ).current;

  const onLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.max(event.nativeEvent.layout.width, 1);
    widthRef.current = nextWidth;
    setWidth(nextWidth);
  };

  const fillWidth = Math.max(8, value * width);

  return (
    <View style={styles.wrap}>
      <View style={styles.labels}>
        <AppText variant="caption" tone="muted">
          Intensidad del halo
        </AppText>
        <AppText variant="caption" tabular>
          {Math.round(value * 100)}%
        </AppText>
      </View>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Intensidad del halo"
        accessibilityValue={{ min: 18, max: 100, now: Math.round(value * 100) }}
        onLayout={onLayout}
        style={[styles.track, { borderColor: theme.line, backgroundColor: theme.surface }]}
        {...pan.panHandlers}
      >
        <View style={[styles.fill, { width: fillWidth, backgroundColor: theme.accent }]} />
        <View
          style={[
            styles.thumb,
            {
              left: Math.max(0, fillWidth - 7),
              backgroundColor: theme.text,
              borderColor: theme.background,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 18,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    opacity: 0.85,
  },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
