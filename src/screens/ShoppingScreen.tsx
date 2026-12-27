import { useMemo } from 'react';
import { Alert, SectionList, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import ShoppingRow from '@/components/molecules/ShoppingRow';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useShoppingProgress } from '@/hooks/useShoppingProgress';
import { selectShoppingItems, useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import { buildSections } from '@/utils/shoppingSections';

export default function ShoppingScreen() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const userId = useCurrentUserId();

  const items = useShoppingStore(selectShoppingItems(userId));
  const { done, total } = useShoppingProgress();
  const toggleItem = useShoppingStore((s) => s.toggleItem);
  const removeChecked = useShoppingStore((s) => s.removeChecked);
  const clearAll = useShoppingStore((s) => s.clearAll);

  // Sections recalculées seulement quand la liste change.
  const sections = useMemo(() => buildSections(items), [items]);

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
        renderItem={({ item }) => <ShoppingRow item={item} onToggle={(itemId) => toggleItem(userId, itemId)} />}
      />
    </View>
  );
}
