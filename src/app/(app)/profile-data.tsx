import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useUserStore } from '@/store/userStore';
import type { EmploymentStatus } from '@/types';
import { sanitizeDisplayName, validateDisplayName } from '@/utils/validation';

const EMPLOYMENT: { id: EmploymentStatus; label: string }[] = [
  { id: 'en-blanco', label: 'En blanco' },
  { id: 'informal', label: 'Informal' },
  { id: 'monotributo', label: 'Monotributo' },
  { id: 'no-trabaja', label: 'No trabaja' },
  { id: 'jubilado', label: 'Jubilado/a' },
  { id: 'otro', label: 'Otro' },
];

export default function ProfileDataScreen() {
  const router = useRouter();
  const storedName = useUserStore((state) => state.name) ?? '';
  const storedCity = useUserStore((state) => state.city);
  const storedEmployment = useUserStore((state) => state.employment);
  const storedOccupation = useUserStore((state) => state.occupation);
  const setName = useUserStore((state) => state.setName);
  const setCity = useUserStore((state) => state.setCity);
  const setEmployment = useUserStore((state) => state.setEmployment);
  const setOccupation = useUserStore((state) => state.setOccupation);

  const [name, setNameDraft] = useState(storedName);
  const [city, setCityDraft] = useState(storedCity);
  const [employment, setEmploymentDraft] = useState<EmploymentStatus | ''>(storedEmployment ?? '');
  const [occupation, setOccupationDraft] = useState(storedOccupation);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const markDirty = () => setSaved(false);

  const save = () => {
    const nextError = validateDisplayName(name);
    if (nextError) {
      setError(nextError);
      setSaved(false);
      return;
    }
    setName(sanitizeDisplayName(name));
    setCity(city);
    setEmployment(employment || null);
    setOccupation(occupation);
    setSaved(true);
  };

  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Volver al perfil" onPress={() => router.push('/profile')}>
        <AppText variant="caption" tone="accent">
          Volver al perfil
        </AppText>
      </Pressable>
      <View style={styles.header}>
        <AppText variant="label" tone="muted">
          Perfil
        </AppText>
        <AppText variant="title">Datos personales</AppText>
      </View>
      <TextField
        label="Nombre"
        value={name}
        onChangeText={(value) => {
          setNameDraft(value);
          setError(null);
          markDirty();
        }}
        autoCapitalize="words"
        error={error}
      />
      <TextField
        label="Dónde vivís"
        value={city}
        onChangeText={(value) => {
          setCityDraft(value);
          markDirty();
        }}
        placeholder="Ciudad o barrio"
      />
      <ChoiceRow
        label="Situación laboral"
        value={employment}
        options={EMPLOYMENT}
        onChange={(id) => {
          setEmploymentDraft(id as EmploymentStatus);
          markDirty();
        }}
      />
      <TextField
        label="Ocupación"
        value={occupation}
        onChangeText={(value) => {
          setOccupationDraft(value);
          markDirty();
        }}
        placeholder="A qué te dedicás"
      />
      <Button label="Guardar datos" onPress={save} />
      {saved ? (
        <AppText variant="caption" tone="muted">
          Tus datos quedaron guardados.
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
});
