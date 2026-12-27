import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text } from '@/components/atoms';
import SearchBar from '@/components/molecules/SearchBar';
import StateMessage from '@/components/molecules/StateMessage';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { CATEGORY_LABELS } from '@/utils/categories';

type Props = {
  visible: boolean;
  recipes: readonly Recipe[];
  onSelect: (recipe: Recipe) => void;
  onClose: () => void;
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Liste de recettes dans une fenêtre modale, avec recherche : sert à choisir la recette d'une entrée du carnet. */
export default function RecipePickerModal({ visible, recipes, onSelect, onClose }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = normalize(query);
    return needle.length === 0 ? recipes : recipes.filter((recipe) => normalize(recipe.title).includes(needle));
  }, [recipes, query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ padding: spacing.md, gap: spacing.sm }}>
          <Text variant="subtitle">Choisir une recette</Text>
          <SearchBar value={query} onChangeText={setQuery} />
        </View>
        <FlatList
          data={filtered}
          keyExtractor={(recipe) => recipe.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={filtered.length === 0 ? { flexGrow: 1 } : { paddingHorizontal: spacing.md }}
          ListEmptyComponent={<StateMessage kind="empty" title="Aucune recette trouvée" />}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Choisir ${item.title}`}
              onPress={() => {
                setQuery('');
                onSelect(item);
              }}
              style={{ minHeight: 56, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.border }}
            >
              <Text variant="label">{item.title}</Text>
              <Text variant="caption" color="textMuted">
                {CATEGORY_LABELS[item.category]}
              </Text>
            </Pressable>
          )}
        />
        <View style={{ padding: spacing.md }}>
          <Button title="Fermer" variant="secondary" onPress={onClose} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
