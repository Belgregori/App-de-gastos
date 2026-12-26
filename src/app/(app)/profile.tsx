import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ProfileAvatar } from '@/components/profile/ProfileAvatar';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { pickProfilePhoto } from '@/services/profile';
import { useUserStore } from '@/store/userStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import { sanitizeDisplayName, validateDisplayName } from '@/utils/validation';

const LINKS = [
  { href: '/profile-data', label: 'Datos personales', hint: 'Nombre, ciudad y trabajo' },
  { href: '/profile-preferences', label: 'Preferencias', hint: 'Colores, bloqueo y apariencia' },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const storedName = useUserStore((state) => state.name) ?? '';
  const setName = useUserStore((state) => state.setName);
  const setPhotoUri = useUserStore((state) => state.setPhotoUri);
  const [name, setNameDraft] = useState(storedName);
  const [error, setError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const changePhoto = async () => {
    try {
      const uri = await pickProfilePhoto();
      if (uri) {
        setPhotoUri(uri);
        setPhotoError(null);
      }
    } catch (caught) {
      setPhotoError(caught instanceof Error ? caught.message : 'No pudimos cambiar la foto.');
    }
  };

  const saveName = () => {
    const nextError = validateDisplayName(name);
    if (nextError) {
      setError(nextError);
      setSaved(false);
      return;
    }
    setName(sanitizeDisplayName(name));
    setSaved(true);
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <ProfileAvatar size={84} />
        <AppText variant="title">{storedName}</AppText>
        <Button label="Cambiar foto" variant="ghost" onPress={() => void changePhoto()} />
        {photoError ? (
          <AppText variant="caption" tone="muted">
            {photoError}
          </AppText>
        ) : null}
      </View>

      <View style={styles.block}>
        <TextField
          label="Nombre personal"
          value={name}
          onChangeText={(value) => {
            setNameDraft(value);
            setError(null);
            setSaved(false);
          }}
          autoCapitalize="words"
          error={error}
        />
        <Button label="Guardar nombre" onPress={saveName} />
        {saved ? (
          <AppText variant="caption" tone="muted">
            El saludo ya usa este nombre.
          </AppText>
        ) : null}
      </View>

      {LINKS.map((item) => (
        <Pressable
          key={item.href}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          onPress={() => router.push(item.href)}
          style={[styles.row, { borderBottomColor: theme.line }]}
        >
          <AppText>{item.label}</AppText>
          <AppText variant="caption" tone="muted">
            {item.hint}
          </AppText>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'flex-start',
    gap: 12,
  },
  block: {
    gap: 14,
  },
  row: {
    gap: 4,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
