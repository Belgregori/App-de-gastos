import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { IntensitySlider } from '@/components/settings/IntensitySlider';
import { ColorSwatch } from '@/components/ui/ColorSwatch';
import { AppText } from '@/components/ui/AppText';
import { TextField } from '@/components/ui/TextField';
import { useThemeStore } from '@/store/themeStore';
import { DARK_BACKDROP_PRESETS } from '@/theme/backdrops';
import { isDarkColor, isHexColor, normalizeHex } from '@/theme/color';
import { useThemeTokens } from '@/theme/ThemeProvider';
import { ACCENT_SWATCHES, BACKGROUND_SWATCHES, SURFACE_SWATCHES } from '@/theme/tokens';
import type { ThemeMode } from '@/types';

const MODES: { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Claro' },
  { id: 'dark', label: 'Oscuro' },
  { id: 'custom', label: 'A medida' },
];

export function ThemeControls() {
  const theme = useThemeTokens();
  const mode = useThemeStore((state) => state.mode);
  const accent = useThemeStore((state) => state.accent);
  const background = useThemeStore((state) => state.background);
  const surface = useThemeStore((state) => state.surface);
  const darkPreset = useThemeStore((state) => state.darkPreset);
  const haloIntensity = useThemeStore((state) => state.haloIntensity);
  const setMode = useThemeStore((state) => state.setMode);
  const setAccent = useThemeStore((state) => state.setAccent);
  const setBackground = useThemeStore((state) => state.setBackground);
  const setSurface = useThemeStore((state) => state.setSurface);
  const setDarkPreset = useThemeStore((state) => state.setDarkPreset);
  const setHaloIntensity = useThemeStore((state) => state.setHaloIntensity);
  const showAtmosphere = mode === 'dark' || (mode === 'custom' && isDarkColor(background));

  const [accentDraft, setAccentDraft] = useState(accent);
  const [backgroundDraft, setBackgroundDraft] = useState(background);
  const [surfaceDraft, setSurfaceDraft] = useState(surface);

  useEffect(() => {
    setAccentDraft(accent);
  }, [accent]);

  useEffect(() => {
    setBackgroundDraft(background);
  }, [background]);

  useEffect(() => {
    setSurfaceDraft(surface);
  }, [surface]);

  const applyDraft = (value: string, apply: (hex: string) => void, setDraft: (next: string) => void) => {
    setDraft(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      apply(normalized);
      setDraft(normalized);
    }
  };

  return (
    <View style={styles.section}>
      <AppText variant="label" tone="muted">
        Apariencia
      </AppText>

      <View style={styles.modes}>
        {MODES.map((item) => {
          const selected = mode === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => setMode(item.id)}
              style={[
                styles.mode,
                {
                  borderColor: selected ? theme.text : theme.line,
                  backgroundColor: selected ? theme.surface : 'transparent',
                },
              ]}
            >
              <AppText variant="caption">{item.label}</AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.block}>
        <AppText variant="caption" tone="muted">
          Color de acento
        </AppText>
        <View style={styles.swatches}>
          {ACCENT_SWATCHES.map((color) => (
            <ColorSwatch
              key={color}
              color={color}
              selected={accent === color}
              label={`Acento ${color}`}
              onPress={() => {
                setAccent(color);
                setAccentDraft(color);
              }}
            />
          ))}
        </View>
        <TextField
          label="Acento a medida"
          value={accentDraft}
          autoCapitalize="characters"
          onChangeText={(value) => applyDraft(value, setAccent, setAccentDraft)}
          error={accentDraft.length > 0 && !isHexColor(normalizeHex(accentDraft) ?? '') ? 'Usá un hex de 6 dígitos.' : null}
        />
      </View>

      {showAtmosphere ? (
        <View style={styles.block}>
          <AppText variant="caption" tone="muted">
            Fondo oscuro
          </AppText>
          <View style={styles.presets}>
            {DARK_BACKDROP_PRESETS.map((preset) => {
              const selected = darkPreset === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  accessibilityRole="button"
                  accessibilityLabel={preset.name}
                  onPress={() => setDarkPreset(preset.id)}
                  style={[
                    styles.preset,
                    {
                      borderColor: selected ? theme.text : theme.line,
                      backgroundColor: preset.base,
                    },
                  ]}
                >
                  <View style={[styles.presetHalo, { backgroundColor: preset.layers[1]?.color ?? preset.base }]} />
                  <AppText variant="caption" style={{ color: '#F3F0E8' }}>
                    {preset.name}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <IntensitySlider value={haloIntensity} onChange={setHaloIntensity} />
        </View>
      ) : null}

      {mode === 'custom' ? (
        <>
          <View style={styles.block}>
            <AppText variant="caption" tone="muted">
              Fondo
            </AppText>
            <View style={styles.swatches}>
              {BACKGROUND_SWATCHES.map((color) => (
                <ColorSwatch
                  key={color}
                  color={color}
                  selected={background === color}
                  label={`Fondo ${color}`}
                  onPress={() => {
                    setBackground(color);
                    setBackgroundDraft(color);
                  }}
                />
              ))}
            </View>
            <TextField
              label="Fondo a medida"
              value={backgroundDraft}
              autoCapitalize="characters"
              onChangeText={(value) => applyDraft(value, setBackground, setBackgroundDraft)}
              error={
                backgroundDraft.length > 0 && !isHexColor(normalizeHex(backgroundDraft) ?? '')
                  ? 'Usá un hex de 6 dígitos.'
                  : null
              }
            />
          </View>

          <View style={styles.block}>
            <AppText variant="caption" tone="muted">
              Superficie
            </AppText>
            <View style={styles.swatches}>
              {SURFACE_SWATCHES.map((color) => (
                <ColorSwatch
                  key={color}
                  color={color}
                  selected={surface === color}
                  label={`Superficie ${color}`}
                  onPress={() => {
                    setSurface(color);
                    setSurfaceDraft(color);
                  }}
                />
              ))}
            </View>
            <TextField
              label="Superficie a medida"
              value={surfaceDraft}
              autoCapitalize="characters"
              onChangeText={(value) => applyDraft(value, setSurface, setSurfaceDraft)}
              error={
                surfaceDraft.length > 0 && !isHexColor(normalizeHex(surfaceDraft) ?? '')
                  ? 'Usá un hex de 6 dígitos.'
                  : null
              }
            />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 18,
  },
  modes: {
    flexDirection: 'row',
    gap: 8,
  },
  mode: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  block: {
    gap: 12,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  preset: {
    width: '47%',
    minHeight: 72,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  presetHalo: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: 43,
    top: -18,
    right: -12,
    opacity: 0.7,
  },
});
