// Écrans PROVISOIRES : affichent leur nom et leurs paramètres, avec des boutons pour vérifier
// que la navigation typée fonctionne. Remplacés un par un par les vrais écrans (Jours 3 à 8).
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';
import type { DiscoverStackParamList, JournalStackParamList } from './types';
import { useRootNavigation } from './useRootNavigation';

type Action = { label: string; onPress: () => void };

function PlaceholderView({ name, params, actions = [], children }: { name: string; params?: unknown; actions?: Action[]; children?: ReactNode }) {
  const { theme } = useTheme();
  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: theme.spacing.md, gap: theme.spacing.md }}
    >
      <Text variant="title">{name}</Text>
      <Text variant="caption" color="textMuted">
        Écran provisoire · paramètres : {JSON.stringify(params ?? {})}
      </Text>
      {actions.map((action) => (
        <Button key={action.label} title={action.label} variant="secondary" onPress={action.onPress} />
      ))}
      {children}
    </ScrollView>
  );
}

export function DiscoverPlaceholder({ navigation }: NativeStackScreenProps<DiscoverStackParamList, 'Discover'>) {
  return (
    <PlaceholderView
      name="Découvrir"
      actions={[
        { label: 'Catégorie « plat »', onPress: () => navigation.navigate('Category', { category: 'plat' }) },
        { label: 'Détail de la recette r-001', onPress: () => navigation.navigate('RecipeDetail', { recipeId: 'r-001' }) },
      ]}
    />
  );
}

export function CategoryPlaceholder({ route, navigation }: NativeStackScreenProps<DiscoverStackParamList, 'Category'>) {
  return (
    <PlaceholderView
      name={`Catégorie : ${route.params.category}`}
      params={route.params}
      actions={[{ label: 'Détail de la recette r-001', onPress: () => navigation.navigate('RecipeDetail', { recipeId: 'r-001' }) }]}
    />
  );
}

export function ShoppingPlaceholder() {
  return <PlaceholderView name="Courses" />;
}

export function JournalPlaceholder({ navigation }: NativeStackScreenProps<JournalStackParamList, 'Journal'>) {
  const root = useRootNavigation();
  return (
    <PlaceholderView
      name="Carnet"
      actions={[
        { label: 'Nouvelle entrée', onPress: () => navigation.navigate('NewEntry') },
        { label: 'Détail de l’entrée e-1', onPress: () => navigation.navigate('EntryDetail', { entryId: 'e-1' }) },
        { label: 'Scanner un QR code (modale)', onPress: () => root.navigate('Scan') },
      ]}
    />
  );
}

export function NewEntryPlaceholder({ route }: NativeStackScreenProps<JournalStackParamList, 'NewEntry'>) {
  const root = useRootNavigation();
  return (
    <PlaceholderView
      name="Nouvelle entrée"
      params={route.params}
      actions={[{ label: 'Scanner un QR code (modale)', onPress: () => root.navigate('Scan') }]}
    />
  );
}

export function EntryDetailPlaceholder({ route }: NativeStackScreenProps<JournalStackParamList, 'EntryDetail'>) {
  return <PlaceholderView name="Détail de l’entrée" params={route.params} />;
}

export function ScanPlaceholder() {
  const navigation = useRootNavigation();
  return (
    <PlaceholderView
      name="Scan QR"
      actions={[{ label: 'Fermer', onPress: () => navigation.goBack() }]}
    />
  );
}

export function ProfilePlaceholder() {
  const { mode, toggleMode } = useTheme();
  const logout = useAuthStore((s) => s.logout);
  const name = useAuthStore((s) => s.users.find((u) => u.id === s.currentUserId)?.name ?? '');
  return (
    <PlaceholderView name="Profil">
      <View style={{ gap: 12 }}>
        <Text>Connecté : {name}</Text>
        <Button title={mode === 'dark' ? 'Passer en clair' : 'Passer en sombre'} variant="secondary" onPress={toggleMode} />
        <Button title="Se déconnecter" onPress={logout} />
      </View>
    </PlaceholderView>
  );
}
