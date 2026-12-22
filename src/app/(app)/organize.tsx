import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useLedgerStore } from '@/store/ledgerStore';
import type { Category } from '@/types';
import { createId } from '@/utils/period';

const COLORS = ['#1F4A3A', '#8C3A2F', '#1F3A5F', '#B4532A', '#0F5C6B', '#3D3A32'];

export default function OrganizeScreen() {
  const categories = useLedgerStore((state) => state.categories);
  const tags = useLedgerStore((state) => state.tags);
  const rate = useLedgerStore((state) => state.exchangeRateUsd);
  const upsertCategory = useLedgerStore((state) => state.upsertCategory);
  const upsertTag = useLedgerStore((state) => state.upsertTag);
  const setExchangeRateUsd = useLedgerStore((state) => state.setExchangeRateUsd);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<Category['kind']>('expense');
  const [color, setColor] = useState(COLORS[0]);
  const [subcategory, setSubcategory] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.id ?? '');
  const [tagName, setTagName] = useState('');
  const [rateDraft, setRateDraft] = useState(String(rate));

  const saveCategory = () => {
    if (name.trim().length < 2) {
      return;
    }
    upsertCategory({
      id: createId('cat'),
      name: name.trim(),
      kind,
      icon: 'Tags',
      color,
      subcategories: [],
    });
    setName('');
  };

  const saveSubcategory = () => {
    const category = categories.find((item) => item.id === selectedCategory);
    if (!category || subcategory.trim().length < 2) {
      return;
    }
    upsertCategory({
      ...category,
      subcategories: [
        ...category.subcategories,
        { id: createId('sub'), name: subcategory.trim(), icon: category.icon, color: category.color },
      ],
    });
    setSubcategory('');
  };

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Organización
      </AppText>
      <AppText variant="title">Categorías, espacios y moneda</AppText>

      {categories.map((category) => (
        <View key={category.id} style={styles.block}>
          <AppText>
            {category.name} · {category.kind}
          </AppText>
          <AppText variant="caption" tone="muted">
            {category.subcategories.map((item) => item.name).join(' · ') || 'Sin subcategorías'}
          </AppText>
        </View>
      ))}

      <TextField label="Nueva categoría" value={name} onChangeText={setName} />
      <ChoiceRow
        label="Tipo"
        value={kind}
        options={[
          { id: 'expense', label: 'Gasto' },
          { id: 'income', label: 'Ingreso' },
        ]}
        onChange={(id) => setKind(id as Category['kind'])}
      />
      <ChoiceRow
        label="Color"
        value={color}
        options={COLORS.map((item) => ({ id: item, label: item }))}
        onChange={setColor}
      />
      <Button label="Crear categoría" onPress={saveCategory} />

      <ChoiceRow
        label="Agregar subcategoría a"
        value={selectedCategory}
        options={categories.map((category) => ({ id: category.id, label: category.name }))}
        onChange={setSelectedCategory}
      />
      <TextField label="Subcategoría" value={subcategory} onChangeText={setSubcategory} />
      <Button label="Guardar subcategoría" variant="ghost" onPress={saveSubcategory} />

      <TextField label="Nueva etiqueta o espacio" value={tagName} onChangeText={setTagName} />
      <Button
        label="Crear espacio"
        variant="ghost"
        onPress={() => {
          if (tagName.trim().length < 2) {
            return;
          }
          upsertTag({ id: createId('tag'), name: tagName.trim(), color: '#1F3A5F', kind: 'space' });
          setTagName('');
        }}
      />
      {tags.map((tag) => (
        <AppText key={tag.id} variant="caption" tone="muted">
          {tag.kind === 'space' ? 'Espacio' : 'Etiqueta'} · {tag.name}
        </AppText>
      ))}

      <TextField label="Tipo de cambio USD a ARS" value={rateDraft} onChangeText={setRateDraft} keyboardType="decimal-pad" />
      <Button
        label="Guardar tipo de cambio"
        onPress={() => {
          const next = Number(rateDraft.replace(',', '.'));
          if (Number.isFinite(next) && next > 0) {
            setExchangeRateUsd(next);
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 4,
  },
});
