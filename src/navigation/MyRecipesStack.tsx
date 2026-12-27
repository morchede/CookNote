import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileButton from './ProfileButton';
import { MyRecipesRoute, RecipeDetailRoute, RecipeFormRoute } from './routes';
import type { MyRecipesStackParamList } from './types';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

// Mes recettes → Formulaire → Détail
export default function MyRecipesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MyRecipes"
        component={MyRecipesRoute}
        options={{ title: 'Mes recettes', headerRight: () => <ProfileButton /> }}
      />
      <Stack.Screen name="RecipeForm" component={RecipeFormRoute} options={{ title: 'Recette' }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailRoute} options={{ title: 'Recette' }} />
    </Stack.Navigator>
  );
}
