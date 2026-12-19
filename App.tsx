// VERSION PROVISOIRE : en attendant la navigation d'Emna (RootNavigator).
// Quand elle est fusionnée dans main, remplacer ce fichier par la version avec <RootNavigator />.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useCatalogBootstrap } from '@/hooks/useCatalogBootstrap';
import { useHydrated } from '@/hooks/useHydrated';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';

function PrivatePlaceholder() {
  useCatalogBootstrap();
  const name = useAuthStore((s) => s.users.find((u) => u.id === s.currentUserId)?.name ?? '');
  const logout = useAuthStore((s) => s.logout);
  const status = useRecipesStore((s) => s.status);
  const size = useRecipesStore((s) => s.catalog.length);

  return (
    <View style={styles.center}>
      <Text style={styles.title}>Bienvenue {name}</Text>
      <Text>
        Catalogue : {status} ({size} recettes)
      </Text>
      <Pressable onPress={logout}>
        <Text style={styles.link}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  const hydrated = useHydrated();
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const [screen, setScreen] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (hydrated) void BootSplash.hide({ fade: true });
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.flex}>
        {currentUserId ? (
          <PrivatePlaceholder />
        ) : screen === 'login' ? (
          <LoginScreen onGoToRegister={() => setScreen('register')} />
        ) : (
          <RegisterScreen onGoToLogin={() => setScreen('login')} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  link: { color: '#e65100', fontSize: 16 },
});