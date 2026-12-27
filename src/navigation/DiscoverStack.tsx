import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileButton from './ProfileButton';
import { CategoryPlaceholder, DiscoverPlaceholder } from './placeholders';
import { RecipeDetailRoute } from './routes';
import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

// Découvrir → Catégorie → Détail
export default function DiscoverStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Discover"
        component={DiscoverPlaceholder}
        options={{ title: 'Découvrir', headerRight: () => <ProfileButton /> }}
      />
      <Stack.Screen name="Category" component={CategoryPlaceholder} options={{ title: 'Catégorie' }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailRoute} options={{ title: 'Recette' }} />
    </Stack.Navigator>
  );
}
