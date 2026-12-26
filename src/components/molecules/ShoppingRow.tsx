import { Pressable } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';

type Props = {
  item: ShoppingItem;
  onToggle: (itemId: string) => void;
};

/** Ligne de la liste de courses : case à cocher, quantité, unité, nom (barré une fois acheté). */
export default function ShoppingRow({ item, onToggle }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const label = `${formatQuantity(item.quantity)} ${item.unit} ${item.name}`.replace(/\s+/g, ' ').trim();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: item.checked }}
      onPress={() => onToggle(item.id)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, paddingVertical: spacing.xs }}
    >
      <Ionicons
        name={item.checked ? 'checkbox' : 'square-outline'}
        size={26}
        color={item.checked ? colors.primary : colors.textMuted}
      />
      <Text
        style={{
          flex: 1,
          textDecorationLine: item.checked ? 'line-through' : 'none',
          color: item.checked ? colors.textMuted : colors.text,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
