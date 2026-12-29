// Vérifications de typage, exécutées par `npx tsc --noEmit` (ce fichier n'est importé nulle part).
// Chaque ligne @ts-expect-error DOIT provoquer une erreur : si TypeScript n'en signale plus, tsc échoue.
import { useNavigation } from '@react-navigation/native';

export function useTypeChecks(): void {
  const navigation = useNavigation();

  // Navigations valides
  navigation.navigate('Scan');
  navigation.navigate('Profile');
  navigation.navigate('App', {
    screen: 'DiscoverTab',
    params: { screen: 'RecipeDetail', params: { recipeId: 'r-001' } },
  });
  navigation.navigate('App', { screen: 'JournalTab', params: { screen: 'NewEntry', params: { recipeId: 'r-001' } } });

  // @ts-expect-error — nom de route inexistant
  navigation.navigate('Inexistant');

  // @ts-expect-error — recipeId doit être une chaîne
  navigation.navigate('App', { screen: 'DiscoverTab', params: { screen: 'RecipeDetail', params: { recipeId: 42 } } });

  // @ts-expect-error — « boisson » n'est pas (encore) une Category
  navigation.navigate('App', { screen: 'DiscoverTab', params: { screen: 'Category', params: { category: 'boisson' } } });

  // @ts-expect-error — EntryDetail exige un entryId
  navigation.navigate('App', { screen: 'JournalTab', params: { screen: 'EntryDetail' } });
}
