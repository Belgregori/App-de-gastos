import { useRouter } from 'expo-router';
import { CreditCard, Download, MessageCircle, PiggyBank, Settings, Tags, Upload } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { useThemeTokens } from '@/theme/ThemeProvider';

const LINKS = [
  { href: '/cards', label: 'Tarjetas', hint: 'Cierre, saldo a pagar y vencimientos', icon: CreditCard },
  { href: '/budgets', label: 'Presupuesto', hint: 'Topes y avisos', icon: PiggyBank },
  { href: '/organize', label: 'Organizar', hint: 'Categorías, espacios y dólar', icon: Tags },
  { href: '/import', label: 'Importar', hint: 'Resúmenes con revisión previa', icon: Upload },
  { href: '/assistant', label: 'Asistente', hint: 'Preguntas sobre tus gastos', icon: MessageCircle },
  { href: '/export', label: 'Exportar', hint: 'Excel, PDF y respaldos', icon: Download },
  { href: '/profile', label: 'Perfil', hint: 'Foto, datos y preferencias', icon: Settings },
] as const;

export default function MoreScreen() {
  const router = useRouter();
  const theme = useThemeTokens();

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Más
      </AppText>
      <AppText variant="title">Cada función, a la vista</AppText>
      {LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <Pressable
            key={item.href}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => router.push(item.href)}
            style={[styles.row, { borderBottomColor: theme.line }]}
          >
            <Icon size={18} color={theme.accent} strokeWidth={1.5} />
            <View style={styles.copy}>
              <AppText>{item.label}</AppText>
              <AppText variant="caption" tone="muted">
                {item.hint}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  copy: {
    gap: 2,
  },
});
