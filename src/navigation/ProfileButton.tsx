import { Pressable } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '@/theme/ThemeContext';
import { useRootNavigation } from './useRootNavigation';

/** Bouton du header qui ouvre le Profil. */
export default function ProfileButton() {
  const navigation = useRootNavigation();
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ouvrir le profil"
      hitSlop={8}
      onPress={() => navigation.navigate('Profile')}
    >
      <Ionicons name="person-circle-outline" size={28} color={theme.colors.primary} />
    </Pressable>
  );
}
