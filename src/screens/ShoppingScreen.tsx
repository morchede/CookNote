import { useMemo, useState } from 'react';
import { Alert, SectionList, Switch, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import ShoppingRow from '@/components/molecules/ShoppingRow';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useShoppingProgress } from '@/hooks/useShoppingProgress';
import { selectShoppingItems, useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import { mergeIdenticalItems } from '@/utils/mergeShoppingItems';
import { buildSections, type ShoppingSection } from '@/utils/shoppingSections';

export default function ShoppingScreen() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const userId = useCurrentUserId();

  const items = useShoppingStore(selectShoppingItems(userId));
  const { done, total } = useShoppingProgress();
  const toggleItem = useShoppingStore((s) => s.toggleItem);
  const removeChecked = useShoppingStore((s) => s.removeChecked);
  const clearAll = useShoppingStore((s) => s.clearAll);
  const setItemsChecked = useShoppingStore((s) => s.setItemsChecked);

  // Bonus X2 : affichage fusionné (état local, jamais écrit dans un store).
  const [merged, setMerged] = useState(false);

  // Sections recalculées seulement quand la liste ou le mode d'affichage change.
  const sections = useMemo<ShoppingSection[]>(() => {
    if (!merged) return buildSections(items);
    const lines = mergeIdenticalItems(items);
    return [
      {
        recipeId: 'merged',
        title: 'Tous les ingrédients',
        // Une ligne fusionnée est affichée comme un article ; son id est la clé de regroupement.
        data: lines.map((line) => ({
          id: line.key,
          recipeId: 'merged',
          recipeTitle: line.recipeTitles.join(', '),
          name: line.name,
          quantity: line.quantity,
          unit: line.unit,
          checked: line.checked,
        })),
      },
    ];
  }, [items, merged]);

  if (userId === null) return null;

  if (total === 0) {
    return (
      <StateMessage
        kind="empty"
        title="Votre liste de courses est vide"
        message="Ouvrez une recette puis touchez « Ajouter à ma liste de courses »."
      />
    );
  }

  const confirmClearAll = () =>
    Alert.alert('Tout vider', 'Supprimer tous les articles de la liste ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Tout vider', style: 'destructive', onPress: () => clearAll(userId) },
    ]);

  const handleToggle = (itemId: string) => {
    if (!merged) {
      toggleItem(userId, itemId);
      return;
    }
    // Ligne fusionnée : on coche (ou décoche) tous les articles qu'elle regroupe.
    const line = mergeIdenticalItems(items).find((candidate) => candidate.key === itemId);
    if (line) setItemsChecked(userId, line.itemIds, !line.checked);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <Text variant="subtitle" accessibilityRole="summary">
          {`${done} / ${total} articles achetés`}
        </Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button
            title="Supprimer les cochés"
            variant="secondary"
            disabled={done === 0}
            onPress={() => removeChecked(userId)}
            style={{ flex: 1 }}
          />
          <Button title="Tout vider" variant="secondary" onPress={confirmClearAll} style={{ flex: 1 }} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, minHeight: 48 }}>
        <Text style={{ flex: 1 }}>Fusionner les ingrédients identiques</Text>
        <Switch
          accessibilityLabel="Fusionner les ingrédients identiques"
          value={merged}
          onValueChange={setMerged}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.background}
        />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: spacing.lg }}
        renderSectionHeader={({ section }) => (
          <View style={{ backgroundColor: colors.background, paddingVertical: spacing.sm }}>
            <Text variant="label" color="primary">
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item }) => <ShoppingRow item={item} onToggle={handleToggle} />}
      />
    </View>
  );
}
