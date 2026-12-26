import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MyRecipesRoute, RecipeDetailRoute, RecipeFormRoute } from './routes';
import type { MyRecipesStackParamList } from './types';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

// Mes recettes → Formulaire → Détail
export default function MyRecipesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="MyRecipes"
        component={MyRecipesRoute}
        options={{ title: 'Mes recettes' }}
      />
      <Stack.Screen name="RecipeForm" component={RecipeFormRoute} options={{ title: 'Recette', headerShown: true }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailRoute} options={{ title: 'Recette' }} />
    </Stack.Navigator>
  );
}
