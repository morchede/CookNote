import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types';

// Un ParamList par navigateur : le nom de chaque écran et le type de ses paramètres.
// `undefined` = l'écran n'attend aucun paramètre.

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  Discover: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipes: undefined;
  /** Sans recipeId : création ; avec recipeId : modification. */
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  Journal: undefined;
  /** recipeId renseigné quand la recette vient du scan d'un QR code. */
  NewEntry: { recipeId?: string } | undefined;
  EntryDetail: { entryId: string };
};

// NavigatorScreenParams : permet de naviguer vers un écran d'un navigateur imbriqué, avec ses paramètres typés.
export type AppTabsParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList> | undefined;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList> | undefined;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList> | undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  App: NavigatorScreenParams<AppTabsParamList> | undefined;
  /** Ouvert en modale. */
  Scan: undefined;
  Profile: undefined;
};

// Déclaration globale : useNavigation() sans argument connaît déjà les routes de la racine.
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
