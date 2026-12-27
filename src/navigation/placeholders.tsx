// Écrans PROVISOIRES : affichent leur nom et leurs paramètres, avec des boutons pour vérifier
// que la navigation typée fonctionne. Remplacés un par un par les vrais écrans (Jours 4 à 8).
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import AppLayout from '@/components/templates/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';
import type { DiscoverStackParamList, JournalStackParamList } from './types';
import { useRootNavigation } from './useRootNavigation';

type Action = { label: string; onPress: () => void };

type ViewProps = {
  name: string;
  params?: unknown;
  actions?: Action[];
  children?: ReactNode;
  /** Écran racine d'un onglet : bouton profil dans le header. */
  showProfile?: boolean;
  /** Écran empilé : bouton retour dans le header. */
  onBack?: () => void;
  /** Écrans hors onglets (modale, profil) : la zone sûre protège aussi le bas. */
  outsideTabs?: boolean;
};

const ALL_EDGES = ['top', 'bottom', 'left', 'right'] as const;

function PlaceholderView({ name, params, actions = [], children, showProfile = false, onBack, outsideTabs = false }: ViewProps) {
  const { theme } = useTheme();
  const root = useRootNavigation();
  return (
    <AppLayout
      title={name}
      scroll
      keyboardAvoiding={false}
      edges={outsideTabs ? ALL_EDGES : undefined}
      onBack={onBack}
      onProfilePress={showProfile ? () => root.navigate('Profile') : undefined}
    >
      <Text variant="caption" color="textMuted">
        Écran provisoire · paramètres : {JSON.stringify(params ?? {})}
      </Text>
      {actions.map((action) => (
        <Button key={action.label} title={action.label} variant="secondary" onPress={action.onPress} />
      ))}
      {children}
      <View style={{ height: theme.spacing.md }} />
    </AppLayout>
  );
}

export function DiscoverPlaceholder({ navigation }: NativeStackScreenProps<DiscoverStackParamList, 'Discover'>) {
  return (
    <PlaceholderView
      name="Découvrir"
      showProfile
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
      onBack={navigation.goBack}
      actions={[{ label: 'Détail de la recette r-001', onPress: () => navigation.navigate('RecipeDetail', { recipeId: 'r-001' }) }]}
    />
  );
}

export function ShoppingPlaceholder() {
  return <PlaceholderView name="Courses" showProfile />;
}

export function JournalPlaceholder({ navigation }: NativeStackScreenProps<JournalStackParamList, 'Journal'>) {
  const root = useRootNavigation();
  return (
    <PlaceholderView
      name="Carnet"
      showProfile
      actions={[
        { label: 'Nouvelle entrée', onPress: () => navigation.navigate('NewEntry') },
        { label: 'Détail de l’entrée e-1', onPress: () => navigation.navigate('EntryDetail', { entryId: 'e-1' }) },
        { label: 'Scanner un QR code (modale)', onPress: () => root.navigate('Scan') },
      ]}
    />
  );
}

export function NewEntryPlaceholder({ route, navigation }: NativeStackScreenProps<JournalStackParamList, 'NewEntry'>) {
  const root = useRootNavigation();
  return (
    <PlaceholderView
      name="Nouvelle entrée"
      params={route.params}
      onBack={navigation.goBack}
      actions={[{ label: 'Scanner un QR code (modale)', onPress: () => root.navigate('Scan') }]}
    />
  );
}

export function EntryDetailPlaceholder({ route, navigation }: NativeStackScreenProps<JournalStackParamList, 'EntryDetail'>) {
  return <PlaceholderView name="Détail de l’entrée" params={route.params} onBack={navigation.goBack} />;
}

export function ScanPlaceholder() {
  const navigation = useRootNavigation();
  return (
    <PlaceholderView
      name="Scanner un QR code"
      outsideTabs
      onBack={navigation.goBack}
      actions={[{ label: 'Fermer', onPress: () => navigation.goBack() }]}
    />
  );
}

export function ProfilePlaceholder() {
  const navigation = useRootNavigation();
  const { mode, toggleMode } = useTheme();
  const logout = useAuthStore((s) => s.logout);
  const name = useAuthStore((s) => s.users.find((u) => u.id === s.currentUserId)?.name ?? '');
  return (
    <PlaceholderView name="Profil" outsideTabs onBack={navigation.goBack}>
      <View style={{ gap: 12 }}>
        <Text>Connecté : {name}</Text>
        <Button title={mode === 'dark' ? 'Passer en clair' : 'Passer en sombre'} variant="secondary" onPress={toggleMode} />
        <Button title="Se déconnecter" onPress={logout} />
      </View>
    </PlaceholderView>
  );
}
