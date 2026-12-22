// APP DE TEST TEMPORAIRE (branche test/... uniquement, ne jamais fusionner).
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useCatalogBootstrap } from '@/hooks/useCatalogBootstrap';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useHydrated } from '@/hooks/useHydrated';
import LoginScreen from '@/screens/LoginScreen';
import MyRecipesScreen from '@/screens/MyRecipesScreen';
import RecipeDetailScreen from '@/screens/RecipeDetailScreen';
import RecipeFormScreen from '@/screens/RecipeFormScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import { useAuthStore } from '@/store/useAuthStore';

type Route =
  | { name: 'mine' }
  | { name: 'form'; recipeId?: string }
  | { name: 'detail'; recipeId: string };

function Private() {
  useCatalogBootstrap();
  const logout = useAuthStore((s) => s.logout);
  const userId = useCurrentUserId();
  const [stack, setStack] = useState<Route[]>([{ name: 'mine' }]);
  const route = stack[stack.length - 1] ?? { name: 'mine' };
  const push = (r: Route) => setStack((s) => [...s, r]);
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8 }}>
        <Pressable onPress={back}><Text style={{ color: '#e65100' }}>← Retour</Text></Pressable>
        <Text>{userId}</Text>
        <Pressable onPress={logout}><Text style={{ color: '#c62828' }}>Déconnexion</Text></Pressable>
      </View>
      {route.name === 'mine' ? (
        <MyRecipesScreen
          onOpenRecipe={(recipeId) => push({ name: 'detail', recipeId })}
          onCreate={() => push({ name: 'form' })}
          onEdit={(recipeId) => push({ name: 'form', recipeId })}
        />
      ) : route.name === 'form' ? (
        <RecipeFormScreen
          recipeId={route.recipeId}
          onDone={(recipeId) => setStack((s) => [...s.slice(0, -1), { name: 'detail', recipeId }])}
        />
      ) : (
        <RecipeDetailScreen recipeId={route.recipeId} />
      )}
    </View>
  );
}

export default function App() {
  const hydrated = useHydrated();
  const currentUserId = useCurrentUserId();
  const [screen, setScreen] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (hydrated) void BootSplash.hide({ fade: true });
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentUserId ? (
        <Private />
      ) : screen === 'login' ? (
        <LoginScreen onGoToRegister={() => setScreen('register')} />
      ) : (
        <RegisterScreen onGoToLogin={() => setScreen('login')} />
      )}
    </SafeAreaView>
  );
}
