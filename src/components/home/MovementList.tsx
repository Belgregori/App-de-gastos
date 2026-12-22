import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import type { Movement } from '@/types';

import { MovementRow } from './MovementRow';

export function MovementList({ movements }: { movements: Movement[] }) {
  return (
    <View>
      <AppText variant="label" tone="muted">
        Últimos movimientos
      </AppText>
      <View style={{ marginTop: 8 }}>
        {movements.map((movement, index) => (
          <View key={movement.id}>
            {index > 0 ? <Divider /> : null}
            <MovementRow movement={movement} />
          </View>
        ))}
      </View>
    </View>
  );
}
