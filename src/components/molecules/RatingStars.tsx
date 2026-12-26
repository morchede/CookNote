import { Pressable, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  /** Note de 0 à 5. */
  value: number;
  /** Absent : affichage seul (lecture). Présent : les étoiles sont touchables. */
  onChange?: (rating: number) => void;
  size?: number;
};

const STARS = [1, 2, 3, 4, 5] as const;

export default function RatingStars({ value, onChange, size = 24 }: Props) {
  const { theme } = useTheme();
  const filled = Math.round(value);

  return (
    <View
      style={{ flexDirection: 'row', gap: theme.spacing.xs }}
      accessibilityRole={onChange ? undefined : 'image'}
      accessibilityLabel={`Note : ${filled} sur 5`}
    >
      {STARS.map((star) => {
        const icon = <Ionicons name={star <= filled ? 'star' : 'star-outline'} size={size} color={theme.colors.primary} />;
        return onChange ? (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={star === 1 ? '1 étoile' : `${star} étoiles`}
            hitSlop={4}
            onPress={() => onChange(star)}
          >
            {icon}
          </Pressable>
        ) : (
          <View key={star}>{icon}</View>
        );
      })}
    </View>
  );
}
