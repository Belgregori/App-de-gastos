import { Pressable, StyleSheet, View } from 'react-native';

import { useLedgerStore } from '@/store/ledgerStore';
import { periodLabel, shiftPeriod } from '@/utils/period';

import { AppText } from './ui/AppText';

export function PeriodSwitcher() {
  const period = useLedgerStore((state) => state.period);
  const setPeriod = useLedgerStore((state) => state.setPeriod);

  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" onPress={() => setPeriod(shiftPeriod(period, -1))}>
        <AppText tone="accent">Anterior</AppText>
      </Pressable>
      <AppText variant="caption">{periodLabel(period)}</AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" onPress={() => setPeriod(shiftPeriod(period, 1))}>
        <AppText tone="accent">Siguiente</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
