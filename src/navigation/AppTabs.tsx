import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useCatalogBootstrap } from '@/hooks/useCatalogBootstrap';
import DiscoverStack from './DiscoverStack';
import JournalStack from './JournalStack';
import MyRecipesStack from './MyRecipesStack';
import ProfileButton from './ProfileButton';
import { ShoppingPlaceholder } from './placeholders';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

export default function AppTabs() {
  // Premier composant de la partie privée : on charge le catalogue ici, une seule fois.
  useCatalogBootstrap();

  return (
    // Chaque onglet a son propre Stack (et donc son propre header) : on masque celui des onglets.
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStack}
        options={{
          title: 'Découvrir',
          tabBarIcon: ({ color, size }) => <Ionicons name="compass-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesStack}
        options={{
          title: 'Mes recettes',
          tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingPlaceholder}
        options={{
          title: 'Courses',
          headerShown: true,
          headerRight: () => <ProfileButton />,
          tabBarIcon: ({ color, size }) => <Ionicons name="cart-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalStack}
        options={{
          title: 'Carnet',
          tabBarIcon: ({ color, size }) => <Ionicons name="journal-outline" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
