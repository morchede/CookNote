// Adaptateurs : relient les écrans autonomes de Morched (qui reçoivent des callbacks) à la navigation typée.
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LoginScreen from '@/screens/LoginScreen';
import MyRecipesScreen from '@/screens/MyRecipesScreen';
import RecipeDetailScreen from '@/screens/RecipeDetailScreen';
import RecipeFormScreen from '@/screens/RecipeFormScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import ScanScreen from '@/screens/ScanScreen';
import ShoppingScreen from '@/screens/ShoppingScreen';
import AppLayout from '@/components/templates/AppLayout';
import CategoryScreen from '@/screens/CategoryScreen';
import DiscoverScreen from '@/screens/DiscoverScreen';
import EntryDetailScreen from '@/screens/EntryDetailScreen';
import JournalScreen from '@/screens/JournalScreen';
import NewEntryScreen from '@/screens/NewEntryScreen';
import { CATEGORY_LABELS } from '@/utils/categories';
import { useRootNavigation } from './useRootNavigation';
import type { AuthStackParamList, DiscoverStackParamList, JournalStackParamList, MyRecipesStackParamList } from './types';

/**
 * Connexion, inscription et formulaire n'utilisent pas encore le thème (couleurs en dur) : on leur impose
 * un fond clair pour qu'ils restent lisibles en mode sombre.
 * TODO(finitions, J8) : les passer au thème (atomes Input / Button) puis supprimer ce conteneur.
 */
function LightSurface({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>{children}</View>;
}

export function LoginRoute({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  return (
    <LightSurface>
      <LoginScreen onGoToRegister={() => navigation.navigate('Register')} />
    </LightSurface>
  );
}

export function RegisterRoute({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  return (
    <LightSurface>
      <RegisterScreen onGoToLogin={() => navigation.navigate('Login')} />
    </LightSurface>
  );
}

export function MyRecipesRoute({ navigation }: NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipes'>) {
  const root = useRootNavigation();
  return (
    <AppLayout title="Mes recettes" keyboardAvoiding={false} onProfilePress={() => root.navigate('Profile')}>
      <MyRecipesScreen
        onOpenRecipe={(recipeId) => navigation.navigate('RecipeDetail', { recipeId })}
        onCreate={() => navigation.navigate('RecipeForm')}
        onEdit={(recipeId) => navigation.navigate('RecipeForm', { recipeId })}
      />
    </AppLayout>
  );
}

export function RecipeFormRoute({ navigation, route }: NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>) {
  return (
    <LightSurface>
      <RecipeFormScreen
        recipeId={route.params?.recipeId}
        // replace : après l'enregistrement, « retour » ne ramène pas au formulaire.
        onDone={(recipeId) => navigation.replace('RecipeDetail', { recipeId })}
      />
    </LightSurface>
  );
}

/** Utilisé par les deux stacks (Découvrir et Mes recettes) : seul route.params.recipeId compte. */
export function RecipeDetailRoute({
  route,
  navigation,
}: {
  route: { params: { recipeId: string } };
  navigation: { goBack: () => void };
}) {
  return (
    <AppLayout title="Recette" keyboardAvoiding={false} onBack={navigation.goBack}>
      <RecipeDetailScreen recipeId={route.params.recipeId} />
    </AppLayout>
  );
}

export function DiscoverRoute({ navigation }: NativeStackScreenProps<DiscoverStackParamList, 'Discover'>) {
  const root = useRootNavigation();
  return (
    <AppLayout title="Découvrir" keyboardAvoiding={false} onProfilePress={() => root.navigate('Profile')}>
      <DiscoverScreen
        onOpenRecipe={(recipeId) => navigation.navigate('RecipeDetail', { recipeId })}
        onOpenCategory={(category) => navigation.navigate('Category', { category })}
      />
    </AppLayout>
  );
}

export function CategoryRoute({ navigation, route }: NativeStackScreenProps<DiscoverStackParamList, 'Category'>) {
  return (
    <AppLayout title={CATEGORY_LABELS[route.params.category]} keyboardAvoiding={false} onBack={navigation.goBack}>
      <CategoryScreen
        category={route.params.category}
        onOpenRecipe={(recipeId) => navigation.navigate('RecipeDetail', { recipeId })}
      />
    </AppLayout>
  );
}

export function ShoppingRoute() {
  const root = useRootNavigation();
  return (
    <AppLayout title="Courses" keyboardAvoiding={false} onProfilePress={() => root.navigate('Profile')}>
      <ShoppingScreen />
    </AppLayout>
  );
}

export function JournalRoute({ navigation }: NativeStackScreenProps<JournalStackParamList, 'Journal'>) {
  const root = useRootNavigation();
  return (
    <AppLayout title="Carnet" keyboardAvoiding={false} onProfilePress={() => root.navigate('Profile')}>
      <JournalScreen
        onOpenEntry={(entryId) => navigation.navigate('EntryDetail', { entryId })}
        onNewEntry={() => navigation.navigate('NewEntry')}
      />
    </AppLayout>
  );
}

export function NewEntryRoute({ navigation, route }: NativeStackScreenProps<JournalStackParamList, 'NewEntry'>) {
  const root = useRootNavigation();
  return (
    <AppLayout title="Nouvelle entrée" scroll onBack={navigation.goBack}>
      <NewEntryScreen
        recipeId={route.params?.recipeId}
        onScan={() => root.navigate('Scan')}
        // replace : après l'enregistrement, « retour » ne ramène pas au formulaire.
        onDone={(entryId) => navigation.replace('EntryDetail', { entryId })}
      />
    </AppLayout>
  );
}

export function EntryDetailRoute({ navigation, route }: NativeStackScreenProps<JournalStackParamList, 'EntryDetail'>) {
  return (
    <AppLayout title="Entrée du carnet" keyboardAvoiding={false} onBack={navigation.goBack}>
      <EntryDetailScreen entryId={route.params.entryId} onDeleted={navigation.goBack} />
    </AppLayout>
  );
}

export function ScanRoute() {
  const navigation = useRootNavigation();
  return (
    <AppLayout
      title="Scanner un QR code"
      keyboardAvoiding={false}
      edges={['top', 'bottom', 'left', 'right']}
      onBack={navigation.goBack}
    >
      <ScanScreen
        onRecipeScanned={(recipeId) =>
          // merge : si « Nouvelle entrée » est déjà ouverte, on met à jour son paramètre recipeId au lieu d'en empiler une autre.
          navigation.navigate({
            name: 'App',
            params: { screen: 'JournalTab', params: { screen: 'NewEntry', params: { recipeId } } },
            merge: true,
          })
        }
      />
    </AppLayout>
  );
}
