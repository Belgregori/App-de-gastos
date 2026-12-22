import { useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useThemeTokens } from '@/theme/ThemeProvider';
import type { BackdropLayer } from '@/types';

interface Spark {
  x: number;
  y: number;
  r: number;
  opacity: number;
}

function seededUnit(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function buildSparks(width: number, height: number, count: number): Spark[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = index + 1;
    return {
      x: seededUnit(seed * 1.7) * width,
      y: seededUnit(seed * 2.9) * height,
      r: 0.35 + seededUnit(seed * 4.1) * 0.85,
      opacity: 0.16 + seededUnit(seed * 5.3) * 0.32,
    };
  });
}

function HaloLayer({
  layer,
  width,
  height,
  intensity,
  index,
}: {
  layer: BackdropLayer;
  width: number;
  height: number;
  intensity: number;
  index: number;
}) {
  const gradientId = `halo-${index}`;
  const cx = layer.cx * width;
  const cy = layer.cy * height;
  const rx = Math.max(layer.rx * width, 1);
  const ry = Math.max(layer.ry * height, 1);

  return (
    <>
      <Defs>
        <RadialGradient id={gradientId} cx={cx} cy={cy} rx={rx} ry={ry} gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor={layer.color} stopOpacity={layer.opacity * intensity} />
          <Stop offset="58%" stopColor={layer.color} stopOpacity={layer.opacity * intensity * 0.38} />
          <Stop offset="100%" stopColor={layer.color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${gradientId})`} />
    </>
  );
}

export function AtmosphericBackdrop() {
  const theme = useThemeTokens();
  const [size, setSize] = useState({ width: 0, height: 0 });

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
  };

  const sparks = useMemo(() => {
    if (!theme.atmospheric || size.width === 0 || size.height === 0) {
      return [];
    }
    const density = Math.round((size.width * size.height) / 18000);
    return buildSparks(size.width, size.height, Math.min(88, Math.max(32, density)));
  }, [size.height, size.width, theme.atmospheric]);

  if (!theme.atmospheric || !theme.backdrop) {
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: theme.background }]} />;
  }

  const { backdrop, haloIntensity } = theme;
  const grainOpacity = backdrop.grain * haloIntensity;
  const sparkOpacity = backdrop.spark * haloIntensity;

  return (
    <View pointerEvents="none" onLayout={onLayout} style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: backdrop.edge }]} />
      {size.width > 0 && size.height > 0 ? (
        <Svg width={size.width} height={size.height}>
          <Rect x={0} y={0} width={size.width} height={size.height} fill={backdrop.base} />
          {backdrop.layers.map((layer, index) => (
            <HaloLayer
              key={`${backdrop.id}-${index}`}
              layer={layer}
              width={size.width}
              height={size.height}
              intensity={haloIntensity}
              index={index}
            />
          ))}
          {sparks.map((spark, index) => (
            <Circle
              key={`spark-${index}`}
              cx={spark.x}
              cy={spark.y}
              r={spark.r}
              fill="#F3F0E8"
              opacity={spark.opacity * sparkOpacity}
            />
          ))}
          {sparks.map((spark, index) => (
            <Rect
              key={`grain-${index}`}
              x={(spark.x + 1.5) % size.width}
              y={(spark.y + 2.25) % size.height}
              width={1}
              height={1}
              fill="#C9C2B6"
              opacity={grainOpacity}
            />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}
