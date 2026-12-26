import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from './BackButton';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  safeTop?: boolean;
}

export function Screen({ children, scroll = true, safeTop = false }: ScreenProps) {
  const body = (
    <>
      <BackButton />
      {children}
    </>
  );
  const content = scroll ? (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {body}
    </ScrollView>
  ) : (
    <View style={styles.content}>{body}</View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={safeTop ? ['top', 'left', 'right'] : ['left', 'right']}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 28,
  },
});
