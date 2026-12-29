import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useCatalogBootstrap } from '@/hooks/useCatalogBootstrap';
import { useTheme } from '@/theme/ThemeContext';
import DiscoverStack from './DiscoverStack';
import JournalStack from './JournalStack';
import MyRecipesStack from './MyRecipesStack';
import { ShoppingRoute } from './routes';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

export default function AppTabs() {
  // Premier composant de la partie privée : on charge le catalogue ici, une seule fois.
  useCatalogBootstrap();
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    // Chaque onglet a son propre Stack (et donc son propre header) : on masque celui des onglets.
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: '#C9D6CC',
        tabBarStyle: { backgroundColor: colors.bar, borderTopWidth: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
      }}
    >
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
        component={ShoppingRoute}
        options={{
          title: 'Courses',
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
