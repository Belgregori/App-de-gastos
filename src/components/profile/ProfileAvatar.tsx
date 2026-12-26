import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useUserStore } from '@/store/userStore';
import { useThemeTokens } from '@/theme/ThemeProvider';

interface ProfileAvatarProps {
  size?: number;
  onPress?: () => void;
}

export function ProfileAvatar({ size = 36, onPress }: ProfileAvatarProps) {
  const theme = useThemeTokens();
  const name = useUserStore((state) => state.name);
  const photoUri = useUserStore((state) => state.photoUri);
  const initial = (name?.trim().charAt(0) || 'L').toUpperCase();

  const content = photoUri ? (
    <Image source={{ uri: photoUri }} style={{ width: size, height: size }} contentFit="cover" />
  ) : (
    <View style={[styles.fallback, { width: size, height: size, backgroundColor: theme.surface }]}>
      <AppText variant="caption">{initial}</AppText>
    </View>
  );

  if (!onPress) {
    return <View style={[styles.frame, { borderColor: theme.line, width: size, height: size }]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Abrir perfil"
      onPress={onPress}
      style={[styles.frame, { borderColor: theme.line, width: size, height: size }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
