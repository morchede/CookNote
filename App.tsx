import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import { useAuthStore } from '@/store/useAuthStore';

export default function App() {
  const [screen, setScreen] = useState<'register' | 'login'>('register');
  const users = useAuthStore((s) => s.users);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const logout = useAuthStore((s) => s.logout);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentUserId ? (
        <View style={{ padding: 24, gap: 12 }}>
          <Text style={{ fontSize: 20, fontWeight: '700' }}>Connecté : {currentUserId}</Text>
          <Pressable onPress={logout}>
            <Text style={{ color: '#e65100', fontSize: 16 }}>Se déconnecter</Text>
          </Pressable>
        </View>
      ) : screen === 'register' ? (
        <RegisterScreen onGoToLogin={() => setScreen('login')} />
      ) : (
        <LoginScreen onGoToRegister={() => setScreen('register')} />
      )}
      <ScrollView style={{ maxHeight: 180, padding: 12, backgroundColor: '#eee' }}>
        <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>
          {JSON.stringify(users, null, 2)}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}