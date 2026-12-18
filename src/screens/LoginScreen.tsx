import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';

type Props = {
  /** Appelé quand on touche « Créer un compte » (branché par la navigation). */
  onGoToRegister?: () => void;
};

export default function LoginScreen({ onGoToRegister }: Props) {
  const login = useAuthStore((s) => s.login);
  const status = useAuthStore((s) => s.status);
  const authError = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loading = status === 'loading';
  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  const handleSubmit = async () => {
    // En cas de succès, currentUserId change et le RootNavigator bascule vers la partie privée.
    await login(email, password);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Connexion</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={(t) => { setEmail(t); clearError(); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={(t) => { setPassword(t); clearError(); }}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
        />
        <Pressable onPress={() => setShowPassword((v) => !v)}>
          <Text style={styles.link}>{showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}</Text>
        </Pressable>
      </View>

      {authError ? <Text style={styles.error}>{authError}</Text> : null}

      <Pressable style={[styles.button, !canSubmit && styles.disabled]} onPress={handleSubmit} disabled={!canSubmit}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Se connecter</Text>}
      </Pressable>

      <Pressable onPress={onGoToRegister}>
        <Text style={styles.link}>Pas de compte ? Créer un compte</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 12 },
  field: { gap: 4 },
  label: { fontSize: 14, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 12, fontSize: 16 },
  error: { color: '#c62828', fontSize: 13 },
  button: { backgroundColor: '#e65100', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { textAlign: 'center', marginTop: 4, color: '#e65100' },
});
