import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CategoryPlaceholder, DiscoverPlaceholder } from './placeholders';
import { RecipeDetailRoute } from './routes';
import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

// Découvrir → Catégorie → Détail
export default function DiscoverStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Discover"
        component={DiscoverPlaceholder}
        options={{ title: 'Découvrir' }}
      />
      <Stack.Screen name="Category" component={CategoryPlaceholder} options={{ title: 'Catégorie' }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailRoute} options={{ title: 'Recette' }} />
    </Stack.Navigator>
  );
}
